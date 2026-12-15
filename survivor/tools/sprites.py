"""把奶蛙角色高清图转成像素精灵，打进一张图集 art/atlas.png，坐标写进 atlas.js
用法：python3 tools/sprites.py"""
import json,os
import numpy as np
from PIL import Image,ImageFilter
SRC='/home/claude/naiwa-unbox/art/'
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DARK=(29,26,34);RED=(92,18,32)
def pix(name,H,K=24,ol=DARK,flip=False,hue=None,sat=1.0,val=1.0):
    im=Image.open((name if name.startswith('/') else SRC+name)+'.webp').convert('RGBA');im=im.crop(im.getbbox())
    if flip:im=im.transpose(Image.FLIP_LEFT_RIGHT)
    w=max(1,round(im.width*H/im.height))
    sm=im.resize((w,H),Image.LANCZOS);a=np.array(sm).astype(np.float32);mask=a[...,3]>120
    rgb=Image.fromarray(np.clip(a[...,:3],0,255).astype(np.uint8),'RGB').filter(ImageFilter.UnsharpMask(radius=1,percent=80,threshold=2))
    # 提一点饱和度，小尺寸下颜色更鲜明
    hsv=np.array(rgb.convert('HSV')).astype(np.float32);hsv[...,1]=np.clip(hsv[...,1]*1.15*sat,0,255);hsv[...,2]=np.clip(hsv[...,2]*val,0,255)
    if hue is not None:hsv[...,0]=(hsv[...,0]+hue)%256
    rgb=Image.fromarray(hsv.astype(np.uint8),'HSV').convert('RGB')
    q=np.array(rgb.quantize(colors=K,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB'))
    O=np.zeros((H+2,w+2,4),np.uint8);O[1:-1,1:-1,:3]=q;O[1:-1,1:-1,3]=np.where(mask,255,0)
    m2=np.pad(mask,1);nb=np.zeros_like(m2)
    nb[1:,:]|=m2[:-1,:];nb[:-1,:]|=m2[1:,:];nb[:,1:]|=m2[:,:-1];nb[:,:-1]|=m2[:,1:]
    O[(~m2)&nb]=[*ol,255]
    return Image.fromarray(O,'RGBA')
# 名字: (原图, 高度, 描边)
S={
 # 主角
 'p_xs':('xs',30,DARK),'p_nw':('/home/claude/naiwa-tower/img/nw',32,DARK),'p_hr':('hr',30,DARK),'p_hp':('hp',30,DARK),
 'p_kn':('kn',32,DARK),'p_m6':('m6',30,DARK),'p_tf':('timefrog',30,DARK),'p_hg':('hg',30,DARK),'p_fj':('fj',30,DARK),
 'e_leaf':('xc',20,RED,{'hue':-20,'sat':1.3}),'e_fly':('ms',12,RED,{'hue':40,'sat':1.4,'val':1.2}),'e_lava':('bn',24,RED,{'hue':105,'sat':1.6}),'e_lavas':('bn',15,RED,{'hue':105,'sat':1.6}),'e_pud':('pp',20,RED,{'hue':-10,'sat':1.1}),
 'e_bomb':('bn',22,RED),'e_split':('c1',28,RED),'e_splits':('c1',17,RED),'e_laser':('vp',28,RED),
 # 小怪（红描边，一眼看出是敌人）
 'e_dog':('dg',24,RED),'e_mouse':('ms',17,RED),'e_snake':('snar',25,RED),'e_chick':('ck',24,RED),
 'e_cat':('ct',32,RED),'e_purple':('e_v_m4',27,RED),'e_plague':('e_plague',36,RED),'e_imp':('e_imp',32,RED),
 # 1.3 新小怪
 'e_nurse':('e_v_sage',28,RED),'e_shield':('e_v_castlelord',30,RED),'e_spit':('e_v_swampfrog',27,RED),'e_ghost':('e_v_jx_mist',28,RED),'e_mimic':('e_v_mimic2',26,RED),
 # 1.3 奶蛙之塔的首领
 't_rockfrog':('/home/claude/naiwa-tower/img/e_v_brock',60,RED),'t_king':('/home/claude/naiwa-tower/img/e_xsk',60,RED),'t_fogwhite':('/home/claude/naiwa-tower/img/e_xsw_f',58,RED),'t_snakeking':('/home/claude/naiwa-tower/img/e_snb',60,RED),
 't_bishop':('/home/claude/naiwa-tower/img/e_v_bishop',62,RED),'t_count':('/home/claude/naiwa-tower/img/e_vp',60,RED),'t_witch':('/home/claude/naiwa-tower/img/e_dghw',60,RED),'t_buddha':('/home/claude/naiwa-tower/img/e_hg',60,RED),'t_tophat':('/home/claude/naiwa-tower/img/e_dm',60,RED),
 't_thunderking':('/home/claude/naiwa-tower/img/e_v_bthunder_f',62,RED),'t_iceking':('/home/claude/naiwa-tower/img/e_c7',62,RED),'t_bloodbeast':('/home/claude/naiwa-tower/img/e_xch',62,RED),'t_snowking':('/home/claude/naiwa-tower/img/e_v_snowk2',60,RED),
 't_fourhead':('/home/claude/naiwa-tower/img/e_v_bfour',64,RED),'t_boilerdragon':('/home/claude/naiwa-tower/img/e_xcf',62,RED),'t_lavagiant':('/home/claude/naiwa-tower/img/e_v_lava_f',66,RED),'t_pearlqueen':('/home/claude/naiwa-tower/img/e_v_pot',60,RED),
 't_general':('/home/claude/naiwa-tower/img/e_v_general_f',66,RED),'t_shadow':('/home/claude/naiwa-tower/img/e_xsh',62,RED),'t_fallen':('/home/claude/naiwa-tower/img/e_v_bfallen_f',64,RED),'t_cosmicegg':('/home/claude/naiwa-tower/img/e_egf',62,RED),
 # 首领
 'b_gate':('xcf',58,RED),'b_boss':('bx',72,RED),
 'b_dog':('dg',56,RED),'b_snake':('snar',60,RED,{'hue':-70,'sat':1.2}),'b_chick':('ck',58,RED,{'hue':150,'sat':1.3}),
 'b_cat':('ct',62,RED,{'hue':110,'sat':.8,'val':1.05}),'b_mech':('bn',58,RED,{'sat':.15,'val':.9}),
 'm_gold':('hg',36,RED),'m_kungfu':('n1',38,RED),'m_napo':('np',40,RED),
 # 场景
 'egg':('eg',20,DARK),'coin':('coin',10,DARK),
 # 安迪（店主立绘）
 'andi':('an',56,DARK),'andi_s':('an',26,DARK),
}
# 卡牌道具的小头像：统一 28 高
for n in 'xs hr eg kn timefrog xg xsk np m6 hg n1 ck ms dg ct sn pp bn c1 vp hp fj n2 xc e_v_m3 bnl an'.split():
    S['i_'+n]=(n,28,DARK)
ims={k:pix(v[0],v[1],ol=v[2],**(v[3] if len(v)>3 else {})) for k,v in S.items()}
# 货架式打包
W=512;x=y=rowh=0;pos={}
for k,im in sorted(ims.items(),key=lambda kv:-kv[1].height):
    if x+im.width>W:x=0;y+=rowh+1;rowh=0
    pos[k]=[x,y,im.width,im.height];x+=im.width+1;rowh=max(rowh,im.height)
A=Image.new('RGBA',(W,y+rowh+1))
for k,(px,py,w,h) in pos.items():A.paste(ims[k],(px,py))
os.makedirs(ROOT+'/art',exist_ok=True);A.save(ROOT+'/art/atlas.png')
open(ROOT+'/atlas.js','w').write('/* 自动生成：tools/sprites.py */\nconst ATLAS='+json.dumps(pos,separators=(',',':'))+';\n')
print('atlas',A.size,len(pos))
