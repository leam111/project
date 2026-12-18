from rembg import new_session, remove
from PIL import Image

session = new_session("silueta")
photo = Image.open("shirt.jpg")
result = remove(photo, session=session)
result.save("shirt_cutout.png")
print("done!")  