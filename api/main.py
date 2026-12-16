from sys import path

from fastapi import FastAPI, Form,UploadFile,File,HTTPException,Depends,Header
from fastapi.middleware.cors import CORSMiddleware
from io import BytesIO
from PIL import Image,UnidentifiedImageError,ImageStat,ImageFilter
from networkx import edges
from networkx import edges
from rembg import remove , new_session
from fastapi.responses import Response 
import uuid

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

def get_current_user(authorization: str = Header(None)):
    if authorization is None or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="please log in")

    token = authorization.split(" ")[1]         # keep only the part after "Bearer "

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



@app.get("/lea")
def leawriting():
    return {"message":"you just wrote your own api in PYTHON"}

@app.get("/claude")
def claude():
    return {"message":"claude you just did this!!"}


@app.get("/testing")
def testing():
    result = supabase.table("test").select("*").execute()
    return result.data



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
    result = supabase.table("closet").select("*").eq("user_id", user.id).execute()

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
async def cutout(file: UploadFile = File(...), name: str = Form(...), category: str = Form(...),user=Depends(get_current_user)):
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

    result = remove(photo, session=session)
    buffer = BytesIO()
    result.save(buffer, format="PNG")
    file_id = str(uuid.uuid4())
    path = f"{file_id}.png"
    supabase.storage.from_("cutouts").upload(path, buffer.getvalue(), {"content-type": "image/png"})
    public_url = supabase.storage.from_("cutouts").get_public_url(path)
    supabase.table("closet").insert({"name": name, "category": category, "image_path": path, "user_id": user.id}).execute()
    return {"url": public_url, "name": name, "category": category}




