from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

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