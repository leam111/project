from PIL import Image,ImageStat,ImageFilter
fileNames = ["blurry.jpg","clear.jpg","dark.jpg"]

for i in fileNames:
 photo=Image.open(i)
 new_photo=photo.convert("L")
 new_photo.thumbnail((800,800))
 edges = new_photo.filter(ImageFilter.FIND_EDGES)

 average = ImageStat.Stat(new_photo).mean[0]
 variance = ImageStat.Stat(edges).var[0]
 print(i,average,variance)
 
