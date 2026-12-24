"""Optical postprocess of original Blender renders. Each input is a real
3D camera frame, not an interpolation of a single still."""
from PIL import Image,ImageFilter
import numpy as np, json,sys
from pathlib import Path
src=Path(sys.argv[1]);frames=Path(sys.argv[2]);out=Path(sys.argv[3]);out.mkdir(parents=True,exist_ok=True)
data=json.loads(src.read_text());W,H=1200,790
yy,xx=np.mgrid[0:H,0:W];x=xx/W;y=yy/H
def p(q,v):
 eye=np.array(q['eye'],dtype=float);f=np.array(q['look'],dtype=float)-eye;f/=np.linalg.norm(f);r=np.cross(f,[0,0,1.]);r/=np.linalg.norm(r);u=np.cross(r,f);d=np.array(v)-eye;z=d@f
 if z<.5:return None
 return ((q['cx']+q['pixelFocal']*(d@r)/z)/960,(q['cy']-q['pixelFocal']*(d@u)/z)/632)
def addbeam(q,base,from_,to,width,power):
 a=p(q,from_);b=p(q,to)
 if not a or not b:return
 sx,sy=a;ex,ey=b;dx=ex-sx;dy=ey-sy;l=dx*dx+dy*dy
 if l<.002:return
 t=((x-sx)*dx+(y-sy)*dy)/l;perp=np.abs((x-sx)*dy-(y-sy)*dx)/np.sqrt(l)
 beam=np.exp(-2*(perp/(.004+width*np.maximum(0,t)))**2)*np.clip(t*12,0,1)*np.clip(1-t*.58,0,1)*(t>=0)
 base+=beam[...,None]*np.array([.78,.91,1.18])*power
def addglow(q,base,v,radius,strength):
 a=p(q,v)
 if not a:return
 cx,cy=a;w=np.exp(-(((x-cx)/radius)**2+((y-cy)/(radius*1.4))**2)*2)*strength
 base+=w[...,None]*np.array([.55,.86,1.35])
for i,q in enumerate(data['cameras']):
 f=frames/f'{i:03}.png'
 if not f.exists():continue
 im=Image.open(f).convert('RGB');base=np.asarray(im).astype(np.float32)
 # Lift the physically dark world into a soft filmic graphite sky.
 atmosphere=(6+3*np.exp(-((y-.38)/.46)**2))*np.exp(-base.mean(axis=2)/55)
 base+=atmosphere[...,None]*np.array([.86,.94,1.06])
 # Remove the rendered ground horizon seam with graphite atmospheric floor.
 floor=(8+4*np.exp(-((y-.33)/.40)**2))[...,None]*np.array([.83,.93,1.07]);base=np.maximum(base,floor)
 for a,b,w,e in [([-7,-1,2],[-9,-2,42],.060,27),([6.4,4.7,7],[15,11,47],.055,34),([0,0,18],[-1,0,43],.037,16)]:
  addbeam(q,base,a,b,w,e)
 addglow(q,base,[6.4,4.7,7.2],.028,32);addglow(q,base,[0,0,31.9],.012,19)
 # Slight soft optical bloom from bright actual mesh edges.
 bright=np.maximum(0,base-115);blur=np.asarray(Image.fromarray(bright.clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(2.3))).astype(float)
 base+=blur*.60
 rad=np.sqrt((x-.59)**2+((y-.52)*.82)**2);fade=(1-.22*np.clip((rad-.14)/.70,0,1))*(1-.18*np.clip((y-.80)/.20,0,1));base*=fade[...,None]
 outim=Image.fromarray(base.clip(0,255).astype('uint8')).resize((1080,711),Image.Resampling.LANCZOS)
 outim.save(out/f'{i:03}.webp',quality=91,method=4)
print(f'Finished {len(list(out.glob("*.webp")))} true rendered camera frames')
