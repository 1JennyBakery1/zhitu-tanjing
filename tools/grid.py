from PIL import Image,ImageDraw
items='earth cube swing dna terrain cone throw cell'.split()
out=Image.new('RGB',(1280, 4*355),'#FFFFFF')
for i,name in enumerate(items):
 im=Image.open('checks/'+name+'.png');im.thumbnail((638,350));out.paste(im,(i%2*640,i//2*355))
out.save('checks/montage.jpg',quality=94)
