from fastapi import FastAPI, Form,UploadFile,File,HTTPException,Depends,Header
from fastapi.middleware.cors import CORSMiddleware
from io import BytesIO
from PIL import Image,UnidentifiedImageError,ImageStat,ImageFilter
from rembg import remove , new_session
import uuid
from pydantic import BaseModel
from typing import Optional
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import re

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

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"]
)

class OutfitIn(BaseModel):
    top_id:int
    bottom_id:int
    name:Optional[str]=None
    occasion:Optional[str]=None



class OutfitUpdate(BaseModel):
    name:Optional[str]=None
    occasion:Optional[str]=None


OCCASIONS=["casual","work","party","date night","travel","formal","business casual"]
COLOR_HEX = {
    "black": "#222222",
    "white": "#ffffff",
    "grey": "#9e9e9e",
    "beige": "#d9c3a0",
    "cream": "#fff5dc",
    "brown": "#7b4f2c",
    "burgundy": "#800020",
    "red": "#d32f2f",
    "coral": "#ff7f6e",
    "pink": "#f48fb1",
    "orange": "#fb8c00",
    "mustard": "#d4a017",
    "yellow": "#fdd835",
    "olive": "#708238",
    "green": "#43a047",
    "teal": "#167c7c",
    "turquoise": "#26c6c6",
    "blue": "#1e88e5",
    "navy": "#1f2a5c",
    "lavender": "#b79ee6",
    "purple": "#8e24aa",
}

COLORS = list(COLOR_HEX.keys()) + ["multicolor"]

def clean_color(color):
    if color is None:
        return None
    color=color.strip().lower()
    if color == "":
        return None
    if color not in COLORS:
        raise HTTPException (status_code=400,detail="unknown color")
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


def nearest_color_name(color_hex):
    r, g, b = hex_to_rgb(color_hex)
    best_name = None
    best_distance = None
    for name, reference in COLOR_HEX.items():
        rr, rg, rb = hex_to_rgb(reference)
        distance = (r - rr) ** 2 + (g - rg) ** 2 + (b - rb) ** 2
        if best_distance is None or distance < best_distance:
            best_name = name
            best_distance = distance
    return best_name


def resolve_color(color, color_hex):
    color_hex = clean_color_hex(color_hex)
    color = clean_color(color)
    if color_hex is not None and color != "multicolor":
        color = nearest_color_name(color_hex)
    return color, color_hex


class ItemUpdate(BaseModel):
    name:str
    color:Optional[str]=None
    color_hex:Optional[str]=None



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




@app.get("/")
def hello():
    return {"message":"hello closet! "}



ALLOWED_TYPES=["image/jpeg","image/png","image/webp"]
MAX_SIZE=5*1024*1024 #5 mb in bytes



@app.post("/uploadpic")
async def uploadpic(file: UploadFile = File(...)):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Please upload a JPG, PNG or WEBP photo.")

    contents = await file.read()

    if len(contents) > MAX_SIZE:
        raise HTTPException(status_code=413, detail="Photo is too big. The maximum is 5 MB.")

    return {
        "filename": file.filename,
        "content_type": file.content_type,
        "size_bytes": len(contents),
    }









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


@app.post("/cutout")
async def cutout(file: UploadFile = File(...), name: str = Form(...), category: str = Form(...), color: str = Form(""), color_hex: str = Form(""), user=Depends(get_current_user)):  
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="please upload a jpg,png or webp photo")
    contents = await file.read()
    if len(contents) > MAX_SIZE:
        raise HTTPException(status_code=413, detail="photo is too big , the maximum is 5 mb")
    try:
        photo = Image.open(BytesIO(contents))
    except UnidentifiedImageError:
        raise HTTPException(status_code=400, detail="the file is not a readable image")

    problem = check_quality(photo)
    if problem:
        raise HTTPException(status_code=400, detail=problem)

    name = name.strip()
    category = category.strip().lower()
    if category not in ["top", "bottom"]:
        raise HTTPException(status_code=400, detail="category must be either 'top' or 'bottom'")
    if name == "" or len(name) > 50:
        raise HTTPException(status_code=400, detail="name cannot be empty")

    color, color_hex = resolve_color(color, color_hex)
    result = remove(photo, session=session)
    buffer = BytesIO()
    result.save(buffer, format="PNG")
    file_id = str(uuid.uuid4())
    path = f"{file_id}.png"
    supabase.storage.from_("cutouts").upload(path, buffer.getvalue(), {"content-type": "image/png"})
    public_url = supabase.storage.from_("cutouts").get_public_url(path)
    supabase.table("closet").insert({"name": name, "category": category, "image_path": path, "user_id": user.id, "color": color, "color_hex": color_hex}).execute()
    return {"url": public_url, "name": name, "category": category, "color": color, "color_hex": color_hex}

@app.post("/outfits")
async def save_outfit(outfit: OutfitIn, user=Depends(get_current_user)):
    name, occasion = clean_name_and_occasion(outfit.name, outfit.occasion)

    top_result = (
        supabase.table("closet")
        .select("*")
        .eq("id", outfit.top_id)
        .eq("user_id", user.id)
        .execute()
    )
    if len(top_result.data) == 0:
        raise HTTPException(status_code=404, detail="top not found")
    top = top_result.data[0]
    if top["category"] != "top":
        raise HTTPException(status_code=400, detail="top_id must point to a top")

    bottom_result = (
        supabase.table("closet")
        .select("*")
        .eq("id", outfit.bottom_id)
        .eq("user_id", user.id)
        .execute()
    )
    if len(bottom_result.data) == 0:
        raise HTTPException(status_code=404, detail="bottom not found")
    bottom = bottom_result.data[0]
    if bottom["category"] != "bottom":
        raise HTTPException(status_code=400, detail="bottom_id must point to a bottom")

    existing = (
        supabase.table("outfits")
        .select("id")
        .eq("user_id", user.id)
        .eq("top_id", outfit.top_id)
        .eq("bottom_id", outfit.bottom_id)
        .execute()
    )
    if len(existing.data) > 0:
        raise HTTPException(status_code=409, detail="you already saved this look")

    saved = (
        supabase.table("outfits")
        .insert({
            "user_id": user.id,
            "top_id": outfit.top_id,
            "bottom_id": outfit.bottom_id,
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
        looks.append({
            "id": outfit["id"],
            "name": outfit["name"],
            "occasion": outfit["occasion"],
            "top": items_by_id[outfit["top_id"]],
            "bottom": items_by_id[outfit["bottom_id"]],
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