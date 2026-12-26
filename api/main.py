from fastapi import FastAPI, Form,UploadFile,File,HTTPException,Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from io import BytesIO
from PIL import Image,UnidentifiedImageError,ImageStat,ImageFilter
from rembg import remove , new_session
import uuid
import re
import time
import colorsys
from pydantic import BaseModel
from typing import Optional
from stylist import suggest_looks
from llm_stylist import ai_suggest_looks, ai_chat_looks
session = new_session("silueta")

import os 
from dotenv import load_dotenv
from supabase import create_client 
load_dotenv()


supabase=create_client(
    os.getenv("SUPABASE_URL"),
    os.getenv("SUPABASE_SECRET_KEY"),
    )


app = FastAPI()

# which websites may talk to this API (comma separated), set ALLOWED_ORIGINS in api/.env when you deploy
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"]
)

class OutfitIn(BaseModel):
    top_id:int
    bottom_id:int
    shoes_id:Optional[int]=None
    name:Optional[str]=None
    occasion:Optional[str]=None


class OutfitUpdate(BaseModel):
    name:Optional[str]=None
    occasion:Optional[str]=None


class ItemUpdate(BaseModel):
    name: str
    color: Optional[str] = None
    color_hex: Optional[str] = None


class SuggestIn(BaseModel):
    occasion: str
    note: Optional[str] = None


class ChatIn(BaseModel):
    message: str


CATEGORIES = ["top", "bottom", "shoes"]

OCCASIONS=["casual","work","party","date night","travel","formal","business casual"]

COLORS = ["black", "white", "grey", "beige", "brown", "red", "pink", "orange", "yellow", "green", "teal", "blue", "purple", "multicolor"]


def clean_name_and_occasion(name,occasion):
    if name is not None:
        name = name.strip()
        if name =="":
            name=None
        elif len(name)>50:
            raise HTTPException(status_code=400,detail="name must be 50 character or less")

    if occasion=="":
        occasion=None

    if occasion is not None and occasion not in OCCASIONS:
        raise HTTPException(status_code=400,detail="unknown occasion")   
    return name,occasion 


def clean_color(color):
    if color is None:
        return None
    color = color.strip().lower()
    if color == "":
        return None
    if color not in COLORS:
        raise HTTPException(status_code=400, detail="unknown color")
    return color


HEX_PATTERN = re.compile(r"^#[0-9a-f]{6}$")


def clean_color_hex(color_hex):
    if color_hex is None:
        return None
    color_hex = color_hex.strip().lower()
    if color_hex == "":
        return None
    if not HEX_PATTERN.match(color_hex):
        raise HTTPException(status_code=400, detail="invalid color")
    return color_hex


def hex_to_rgb(color_hex):
    return tuple(int(color_hex[i:i + 2], 16) for i in (1, 3, 5))


def color_family(color_hex):
    r, g, b = (value / 255 for value in hex_to_rgb(color_hex))
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    hue = h * 360

    if l < 0.12:
        return "black"
    if l > 0.93:
        return "white"
    if s < 0.12:
        return "grey"

    if hue < 15 or hue >= 340:
        return "pink" if l > 0.55 else "red"
    if hue < 45:
        if l < 0.4:
            return "brown"
        if s < 0.45 and l > 0.55:
            return "beige"
        return "orange"
    if hue < 70:
        return "yellow"
    if hue < 165:
        return "green"
    if hue < 188:
        return "teal"
    if hue < 255:
        return "blue"
    if hue < 300:
        return "purple"
    if l < 0.3:
        return "red" if hue >= 320 else "purple"
    return "pink"


def resolve_color(color, color_hex):
    color_hex = clean_color_hex(color_hex)
    color = clean_color(color)
    if color_hex is not None and color != "multicolor":
        color = color_family(color_hex)
    return color, color_hex


bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)):
    if credentials is None:
        raise HTTPException(status_code=401, detail="please log in")

    token = credentials.credentials

    try:
        response = supabase.auth.get_user(token)
        user = response.user
    except Exception:
        raise HTTPException(status_code=401, detail="your session expired, please log in again")

    if user is None:
        raise HTTPException(status_code=401, detail="user not found , please log in again")

    return user


def get_owned_item(item_id, user_id, category):
    result = (
        supabase.table("closet")
        .select("*")
        .eq("id", item_id)
        .eq("user_id", user_id)
        .execute()
    )
    if len(result.data) == 0:
        raise HTTPException(status_code=404, detail=f"{category} not found")
    item = result.data[0]
    if item["category"] != category:
        raise HTTPException(status_code=400, detail=f"{category}_id must point to a {category} item")
    return item


# ---------- limits: how often one user may do something expensive ----------
# kept in memory, so the counters reset when the server restarts

rate_calls = {}   # (kind, user id) -> list of times


def rate_ok(kind, user_id, limit, window_seconds):
    """True if the user is still under the limit (and counts this try)."""
    now = time.time()
    key = (kind, user_id)
    recent = [t for t in rate_calls.get(key, []) if now - t < window_seconds]
    if len(recent) >= limit:
        rate_calls[key] = recent
        return False
    recent.append(now)
    rate_calls[key] = recent
    return True


AI_LIMIT = 10                 # AI stylist requests per user per hour
AI_WINDOW_SECONDS = 3600
UPLOAD_LIMIT = 30             # new pieces (background removals) per user per hour
UPLOAD_WINDOW_SECONDS = 3600

AI_DOWN_NOTICE = "The AI stylist is resting, so these looks come from the basic stylist."
AI_LIMIT_NOTICE = "You reached the AI limit for now, so these looks come from the basic stylist."


def ai_allowed(user_id):
    return rate_ok("ai", user_id, AI_LIMIT, AI_WINDOW_SECONDS)


ALLOWED_TYPES=["image/jpeg","image/png","image/webp"]
MAX_SIZE=5*1024*1024 #5 mb in bytes

@app.get("/health")
def health():
    # no login needed, and it shows nothing private.
    # hosting services call this to know the app is alive.
    return {"status": "ok"}


    
@app.get("/getAll")
async def getAll(user=Depends(get_current_user)):
    result = (
        supabase.table("closet")
        .select("*")
        .eq("user_id", user.id)
        .order("id")
        .execute()
    )
    for item in result.data:
        item["url"] = supabase.storage.from_("cutouts").get_public_url(item["image_path"])
    return result.data


def check_quality(photo):
    grey = photo.convert("L")
    grey.thumbnail((800, 800))
    edges = grey.filter(ImageFilter.FIND_EDGES)
    average = ImageStat.Stat(grey).mean[0]
    variance = ImageStat.Stat(edges).var[0]
    if average < 35:
        return "the photo is too dark, please retake the photo"
    if variance < 250:
        return "the photo is too blurry, please retake the photo"
    return None


# a plain "def" (not "async def"): removing a background is slow,
# so FastAPI runs it in a side thread and other users are not blocked
@app.post("/cutout")
def cutout(file: UploadFile = File(...), name: str = Form(...), category: str = Form(...), color: str = Form(""), color_hex: str = Form(""), user=Depends(get_current_user)):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="please upload a jpg,png or webp photo")

    # read one byte more than the maximum, so a huge file is never fully loaded
    contents = file.file.read(MAX_SIZE + 1)
    if len(contents) > MAX_SIZE:
        raise HTTPException(status_code=413, detail="photo is too big , the maximum is 5 mb")

    try:
        photo = Image.open(BytesIO(contents))
        photo.load()
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
        raise HTTPException(status_code=400, detail="the file is not a readable image")

    problem = check_quality(photo)
    if problem:
        raise HTTPException(status_code=400, detail=problem)

    name = name.strip()
    category = category.strip().lower()
    if category not in CATEGORIES:
        raise HTTPException(status_code=400, detail="category must be 'top', 'bottom' or 'shoes'")
    if name == "" or len(name) > 50:
        raise HTTPException(status_code=400, detail="name cannot be empty")
    color, color_hex = resolve_color(color, color_hex)
    if color is None:
        raise HTTPException(status_code=400, detail="please pick a color for this piece")

    # everything above is cheap, the background removal below is the expensive part
    if not rate_ok("upload", user.id, UPLOAD_LIMIT, UPLOAD_WINDOW_SECONDS):
        raise HTTPException(status_code=429, detail="too many uploads, please wait a little and try again")

    try:
        result = remove(photo, session=session)
        buffer = BytesIO()
        result.save(buffer, format="PNG")
    except Exception:
        raise HTTPException(status_code=500, detail="could not remove the background, please try another photo")

    file_id = str(uuid.uuid4())
    path = f"{file_id}.png"

    try:
        supabase.storage.from_("cutouts").upload(path, buffer.getvalue(), {"content-type": "image/png"})
    except Exception:
        raise HTTPException(status_code=500, detail="could not save the photo, please try again")

    public_url = supabase.storage.from_("cutouts").get_public_url(path)

    try:
        supabase.table("closet").insert({"name": name, "category": category, "image_path": path, "user_id": user.id, "color": color, "color_hex": color_hex}).execute()
    except Exception:
        # the photo is stored but the piece was not saved: remove the photo so no orphan file stays
        try:
            supabase.storage.from_("cutouts").remove([path])
        except Exception:
            print(f"could not delete the file {path} from the bucket")
        raise HTTPException(status_code=500, detail="could not save the piece, please try again")

    return {"url": public_url, "name": name, "category": category, "color": color, "color_hex": color_hex}


@app.post("/outfits")
async def save_outfit(outfit: OutfitIn, user=Depends(get_current_user)):
    name, occasion = clean_name_and_occasion(outfit.name, outfit.occasion)

    get_owned_item(outfit.top_id, user.id, "top")
    get_owned_item(outfit.bottom_id, user.id, "bottom")
    if outfit.shoes_id is not None:
        get_owned_item(outfit.shoes_id, user.id, "shoes")

    existing_query = (
        supabase.table("outfits")
        .select("id")
        .eq("user_id", user.id)
        .eq("top_id", outfit.top_id)
        .eq("bottom_id", outfit.bottom_id)
    )
    if outfit.shoes_id is None:
        existing_query = existing_query.is_("shoes_id", "null")
    else:
        existing_query = existing_query.eq("shoes_id", outfit.shoes_id)
    existing = existing_query.execute()
    if len(existing.data) > 0:
        raise HTTPException(status_code=409, detail="you already saved this look")

    saved = (
        supabase.table("outfits")
        .insert({
            "user_id": user.id,
            "top_id": outfit.top_id,
            "bottom_id": outfit.bottom_id,
            "shoes_id": outfit.shoes_id,
            "name": name,
            "occasion": occasion,
        })
        .execute()
    )
    return saved.data[0]


@app.get("/outfits")
async def get_outfits(user=Depends(get_current_user)):
    outfits_result = (
        supabase.table("outfits")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", desc=True)
        .execute()
    )
    closet_result = (
        supabase.table("closet")
        .select("*")
        .eq("user_id", user.id)
        .execute()
    )

    items_by_id = {}
    for item in closet_result.data:
        item["url"] = supabase.storage.from_("cutouts").get_public_url(item["image_path"])
        items_by_id[item["id"]] = item

    looks = []
    for outfit in outfits_result.data:
        shoes = None
        if outfit["shoes_id"] is not None:
            shoes = items_by_id.get(outfit["shoes_id"])
        looks.append({
            "id": outfit["id"],
            "name": outfit["name"],
            "occasion": outfit["occasion"],
            "top": items_by_id[outfit["top_id"]],
            "bottom": items_by_id[outfit["bottom_id"]],
            "shoes": shoes,
        })
    return looks


@app.delete("/outfits/{outfit_id}")
async def delete_outfit(outfit_id:int,user=Depends(get_current_user)):
    result =(
        supabase.table("outfits").delete().eq("id",outfit_id).eq("user_id",user.id).execute()
    )

    if len(result.data)==0:
        raise HTTPException (status_code=404 ,detail="look not found")
    return{"deleted":outfit_id}


@app.delete("/closet/{item_id}")
async def delete_item(item_id:int,user=Depends(get_current_user)):
    result=(
        supabase.table("closet").delete().eq("id",item_id).eq("user_id",user.id).execute()
    )
    if len(result.data)==0:
        raise HTTPException(status_code=404,detail="item not found!")

    image_path=result.data[0]["image_path"]
    try:
        supabase.storage.from_("cutouts").remove([image_path])
    except Exception:
        print(f"could not delete the file {image_path} from the bucket")

    return{"deleted":item_id}    


@app.patch("/closet/{item_id}")
async def update_item(item_id: int, update: ItemUpdate, user=Depends(get_current_user)):
    name = update.name.strip()
    if name == "" or len(name) > 50:
        raise HTTPException(status_code=400, detail="name must be between 1 and 50 characters")
    color, color_hex = resolve_color(update.color, update.color_hex)
    if color is None:
        raise HTTPException(status_code=400, detail="please pick a color for this piece")

    result = (
        supabase.table("closet")
        .update({"name": name, "color": color, "color_hex": color_hex})
        .eq("id", item_id)
        .eq("user_id", user.id)
        .execute()
    )
    if len(result.data) == 0:
        raise HTTPException(status_code=404, detail="item not found")
    return result.data[0]


@app.patch("/outfits/{outfit_id}")
async def update_outfit(outfit_id: int, update: OutfitUpdate, user=Depends(get_current_user)):
    name, occasion = clean_name_and_occasion(update.name, update.occasion)

    result = (
        supabase.table("outfits")
        .update({"name": name, "occasion": occasion})
        .eq("id", outfit_id)
        .eq("user_id", user.id)
        .execute()
    )
    if len(result.data) == 0:
        raise HTTPException(status_code=404, detail="look not found")
    return result.data[0]


def public_item(item):
    """Only the fields the front end needs. No user_id and no storage path."""
    return {
        "id": item["id"],
        "name": item["name"],
        "category": item["category"],
        "color": item.get("color"),
        "color_hex": item.get("color_hex"),
        "url": supabase.storage.from_("cutouts").get_public_url(item["image_path"]),
    }


def ai_enabled():
    return os.getenv("STYLIST_ENGINE", "ai") == "ai" and bool(os.getenv("GEMINI_API_KEY"))


def count_combinations(items):
    tops = sum(1 for item in items if item["category"] == "top")
    bottoms = sum(1 for item in items if item["category"] == "bottom")
    shoes = sum(1 for item in items if item["category"] == "shoes")
    return tops * bottoms * (shoes + 1)


def load_closet(user):
    """This user's pieces only (the id comes from the verified token). Needs a top and a bottom."""
    result = supabase.table("closet").select("*").eq("user_id", user.id).execute()
    items = result.data

    has_top = any(item["category"] == "top" for item in items)
    has_bottom = any(item["category"] == "bottom" for item in items)
    if not has_top or not has_bottom:
        raise HTTPException(status_code=400, detail="add at least one top and one bottom first")
    return items


def ai_to_suggestions(ai_looks):
    """Puts the AI looks in the same shape as the rule-based stylist."""
    return [
        {
            "title": ai_look["title"],
            "reason": ai_look["reason"],
            "score": ai_look["score"],
            "look": {
                "top": ai_look["top"],
                "bottom": ai_look["bottom"],
                "shoes": ai_look["shoes"],
            },
        }
        for ai_look in ai_looks
    ]


def public_looks(suggestions):
    """The looks as the front end receives them."""
    response_looks = []
    for suggestion in suggestions:
        look = suggestion["look"]
        response_looks.append({
            "title": suggestion["title"],
            "reason": suggestion["reason"],
            "score": suggestion["score"],
            "top": public_item(look["top"]),
            "bottom": public_item(look["bottom"]),
            "shoes": public_item(look["shoes"]) if look["shoes"] else None,
        })
    return response_looks


# words that tell us the occasion when the AI is not available
OCCASION_WORDS = [
    ("business casual", ["business casual", "smart casual"]),
    ("date night", ["date", "romantic", "anniversary"]),
    ("work", ["work", "office", "meeting", "interview"]),
    ("party", ["party", "birthday", "club", "celebration"]),
    ("travel", ["travel", "trip", "flight", "airport", "vacation", "holiday"]),
    ("formal", ["formal", "wedding", "gala", "ceremony"]),
]


def guess_occasion(message):
    text = message.lower()
    for occasion, words in OCCASION_WORDS:
        for word in words:
            if re.search(r"\b" + re.escape(word) + r"\b", text):
                return occasion
    return "casual"


@app.post("/suggest")
def suggest(body: SuggestIn, user=Depends(get_current_user)):
    if body.occasion not in OCCASIONS:
        raise HTTPException(status_code=400, detail="unknown occasion")
    if body.note is not None and len(body.note) > 200:
        raise HTTPException(status_code=400, detail="note is too long (200 characters max)")

    items = load_closet(user)

    suggestions = None
    checked = None
    engine = "rules"
    notice = None

    # 1) try the AI stylist first
    if ai_enabled():
        if ai_allowed(user.id):
            try:
                ai_looks = ai_suggest_looks(items, body.occasion, body.note)
                suggestions = ai_to_suggestions(ai_looks)
                checked = count_combinations(items)
                engine = "ai"
            except Exception as error:
                print("Gemini failed, using the basic stylist:", type(error).__name__, str(error)[:150])
                notice = AI_DOWN_NOTICE
        else:
            notice = AI_LIMIT_NOTICE

    # 2) backup: the rule-based stylist
    if suggestions is None:
        suggestions, checked = suggest_looks(items, body.occasion, body.note)

    return {"engine": engine, "notice": notice, "combinations": checked, "looks": public_looks(suggestions)}


@app.post("/chat")
def chat(body: ChatIn, user=Depends(get_current_user)):
    message = body.message.strip()
    if message == "":
        raise HTTPException(status_code=400, detail="write a message first")
    if len(message) > 300:
        raise HTTPException(status_code=400, detail="message is too long (300 characters max)")

    items = load_closet(user)

    suggestions = None
    checked = None
    engine = "rules"
    notice = None
    occasion = None
    intro = None

    # 1) try the AI stylist first
    if ai_enabled():
        if ai_allowed(user.id):
            try:
                occasion, intro, ai_looks = ai_chat_looks(items, message, OCCASIONS)
                suggestions = ai_to_suggestions(ai_looks)
                checked = count_combinations(items)
                engine = "ai"
            except Exception as error:
                print("Gemini failed, using the basic stylist:", type(error).__name__, str(error)[:150])
                notice = AI_DOWN_NOTICE
        else:
            notice = AI_LIMIT_NOTICE

    # 2) backup: guess the occasion from words, then use the rule-based stylist
    if suggestions is None:
        occasion = guess_occasion(message)
        suggestions, checked = suggest_looks(items, occasion, message)
        intro = f"Here are some looks for {occasion}."

    return {
        "engine": engine,
        "notice": notice,
        "occasion": occasion,
        "intro": intro,
        "combinations": checked,
        "looks": public_looks(suggestions),
    }


@app.delete("/account")
async def delete_account(user=Depends(get_current_user)):
    items = (
        supabase.table("closet")
        .select("image_path")
        .eq("user_id", user.id)
        .execute()
    )
    paths = [item["image_path"] for item in items.data if item.get("image_path")]

    try:
        for i in range(0, len(paths), 100):
            supabase.storage.from_("cutouts").remove(paths[i:i + 100])
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="could not remove your photos, nothing was deleted, please try again",
        )

    supabase.table("outfits").delete().eq("user_id", user.id).execute()
    supabase.table("closet").delete().eq("user_id", user.id).execute()

    try:
        supabase.auth.admin.delete_user(user.id)
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="your data was removed but the account could not be closed, please try again",
        )

    return {"deleted": True}