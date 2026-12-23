from PIL import Image,ImageDraw,ImageFont
f=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',44,index=2)
W=Image.new('RGB',(786*3+80,1700),'#fff');d=ImageDraw.Draw(W)
for i,(k,t) in enumerate([('ink','A 水墨'),('glow','B 夜光'),('px','C 清爽像素')]):W.paste(Image.open(k+'.png').convert('RGB'),(i*826,90));d.text((i*826+10,14),t,fill='#222',font=f)
W.save('奶蛙修仙_三种画风.png');W.resize((1220,850)).save('all.png')
