"""Original 3D architectural visualization, projected and supersampled offline.
All geometry and materials are procedural, no reference artwork is embedded."""
import math, random, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path
random.seed(731)
W,H,S=1366,900,2
C=np.array([28.,-40.,30.]);F=np.array([0.,0.,14.])-C;F/=np.linalg.norm(F);R=np.cross(F,[0,0,1.]);R/=np.linalg.norm(R);U=np.cross(R,F)
def project(v):
 d=np.asarray(v)-C;z=d@F
 return ((910+1300*(d@R)/z)*S,(495-1300*(d@U)/z)*S,z) if z>3 else None
def p2(v):return (v[0],v[1])
yy,xx=np.mgrid[0:H*S,0:W*S];x=xx/(W*S);y=yy/(H*S)
v=12+8*np.exp(-((y-.41)**2)/.14)+2*np.exp(-((x-.65)**2)/.15)
bg=np.stack([v*.88,v*.94,v*1.04],axis=-1).clip(0,255).astype('uint8')
im=Image.fromarray(bg,'RGB');glow=Image.new('RGB',im.size);gd=ImageDraw.Draw(glow);d=ImageDraw.Draw(im)
def color(c):return tuple(max(0,min(255,int(k))) for k in c)
def line(pts,c,w=.6, bloom=0):
 ps=[project(v) for v in pts]
 if any(p is None for p in ps):return
 ps=list(map(p2,ps))
 d.line(ps,fill=color(c),width=max(1,round(w*S)),joint='curve')
 if bloom:gd.line(ps,fill=color([a*bloom for a in c]),width=max(1,round(w*S*1.35)),joint='curve')
def poly(verts,c,outline=None,w=.5):
 ps=[project(v) for v in verts]
 if any(p is None for p in ps):return
 ps=list(map(p2,ps));d.polygon(ps,fill=color(c))
 if outline:d.line(ps+[ps[0]],fill=color(outline),width=max(1,round(w*S)))
def ring(x,y,w,b,z):
 return [(x-w/2,y-b/2,z),(x+w/2,y-b/2,z),(x+w/2,y+b/2,z),(x-w/2,y+b/2,z)]
def mix(a,b,t):return tuple(a[i]*(1-t)+b[i]*t for i in range(3))
def dist(v):return (np.array(v)-C)@F
# dense illuminated street topology, with irregular city blocks and lights.
for k in range(-19,20):
 a=k*2.7
 for offs in [-.29,.29]:
  line([(a+offs,-53,.02),(a+offs,53,.02)],(22,25,30),.45)
  line([(-53,a+offs,.02),(53,a+offs,.02)],(22,25,30),.45)
for i in range(2100):
 q=random.randint(-19,19)*2.7+random.choice([-.3,.3]);v=random.uniform(-54,54);pts=[(q,v,.035),(q,v+random.uniform(.045,.15),.035)]
 if i%2:pts=[(p[1],p[0],p[2]) for p in pts]
 lum=random.uniform(.25,1.0);line(pts,(66*lum,89*lum,111*lum),.5,.45)
buildings=[]
for ix in range(-17,18):
 for iy in range(-17,18):
  x=ix*2.7+random.uniform(-.27,.27);y=iy*2.7+random.uniform(-.27,.27);r=math.hypot(x,y)
  if r<4.2 or random.random()<.17:continue
  # cluster of high-rise buildings with low urban fabric extending to horizon
  close=math.exp(-((x-1.0)**2+(y-2.0)**2)/115)
  h=.55+random.random()**1.6*2.6+close*random.random()**1.6*10.4
  w=random.uniform(.95,1.96);b=random.uniform(1,2.1)
  buildings.append((x,y,w,b,h,'ordinary'))
special=[(6.4,4.7,1.55,1.43,15.2,'beacon'),(-3.5,3.8,1.35,1.6,12.5,'ordinary'),(1.8,5.4,1.7,1.45,12.1,'ordinary'),(-5.3,-1.7,1.6,1.7,11.8,'ordinary'),(4.4,-5.7,1.35,1.5,11.5,'ordinary'),(-2.2,6.7,1.5,1.7,12.0,'ordinary'),(4.8,1.6,1.45,1.6,10.6,'ordinary'),(-6,-4.5,1.8,1.5,8.2,'ordinary'),(-6.1,1.8,1.25,1.2,11.3,'ordinary'),(-6.6,-1.2,1.15,1.3,12.5,'ordinary'),(-5.3,-4.7,1.45,1.5,9.4,'ordinary'),(-2.2,-4.2,1.3,1.3,10.2,'ordinary'),(3.2,7.2,1.35,1.45,12.5,'ordinary'),(5.5,-1.7,1.65,1.5,9.8,'ordinary'),(3.2,-4.7,1.25,1.4,8.8,'ordinary'),(0,0,2.65,2.45,25.5,'tower')]
for q in special:
 buildings=[b for b in buildings if math.hypot(b[0]-q[0],b[1]-q[1])>1.8];buildings.append(q)
buildings.sort(key=lambda q:dist((q[0],q[1],q[4]*.21)),reverse=True)
def box(x,y,w,b,h,kind):
 r=math.hypot(x,y);depth=dist((x,y,0));cluster=math.exp(-(r/19)**2);lum=(.44+.92*cluster)*max(.31,min(1.1,1.15-(depth-43)*.014))
 if kind=='beacon':lum=1.25
 A=ring(x,y,w,b,0);B=ring(x,y,w,b,h);base=(10,13,16);edge=tuple((58+v)*lum for v in [12,22,32]);fine=tuple(k*.82 for k in edge)
 if kind=='beacon':edge=(77,120,176);fine=(51,85,130)
 poly([A[0],A[1],B[1],B[0]],(15,18,23),edge)
 poly([A[1],A[2],B[2],B[1]],(12,16,22),edge)
 poly(B,(19,23,30),edge,.75)
 floors=int(h/.34)
 if h>2:
  for i in range(1,floors):
   z=h*i/floors;q=ring(x,y,w,b,z);co=tuple(k*(.72 if i%4 else 1.08) for k in fine)
   if kind=='beacon' and 5<i<floors*.70:
    u=math.sin((i-5)/(floors*.7-5)*math.pi);co=(78+140*u,122+130*u,170+85*u)
   line([q[0],q[1],q[2]],co,.68 if kind=="beacon" else .48,1.3 if kind=='beacon' else 0)
 for j in range(1,5 if h>5 else 3):
  frac=j/(5 if h>5 else 3)
  for a,b1 in [(0,1),(1,2)]:
   line([mix(A[a],A[b1],frac),mix(B[a],B[b1],frac)],fine,.45)
 if h>3.5:
  rw=w*.68;rb=b*.67;top=ring(x,y,rw,rb,h+.13)
  poly(top,(16,19,23),fine,.55)
  q=ring(x,y,rw,rb,h+.30);poly([top[0],top[1],q[1],q[0]],(16,21,28),fine,.5);poly([top[1],top[2],q[2],q[1]],(13,17,22),fine,.5);poly(q,(19,23,29),edge,.55)
  if random.random()>.45:
   line([(x,y,h+.30),(x,y,h+.95)],edge,.72)
 # random illuminated windows, rooftop aviation markers
 if h>5:
  for _ in range(int(h*1.1)):
   z=random.uniform(.5,h-.2);t=random.choice([.2,.4,.6,.8]);v=mix(A[0],A[1],t);co=(64,85,107) if kind!='beacon' else (132,185,243)
   line([(v[0],v[1]-.006,z),(v[0]+w*.035,v[1]-.006,z)],tuple(k*lum for k in co),.5,.8)
 if kind=='beacon':
  for k in range(25):
   z=h*(.12+k*.024);z2=z+h*.0241;u=math.sin((k+1)/26*math.pi)**1.5
   l=ring(x,y,w,b,z);j=ring(x,y,w,b,z2)
   for i in [0,1]:
    tone=(17+26*u,31+49*u,49+77*u)
    poly([l[i],l[i+1],j[i+1],j[i]],tone)
    line([l[i],l[i+1]],(65+100*u,100+96*u,150+81*u),.6,.65)
  lo=ring(x,y,w,b,h*.09);hi=ring(x,y,w,b,h*.78)
  for j in [0,1,2]:
   line([lo[j],hi[j]],(175,213,255),1.2,1.2)
def tower():
 n=73;st=[]
 for i in range(n+1):
  z=25.5*i/n;t=i/n
  # subtly curved, essentially vertical structural fins; taper at the crown
  w=2.27*(1-.24*t+.105*math.sin(8*t));b=2.05*(1-.25*t+.07*math.sin(9*t))
  a=.06+.19*t+math.sin(t*math.pi)*.30
  Q=[]
  for xx,yy in [(-w/2,-b/2),(w/2,-b/2),(w/2,b/2),(-w/2,b/2)]:
   Q.append((xx*math.cos(a)-yy*math.sin(a)+.11*math.sin(t*5),xx*math.sin(a)+yy*math.cos(a),z))
  st.append(Q)
 for k in range(n):
  a,b=st[k],st[k+1]
  for j in [0,1]:
   l=(j+1)%4;poly([a[j],a[l],b[l],b[j]],(9+2*j,14+2*j,20+2*j))
 for k,q in enumerate(st):
  line(q+[q[0]],(133,151,179) if k%4==0 else (70,91,119),.55,.28)
 for j in range(4):
  line([q[j] for q in st],((180,205,235) if j==1 else (108,139,177)),.87,(.90 if j==1 else .35))
  for v in [.22,.45,.68,.85]:
   line([mix(q[j],q[(j+1)%4],v) for q in st],(62,90,125),.43,.25)
 for k in range(0,n-7,7):
  for j in [0,1,2]:
   line([st[k][j],st[k+7][(j+1)%4]],(112,143,181),.54,.35)
   if k%2:line([st[k][(j+1)%4],st[k+7][j]],(88,121,160),.5,.2)
 for j in range(4):
  line([st[-1][j],(0,0,27.15)],(147,179,218),.65,.65)
 line([(0,0,26),(0,0,31.5)],(154,191,229),.9,1.)
 for z,w in [(25.15,3.9),(26.2,3.3),(27.5,3.0)]:
  for k in [0,1]:
   pts=[(-w/2,0,z),(w/2,0,z)] if k==0 else [(0,-w/2,z),(0,w/2,z)]
   line(pts,(106,172,244),.82,.9)
 for z in [28,29,30,31.5]:
  p=project((0,0,z));rad=(2 if z<31 else 3)*S;gd.ellipse((p[0]-rad,p[1]-rad,p[0]+rad,p[1]+rad),fill=(160,205,252));d.ellipse((p[0]-S,p[1]-S,p[0]+S,p[1]+S),fill=(188,217,248))
for q in buildings:
 if q[-1]=='tower':tower()
 else:box(*q)
# small optical glints, recognizable traffic and facade indicators.
for k in range(330):
 z=random.uniform(.02,.18);a=random.randint(-15,15)*2.7+.35;b=random.uniform(-38,38)
 p=project((a,b,z) if k%2 else (b,a,z))
 if p is None:continue
 if 0<p[0]<W*S and H*S*.54<p[1]<H*S:
  lum=random.uniform(.35,1);col=color((90*lum,120*lum,156*lum));d.point((int(p[0]),int(p[1])),fill=col);gd.point((int(p[0]),int(p[1])),fill=col)
# Soft volumetric spotlights and local atmospheric bloom rendered as optical layers.
x=xx/(W*S);y=yy/(H*S)
base=np.asarray(im).astype(np.float32)
g=np.asarray(glow.filter(ImageFilter.GaussianBlur(2.5*S))).astype(np.float32)
g2=np.asarray(glow.filter(ImageFilter.GaussianBlur(13*S))).astype(np.float32)
g3=np.asarray(glow.filter(ImageFilter.GaussianBlur(39*S))).astype(np.float32)
base+=g*.95+g2*1.5+g3*1.6
for sx,sy,ex,ey,width,strength in [(.52,.69,.478,-.17,.055,48),(.812,.69,1.02,-.09,.06,52),(.67,.37,.655,-.16,.025,22)]:
 dx=ex-sx;dy=ey-sy;t=((x-sx)*dx+(y-sy)*dy)/(dx*dx+dy*dy);perp=np.abs((x-sx)*dy-(y-sy)*dx)/math.hypot(dx,dy);beam=np.exp(-(perp/(.004+width*np.maximum(0,t)))**2*2)*np.clip(t*10,0,1)*np.clip(1-t*.58,0,1)*(t>=0)
 base+=beam[...,None]*np.array([.78,.9,1.18])*strength
# local beam around selected tower, soft chromatic glass and ambient particles
for z,radius,strength in [(31.5,.013,27),(25.5,.018,13),(11,.028,6)]:
 p=project((0,0,z));cx=p[0]/(W*S);cy=p[1]/(H*S)
 w=np.exp(-(((x-cx)/radius)**2+((y-cy)/radius)**2)*2)*strength
 base+=w[...,None]*np.array([.75,1,1.4])
for z,radius,strength in [(7.2,.032,35),(9,.019,17)]:
 p=project((6.4,4.7,z));cx=p[0]/(W*S);cy=p[1]/(H*S)
 w=np.exp(-(((x-cx)/radius)**2+((y-cy)/(radius*1.8))**2)*2)*strength;base+=w[...,None]*np.array([.55,.86,1.35])
# darken distant geometry and foreground, leaving the center-right detail visible.
falloff=1-.52*np.clip((y-.74)/.26,0,1);base*=falloff[...,None]
rng=np.random.default_rng(42);base+=rng.normal(0,.64,base.shape[:2])[...,None]
base=base.clip(0,255).astype('uint8');out=Image.fromarray(base);out=out.resize((W,H),Image.Resampling.LANCZOS)
out.save(Path(__file__).parent.parent/'dist/assets/city-cinematic.webp',quality=93,method=6)
print("Original city asset",len(buildings),"buildings",out.size)

geo=[dict(x=q[0],y=q[1],w=q[2],d=q[3],h=q[4],type=q[5],r=math.hypot(q[0],q[1]),lum=.75,detail=.8) for q in buildings]
(Path(__file__).parent.parent/'dist/city-geometry.js').write_text('window.LUMENVA_CITY_GEOMETRY='+json.dumps(geo,separators=(',',':'))+';\n')
