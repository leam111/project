from fastapi import FastAPI
app = FastAPI()


@app.get("/")
def hello():
    return {"message":"hello closet! "}






@app.get("/lea")
def leawriting():
    return {"message":"you just wrote your own api in PYTHON"}



@app.get("/claude")
def claude():
    return {"message":"claude you just did this!!"}