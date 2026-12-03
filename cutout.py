from rembg import new_session, remove
from PIL import Image 


# photo = Image.open("shirt.jpg")
# result = remove(photo)
# result.save("shirt_cutout.png")
# print("done!")

session = new_session("silueta")
photo = Image.open("bluetop.jpg")
result = remove(photo,session = session)
result.save("bluetop_cutout.png")
print("done!")