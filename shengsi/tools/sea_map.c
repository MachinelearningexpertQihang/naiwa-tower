/* 立体海图：高度场 + SDF 光线步进，自己写的渲染器。
   gcc -O3 -march=native -ffast-math -fopenmp tools/sea_map.c -o /tmp/map/sm -lm && /tmp/map/sm 2.6 2 /tmp/map/o.ppm */
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{float x,y,z;}V;
static inline V v3(float a,float b,float c){V r={a,b,c};return r;}
static inline V add(V a,V b){return v3(a.x+b.x,a.y+b.y,a.z+b.z);}static inline V mul(V a,float k){return v3(a.x*k,a.y*k,a.z*k);}static inline V mulv(V a,V b){return v3(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static inline V nrm(V a){return mul(a,1/sqrtf(dot(a,a)+1e-12f));}
static inline V mixv(V a,V b,float k){return add(mul(a,1-k),mul(b,k));}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static inline float h2(int x,int y){unsigned n=x*374761393u+y*668265263u;n=(n^(n>>13))*1274126177u;return((n^(n>>16))&0xffffff)/16777215.f;}
static float ns(float x,float y){int i=floorf(x),j=floorf(y);float u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);float a=h2(i,j),b=h2(i+1,j),c=h2(i,j+1),d=h2(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
static float fbm(float x,float y,int o){float s=0,a=.5;for(int i=0;i<o;i++){s+=a*ns(x,y);float t=x*1.6f-y*1.2f;y=x*1.2f+y*1.6f+7.3f;x=t+3.1f;a*=.5f;}return s;}
static float ridge(float x,float y,int o){float s=0,a=.5;for(int i=0;i<o;i++){float n=1-fabsf(ns(x,y)*2-1);s+=a*n*n;float t=x*1.6f-y*1.2f;y=x*1.2f+y*1.6f+5.7f;x=t+1.7f;a*=.5f;}return s;}
#define MW 1240
#define MH 208
#define EL .80f
static float SE,CE;
enum{PORT,LOTUS,WOOD,BELL,TEA,ROAD,ICE,RIDGE,STORM,NI};
/* 岛心：屏幕坐标（海图像素），半径 */
static float C[NI][3]={{66,146,35},{190,98,51},{294,160,27},{398,96,46},{534,142,55},{648,82,28},{770,140,58},{888,82,30},{1024,134,61}};
static float CX[NI],CZ[NI],R[NI];
#define HS_ 2
static float *HF;static unsigned char *MT;static int HX,HZ;
static inline float hraw(float x,float z){float fx=x*HS_,fz=z*HS_;int i=fx,j=fz;if(i<0||j<0||i>=HX-1||j>=HZ-1)return -14;fx-=i;fz-=j;float*p=HF+j*HX+i;return p[0]*(1-fx)*(1-fz)+p[1]*fx*(1-fz)+p[HX]*(1-fx)*fz+p[HX+1]*fx*fz;}
static float isle(int k,float x,float z,float*dn){float dx=(x-CX[k])/1.22f,dz=(z-CZ[k])/1.02f,d=sqrtf(dx*dx+dz*dz),a=atan2f(dz,dx);float w=(fbm(x*.045f+k*9,z*.045f,4)-.47f)*R[k]*1.05f+sinf(a*3+k*2)*R[k]*.07f+(fbm(x*.16f,z*.16f+k*5,3)-.45f)*R[k]*.22f;*dn=d/R[k];return R[k]-d+w;}
static float height(float x,float z,int*id){float best=-1e9;int b=0;float dn=0,bd=9;for(int k=0;k<NI;k++){float dx=x-CX[k],dz=z-CZ[k];if(dx*dx+dz*dz>R[k]*R[k]*7)continue;float m=isle(k,x,z,&dn);if(m>best){best=m;b=k;bd=dn;}}
 *id=b;if(best<-60)return -14-3*fbm(x*.03f,z*.03f,3);float m=best;float h;float n=fbm(x*.07f,z*.07f,5),n2=fbm(x*.25f,z*.25f,4);
 if(m<0)h=-14*(1-expf(m*.055f))-2*n*ss(0,-20,m);else h=ss(0,9,m)*2.6f+m*.06f;
 if(m>0){float in=ss(4,20,m);switch(b){case PORT:h+=in*(4+7*n)*ss(-14,14,x-CX[b]+ (z-CZ[b])*-.3f);break;case LOTUS:{float r=bd;h+=in*(2+4*n)*ss(.62f,.9f,r)+in*1.2f;h-=in*3.4f*ss(.58f,.5f,fbm(x*.09f+3,z*.09f,3)+.12f)*0;}break;case WOOD:h+=in*(4+9*n);break;
  case TEA:h+=in*(3+3*n);{/* 台地 */float t=ss(8,26,m)*4.5f;h+=t*ss(.42f,.5f,n);}break;case ROAD:h+=in*(6+12*ridge(x*.06f,z*.06f,4));break;
  case ICE:{float p=ridge(x*.034f+4,z*.034f,6);float e=ss(6,40,m);h+=e*(10+58*p*p)*(.45f+.75f*ss(10,-22,z-CZ[b]));}break;case RIDGE:{float p=ridge(x*.055f,z*.055f+9,5);h+=ss(2,20,m)*(8+42*p*p);}break;
  case STORM:{float p=ridge(x*.045f+2,z*.045f,6);float back=ss(18,-20,z-CZ[b]);h+=ss(3,24,m)*(5+30*p*p)*ss(.2f,.62f,bd)*(.32f+.8f*back)+ss(5,30,m)*5;}break;}h+=(n2-.45f)*1.8f*ss(2,10,m);}
 if(b==BELL){/* 沉在浅水里：只有几块礁石露头 */h=m<0?h:-3.6f+1.6f*n+ss(.62f,.8f,fbm(x*.08f,z*.08f+4,3)+.08f)*9*ss(.45f,.85f,bd);if(m<0)h=fminf(h,-3.2f);}
 return h;}
/* ---------- 建筑 ---------- */
typedef struct{int t,m;V p;float a,b,c,r;}O;/* t:0 盒 1 柱 2 环墙 3 锥 4 球 5 八面体 6 拱墙环 */
static O ob[900];static int no;static int *cell[(MW/10+2)*70];static int cn[(MW/10+2)*70];static int GX_,GZ_;
static float sd(const O*o,V q){V p=v3(q.x-o->p.x,q.y-o->p.y,q.z-o->p.z);if(o->r!=0){float c=cosf(o->r),s=sinf(o->r),x=p.x*c+p.z*s;p.z=-p.x*s+p.z*c;p.x=x;}
 switch(o->t){case 0:{float x=fabsf(p.x)-o->a,y=fabsf(p.y-o->b)-o->b,z=fabsf(p.z)-o->c;float ax=fmaxf(x,0),ay=fmaxf(y,0),az=fmaxf(z,0);return sqrtf(ax*ax+ay*ay+az*az)+fminf(fmaxf(x,fmaxf(y,z)),0)-.12f;}
 case 1:{float d=sqrtf(p.x*p.x+p.z*p.z)-o->a*(1-.12f*cl(p.y/(2*o->b),0,1)),y=fabsf(p.y-o->b)-o->b;float ax=fmaxf(d,0),ay=fmaxf(y,0);return sqrtf(ax*ax+ay*ay)+fminf(fmaxf(d,y),0);}
 case 2:{float a=atan2f(p.z,p.x*o->c),r=sqrtf(p.x*p.x*o->c*o->c+p.z*p.z),d=fabsf(r-o->a)-1.5f,bt=o->b*2+(sinf(a*44)>0?1.6f:0),y=fabsf(p.y-bt*.5f)-bt*.5f;float ax=fmaxf(d,0),ay=fmaxf(y,0);return(sqrtf(ax*ax+ay*ay)+fminf(fmaxf(d,y),0))*.7f;}
 case 3:{float r=sqrtf(p.x*p.x+p.z*p.z),k=o->a/o->b;float d=(r-(o->b-p.y)*k)/sqrtf(1+k*k);return fmaxf(d,-p.y);}
 case 4:return(sqrtf(p.x*p.x+p.y*p.y/(o->b*o->b)+p.z*p.z)-o->a)*fminf(1,o->b)*.9f;
 case 5:{float y=p.y-o->b,s=fabsf(p.x)/o->a+fabsf(y)/o->b+fabsf(p.z)/o->a-1;return s/sqrtf(2/(o->a*o->a)+1/(o->b*o->b))*1.0f;}
 case 6:{/* 角斗场：两层拱、里面是台阶 */float r=sqrtf(p.x*p.x*.74f+p.z*p.z),a=atan2f(p.z,p.x*.86f);float ht=o->b*(1-.42f*ss(.25f,.75f,fbm(a*1.6f+20,3,3)+.16f*sinf(a+.8f)));float d=fabsf(r-o->a)-1.7f,y=fabsf(p.y-ht*.5f)-ht*.5f;float w=fmaxf(d,y);
   float s=o->a*6.283f/30,u=a/6.283f*30;u=(u-floorf(u)-.5f)*s;for(int k=0;k<2;k++){float by=k*o->b*.48f,yy=p.y-by-.6f,q=yy<o->b*.24f?fabsf(u):sqrtf(u*u+(yy-o->b*.24f)*(yy-o->b*.24f));float ar=fmaxf(q-s*.3f,-yy);if(r>o->a-.4f)w=fmaxf(w,-ar);}
   float st=fmaxf(r-o->a+1.2f,p.y-fmaxf(.8f,(r-o->a*.5f)*.9f*floorf(1+0)));st=fmaxf(st,-(p.y+6));return fminf(w,st*.62f)*.72f;}}return 1e9;}
static void put(int t,int m,float x,float y,float z,float a,float b,float c,float r){O o={t,m,{x,y,z},a,b,c,r};ob[no++]=o;}
static int land(float x,float z){return hraw(x,z);}
static void build(void){
 float x,z;/* 奶泡港：白房子、栈桥、灯塔 */x=CX[PORT];z=CZ[PORT];for(int i=0;i<26;i++){float a=h2(i,1)*6.28f,d=(.15f+.6f*h2(i,2))*R[PORT],X=x+cosf(a)*d*1.1f,Z=z+sinf(a)*d*.8f,H=hraw(X,Z);if(H<2.2f)continue;float w=1.5f+h2(i,3)*1.1f,hh=1.5f+h2(i,4)*1.4f,rr=h2(i,5)*1.2f;put(0,1,X,H-1,Z,w,hh,w*.85f,rr);if(i%3)put(3,2,X,H-1+hh*2,Z,w*1.35f,1.9f,0,0);}
 {float X=x+R[PORT]*.98f,Z=z+R[PORT]*.3f;for(int i=0;i<7;i++){put(0,3,X+i*3.6f,.6f,Z,1.9f,.3f,1.5f,0);put(1,3,X+i*3.6f,-4,Z+1.3f,.25f,2.9f,0,0);}float LX=x-4,LZ=z-R[PORT]*.42f,H=hraw(LX,LZ);put(1,1,LX,H-1,LZ,2.6f,8,0,0);put(1,2,LX,H+15,LZ,3.3f,.6f,0,0);put(1,4,LX,H+16,LZ,1.7f,1.6f,0,0);put(3,2,LX,H+19,LZ,2.9f,3,0,0);}
 /* 荷叶岛：一圈高墙、塔楼、药田里的荷叶 */x=CX[LOTUS];z=CZ[LOTUS];{float H=3.2f;put(2,5,x,H-3,z,R[LOTUS]*.66f,5.2f,.84f,0);for(int i=0;i<7;i++){float a=i*.8976f+.35f,X=x+cosf(a)*R[LOTUS]*.66f/.84f,Z=z+sinf(a)*R[LOTUS]*.66f;put(1,5,X,H-3,Z,3.1f,7.2f,0,0);put(3,2,X,H+11.4f,Z,3.9f,4.6f,0,0);}for(int i=0;i<30;i++){float a=h2(i,11)*6.28f,d=sqrtf(h2(i,12))*R[LOTUS]*.5f,X=x+cosf(a)*d,Z=z+sinf(a)*d;H=hraw(X,Z);float s=1.6f+2*h2(i,13);put(1,6,X,H-.5f,Z,.3f,.5f+s*.35f,0,0);put(4,6,X,H+s*.7f,Z,s,.16f,0,0);}put(4,12,x+4,hraw(x+4,z)+5,z,3.6f,1.2f,0,0);put(1,6,x+4,hraw(x+4,z)-1,z,.7f,3,0,0);}
 /* 沉钟岛：半没在水里的神殿、一口钟 */{int n0=no;x=CX[BELL];z=CZ[BELL];put(0,7,x,-4.6f,z,23,.8f,15,0);put(0,7,x,-3.2f,z,20.5f,.7f,12.6f,0);for(int s=-1;s<=1;s+=2)for(int i=0;i<7;i++){float X=x-18+i*6,br=h2(i,s+20);float hh=br<.3f?2+br*9:7.2f;put(1,7,X,-2,z+s*10.5f,1.25f,hh,0,0);if(hh>7)put(0,7,X,12.4f,z+s*10.5f,1.7f,.5f,1.7f,0);}for(int i=1;i<3;i++){put(1,7,x-18,-2,z-10.5f+i*7,1.25f,7.2f,0,0);}
 put(0,7,x-9,13.4f,z-10.5f,10.5f,.9f,1.8f,0);put(0,7,x-18,13.4f,z-2,1.8f,.9f,10,0);put(0,7,x+8,-1.6f,z+4,7,.8f,1.6f,.5f);put(1,7,x+15,-1.4f,z-2,1.2f,4,0,0);put(3,8,x+1,-.6f,z,5.4f,13,0,0);put(4,8,x+1,1.6f,z,5.2f,.5f,0,0);put(4,8,x+1,10.4f,z,2.6f,1.1f,0,0);put(1,8,x+1,12,z,.8f,1.2f,0,0);
 for(int i=n0;i<no;i++){ob[i].p.x=x+(ob[i].p.x-x)*1.45f;ob[i].p.z=z+(ob[i].p.z-z)*1.4f;ob[i].p.y=-3.4f+(ob[i].p.y+3.4f)*1.4f;ob[i].a*=1.45f;if(ob[i].t!=4)ob[i].b*=1.4f;ob[i].c*=1.4f;}}
 /* 奶茶岛：角斗场、黄土城 */x=CX[TEA];z=CZ[TEA];{float X=x+9,Z=z-2,H=fmaxf(hraw(X,Z),4);put(6,9,X,H-.5f,Z,20,12.5f,0,0);for(int i=0;i<64;i++){float a=h2(i,31)*6.28f,d=(.3f+.6f*h2(i,32))*R[TEA],PX=x+cosf(a)*d*1.15f,PZ=z+sinf(a)*d*.92f;H=hraw(PX,PZ);float ex=(PX-X)*.86f,ez=PZ-Z;if(H<2.6f||ex*ex+ez*ez<25*25)continue;float w=1.4f+h2(i,33)*1.5f;put(0,i%5?9:10,PX,H-1,PZ,w,1.4f+h2(i,34)*2.4f,w*.9f,h2(i,35)*.5f);}
  for(int i=0;i<4;i++){float PX=x-34+i*5,PZ=z+20-i*2;H=hraw(PX,PZ);if(H>2){put(1,9,PX,H-1,PZ,1.9f,5+i%2*2,0,0);put(4,10,PX,H+9+i%2*4,PZ,2.3f,.9f,0,0);}}}
 /* 贡道：断桥 */x=CX[ROAD];z=CZ[ROAD];for(int i=-7;i<=7;i++){float X=x+i*7,H=hraw(X,z+6);if(i==2||i==-4)continue;put(0,9,X,10+ (i==3?-1.5f:0),z+6,3.7f,.8f,2.4f,0);if(i%2==0)put(0,9,X,-10,z+6,1.3f,10.4f,1.9f,0);}
 /* 极光岛：冰晶、王座塔 */x=CX[ICE];z=CZ[ICE];for(int i=0;i<34;i++){float a=h2(i,41)*6.28f,d=(.45f+.55f*h2(i,42))*R[ICE],X=x+cosf(a)*d*1.2f,Z=z+sinf(a)*d*.95f,H=hraw(X,Z);if(H<.6f||H>20)continue;float s=1.1f+2.2f*h2(i,43);put(5,11,X,H-s*.6f,Z,s,s*(2+h2(i,44)*1.6f),0,h2(i,45)*3);}{float X=x+10,Z=z+21,H=hraw(X,Z);put(0,11,X,H-2,Z,6,3,5,.2f);put(0,11,X,H+3,Z-3.4f,4.4f,5.5f,1.2f,.2f);put(5,11,X-4,H+8,Z-3,1.7f,6,0,0);put(5,11,X+4,H+8,Z-3.6f,1.7f,6,0,0);put(5,11,X,H+10,Z-3.4f,2,7.5f,0,0);}
 x=CX[RIDGE];z=CZ[RIDGE];for(int i=0;i<18;i++){float a=h2(i,51)*6.28f,d=(.3f+.8f*h2(i,52))*R[RIDGE],X=x+cosf(a)*d*1.2f,Z=z+sinf(a)*d,H=hraw(X,Z);if(H<.5f)continue;put(5,11,X,H-1.4f,Z,1.4f,3+4*h2(i,53),0,h2(i,54)*3);}
 /* 雷云岛：黑岩尖塔围着一座悬空的方尖碑 */x=CX[STORM];z=CZ[STORM];{float H=hraw(x,z);put(0,13,x,H-3,z,11,3,9,.3f);put(0,13,x,H+2,z,8,1.4f,6.4f,.3f);put(5,13,x,H+10,z,7.6f,31,0,.6f);put(4,14,x,H+6.6f,z,2.3f,1,0,0);for(int i=0;i<15;i++){float a=i*.4189f,d=R[STORM]*(.48f+.3f*h2(i,61)),X=x+cosf(a)*d*1.2f,Z=z+sinf(a)*d*.95f,h=hraw(X,Z);if(h<1)continue;put(5,13,X,h-6,Z,2.6f+h2(i,62)*1.6f,9+13*h2(i,63),0,h2(i,64)*3);}for(int i=0;i<9;i++){float a=i*.698f;put(5,13,x+cosf(a)*13,H+16+7*sinf(i*2.3f),z+sinf(a)*10,1.1f,1.8f,0,i);}}
 GX_=MW/10+1;GZ_=60;for(int g=0;g<GX_*GZ_;g++)cell[g]=malloc(60*sizeof(int));for(int i=0;i<no;i++){float r=fmaxf(ob[i].a,ob[i].t==0?fmaxf(ob[i].a,ob[i].c):0)*1.45f+4;if(ob[i].t==6)r=30;int a=(ob[i].p.x-r)/10,b=(ob[i].p.x+r)/10,c=(ob[i].p.z-r)/10,d=(ob[i].p.z+r)/10;for(int j=c;j<=d;j++)for(int q=a;q<=b;q++)if(q>=0&&j>=0&&q<GX_&&j<GZ_&&cn[j*GX_+q]<60)cell[j*GX_+q][cn[j*GX_+q]++]=i;}}
/* 树：每格一棵，按岛的种类 */
static inline float tdens(int id,float x,float z,float h){if(h<2.4f)return 0;float n=ns(x*.08f,z*.08f+3);switch(id){case PORT:return n>.5f?.5f:.12f;case LOTUS:{float dx=(x-CX[id])*.84f,dz=z-CZ[id];return dx*dx+dz*dz>R[id]*R[id]*.55f?.85f:.05f;}case WOOD:return .97f;case ICE:return h<11&&n>.45f?.42f:0;case ROAD:return n>.62f?.25f:0;case TEA:return n>.72f?.2f:0;}return 0;}
static inline int idAt(float x,float z){int i=x*HS_,j=z*HS_;if(i<0||j<0||i>=HX||j>=HZ)return 0;return MT[j*HX+i];}
static float trees(V p,float hh,int*mm){float bd=4;if(hh<1||p.y>hh+16)return 1e9;const float S=5;int i=floorf(p.x/S),j=floorf(p.z/S);for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){int I=i+a,J=j+b;float X=(I+.2f+.6f*h2(I,J+99))*S,Z=(J+.2f+.6f*h2(I+77,J))*S,h=hraw(X,Z);int id=idAt(X,Z);if(h2(I+31,J+17)>tdens(id,X,Z,h))continue;float k=.75f+.6f*h2(I+5,J+8),dx=p.x-X,dz=p.z-Z,y=p.y-h;float d;
  if(id==ICE||id==PORT&&0){float r=sqrtf(dx*dx+dz*dz);d=fmaxf((r-(8*k-y)*.33f)*.94f,.8f-y);*mm=15;}else{float w=2.5f*k,yy=(y-3.1f*k)*.95f;d=sqrtf(dx*dx+yy*yy+dz*dz)-w-.45f*sinf(p.x*2.1f)*sinf(p.y*2.4f)*sinf(p.z*2.2f);d*=.8f;}
  if(d<bd){bd=d;*mm=id==ICE?15:id==WOOD?17:id==TEA?18:16;}}return bd;}
static float map(V p,int*m){float h=hraw(p.x,p.z),d=(p.y-h)*.42f;*m=0;int g=(int)(p.z/10)*GX_+(int)(p.x/10);if(p.x>0&&p.z>0&&g>=0&&g<GX_*GZ_)for(int k=0;k<cn[g];k++){float e=sd(ob+cell[g][k],p);if(e<d){d=e;*m=ob[cell[g][k]].m;}}if(d>.05f){int mm=16;float e=trees(p,h,&mm);if(e<d){d=e;*m=mm;}}return d;}
static V nor(V p,int m){const float e=m==0?.45f:.12f;int q;if(m==0){float a=hraw(p.x+e,p.z)-hraw(p.x-e,p.z),b=hraw(p.x,p.z+e)-hraw(p.x,p.z-e);return nrm(v3(-a,2*e,-b));}float d=map(p,&q);return nrm(v3(map(v3(p.x+e,p.y,p.z),&q)-d,map(v3(p.x,p.y+e,p.z),&q)-d,map(v3(p.x,p.y,p.z+e),&q)-d));}
static V SUN;
static float shadow(V p){float t=.8f,r=1;int m;for(int i=0;i<60&&t<130;i++){V q=add(p,mul(SUN,t));float d=map(q,&m);if(d<.02f)return 0;r=fminf(r,9*d/t);t+=cl(d,.35f,7);if(q.y>95)break;}return cl(r,0,1);}
static float ao(V p,V n){float s=0,k=1;int m;for(int i=1;i<6;i++){float h=i*i*.32f;s+=(h-map(add(p,mul(n,h)),&m))*k/h*.32f;k*=.72f;}return cl(1-s,.12f,1);}
static V albedo(int m,V p,V n){float a=fbm(p.x*.35f,p.z*.35f,4),b=fbm(p.x*1.3f,p.z*1.3f+p.y,3);int id=idAt(p.x,p.z);switch(m){
 case 0:{V c;float s=n.y;V sand=v3(.78f,.66f,.44f),grass=mixv(v3(.20f,.36f,.13f),v3(.42f,.47f,.17f),a*1.4f),rock=mixv(v3(.30f,.26f,.23f),v3(.46f,.40f,.34f),b);
  switch(id){case ICE:case RIDGE:{V snow=v3(.93f,.96f,1),ice=v3(.40f,.62f,.80f);c=mixv(mixv(v3(.24f,.32f,.42f),ice,b),snow,ss(.62f,.80f,s+.12f*(a-.5f)));if(p.y<3)c=mixv(v3(.62f,.82f,.92f),c,ss(.8f,3,p.y));return c;}
   case STORM:c=mixv(v3(.07f,.075f,.10f),v3(.20f,.20f,.25f),b);return mixv(c,v3(.26f,.26f,.33f),ss(.8f,.95f,s)*a);case TEA:c=mixv(v3(.72f,.52f,.28f),v3(.86f,.68f,.40f),a);c=mixv(v3(.50f,.32f,.18f),c,ss(.55f,.8f,s));return mixv(v3(.86f,.74f,.50f),c,ss(1.5f,4,p.y));
   case BELL:c=mixv(v3(.20f,.42f,.40f),v3(.55f,.62f,.48f),a);if(p.y>1)c=mixv(rock,v3(.25f,.38f,.22f),ss(.7f,.9f,s));return c;case ROAD:c=mixv(rock,v3(.44f,.42f,.24f),ss(.7f,.9f,s));return mixv(v3(.70f,.58f,.38f),c,ss(1.5f,4,p.y));case LOTUS:{float dx=(p.x-CX[id])*.84f,dz=p.z-CZ[id];c=grass;if(dx*dx+dz*dz<R[id]*R[id]*.42f){c=mixv(v3(.16f,.26f,.14f),v3(.26f,.36f,.16f),a);c=mixv(v3(.10f,.20f,.20f),c,ss(.40f,.52f,fbm(p.x*.12f,p.z*.12f,3)));}}break;case WOOD:c=mul(grass,.8f);break;default:c=grass;}
  c=mixv(rock,c,ss(.62f,.82f,s));return mixv(sand,c,ss(2.0f,4.2f,p.y+a));}
 case 1:return mul(v3(.93f,.88f,.78f),.8f+.3f*b);case 2:return mul(v3(.66f,.25f,.16f),.75f+.5f*b);case 3:return mul(v3(.40f,.27f,.16f),.7f+.6f*b);case 4:return v3(6,4,1.6f);case 5:{float r=fabsf(sinf(p.y*1.9f));float br=sinf(atan2f(p.z-CZ[1],p.x-CX[1])*90+floorf(p.y*.6f)*1.5f);return mul(mixv(v3(.42f,.38f,.32f),v3(.62f,.56f,.46f),b),(r<.16f||br>.95f?.55f:1)*(.8f+.3f*a));}case 6:return mixv(v3(.16f,.42f,.16f),v3(.42f,.62f,.22f),b);
 case 7:return mul(mixv(v3(.44f,.56f,.52f),v3(.80f,.82f,.72f),b),p.y<2?.8f:1);case 8:return mul(v3(.62f,.45f,.20f),.6f+.7f*b);case 9:return mul(v3(.84f,.64f,.38f),.72f+.5f*b);case 10:return mul(v3(.60f,.36f,.24f),.8f+.4f*b);case 11:return mixv(v3(.42f,.70f,.92f),v3(.86f,.96f,1),b);case 12:return v3(1.5f,.75f,1.1f);case 13:return mul(v3(.17f,.17f,.23f),.6f+.9f*b);case 14:return v3(4,6,9);case 15:return mixv(v3(.12f,.24f,.22f),v3(.86f,.92f,.96f),ss(.35f,.75f,n.y+.3f*(b-.5f)));case 17:return mixv(v3(.05f,.16f,.09f),v3(.18f,.34f,.12f),b);case 18:return mixv(v3(.28f,.30f,.10f),v3(.46f,.44f,.18f),b);}
 return mixv(v3(.10f,.24f,.09f),v3(.32f,.42f,.14f),b);}
static V sky(V d,float w){float u=cl(d.y,0,1);V a=mixv(v3(1.0f,.72f,.46f),v3(.40f,.52f,.72f),w),b=mixv(v3(.32f,.50f,.68f),v3(.10f,.15f,.30f),w);return mixv(a,b,powf(u,.55f));}
static float wavh(float x,float z){float w=(fbm(x*.02f,z*.02f,3)-.5f)*9;return .34f*sinf(x*.16f+z*.44f+w)*.5f+.26f*ns(x*.22f-z*.1f,z*.5f+7)+.20f*ns(x*.6f+z*.2f,z*1.05f+3)+.12f*ns(x*1.4f,z*2.2f)+.05f*ns(x*3.1f,z*4.2f);}
static V shade(float sx,float sy){V d=v3(0,-SE,-CE),o=v3(sx,120*1,0);/* 正交：sy = z*SE - y*CE */float z0=sy/SE;o=add(v3(sx,0,z0),mul(d,-190));float t=190-100/SE*1.0f;if(t<0)t=0;int m=0;V p;int hit=0;float w=cl(sx/MW,0,1);w=ss(.25f,1,w);
 for(int i=0;i<230;i++){p=add(o,mul(d,t));if(p.y<=0&&hraw(p.x,p.z)<0&&0)break;float e=map(p,&m);if(p.y<-13)break;if(e<.025f){hit=1;break;}t+=fmaxf(e,.03f);if(t>420)break;}
 V sc=mixv(v3(2.25f,1.55f,.92f),v3(1.0f,1.08f,1.42f),w),am=mixv(v3(.42f,.50f,.62f),v3(.24f,.32f,.52f),w);
 float tw=190;V W=add(o,mul(d,tw));W.y=0;V col=v3(0,0,0);if(hit){V n=nor(p,m),a=albedo(m,p,n);if(m==4||m==14)return a;float df=fmaxf(dot(n,SUN),0),sh=df>0?shadow(add(p,mul(n,.25f))):0,oc=ao(p,n);float bk=fmaxf(-n.z*.0f+n.y,0);col=mulv(a,add(mul(sc,df*sh),add(mul(am,(.55f+.45f*n.y)*oc),mul(v3(.18f,.13f,.09f),fmaxf(-n.y+.4f,0)*oc))));if(m==11||m==0&&(idAt(p.x,p.z)==ICE)){V h=nrm(add(SUN,mul(d,-1)));col=add(col,mul(sc,powf(fmaxf(dot(n,h),0),40)*.5f*sh));col=add(col,mul(v3(.10f,.24f,.36f),powf(1-fmaxf(-dot(n,d),0),2)*.6f));}if(m==12)col=add(col,v3(.5f,.12f,.3f));if(m==13||m==0&&idAt(p.x,p.z)==STORM){V n1=v3(CX[STORM]-p.x,30-p.y,CZ[STORM]-p.z);float r2=dot(n1,n1);col=add(col,mul(mulv(a,v3(1.0f,1.9f,3.8f)),fmaxf(dot(n,nrm(n1)),0)*420/(r2+260)));}}
 if(!hit||p.y<0){/* 海面 */float dp=hit?-p.y*1.25f:18;float e=.35f,h0=wavh(W.x,W.z);float amp=1.15f;V n=nrm(v3(-(wavh(W.x+e,W.z)-h0)/e*amp,1,-(wavh(W.x,W.z+e)-h0)/e*amp));float dq=dp+h0*.8f;V deep=mixv(v3(.016f,.105f,.165f),v3(.014f,.036f,.105f),w),mid=mixv(v3(.030f,.30f,.34f),v3(.035f,.16f,.29f),w),sha=mixv(v3(.30f,.74f,.64f),v3(.28f,.56f,.68f),w);V wc=mixv(mid,deep,1-expf(-dq*.16f));wc=mixv(sha,wc,1-expf(-dq*.34f));float bed=expf(-dq*.42f);V sea=add(mul(wc,.95f),mul(col,bed*.75f));V v=mul(d,-1);float nv=fmaxf(dot(n,v),0),F=.02f+.98f*powf(1-nv,5);V r=add(mul(n,2*dot(n,v)),mul(v,-1));float sh=shadow(add(W,v3(0,.3f,0)));sea=mul(sea,.62f+.38f*sh);sea=add(mul(sea,1-F),mul(sky(r,w),F*1.0f+.035f));float sp=powf(fmaxf(dot(r,SUN),0),90);sea=add(sea,mul(sc,sp*.5f*sh));{float big=fbm(W.x*.012f+4,W.z*.02f,4);sea=mul(sea,.80f+.42f*big);float gl=.7f*ss(.62f,.80f,ns(W.x*2.4f,W.z*3.4f)*ns(W.x*.5f,W.z*1.1f)+h0*.35f)*ss(.40f,.66f,big);sea=add(sea,mul(sc,gl*.55f*sh));}
  float f=0;if(hit){float ph=-p.y;float nn=fbm(W.x*.5f,W.z*.5f,3);f=ss(1.5f,.25f,ph+(nn-.5f)*1.6f);float b1=fabsf(ph-3.1f+(nn-.5f)*2.6f);f=fmaxf(f,ss(.42f,.05f,b1)*.55f);float b2=fabsf(ph-5.8f+(nn-.5f)*3.4f);f=fmaxf(f,ss(.4f,.05f,b2)*.28f);}if(idAt(W.x,W.z)==BELL&&hit)f*=ss(-1.9f,-.7f,hraw(p.x,p.z));sea=mixv(sea,mul(add(sc,am),.62f),cl(f,0,1)*.85f);col=sea;}
 return col;}
int main(int c,char**v){float S=atof(v[1]);int AA=atoi(v[2]);SE=sinf(EL);CE=cosf(EL);SUN=nrm(v3(-.70f,.50f,-.10f));int W=MW*S,H=MH*S;for(int k=0;k<NI;k++){CX[k]=C[k][0];CZ[k]=C[k][1]/SE;R[k]=C[k][2];}
 HX=MW*HS_;HZ=(int)(MH/SE+140)*HS_;HF=malloc(4L*HX*HZ);MT=malloc(HX*HZ);
#pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<HZ;j++)for(int i=0;i<HX;i++){int id;HF[j*HX+i]=height((float)i/HS_,(float)j/HS_,&id);MT[j*HX+i]=id;}
 build();unsigned char*im=malloc(3L*W*H);
#pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){V s=v3(0,0,0);for(int a=0;a<AA;a++)for(int b=0;b<AA;b++){V q=shade((x+(a+.5f)/AA)/S,(y+(b+.5f)/AA)/S);q.x=fminf(q.x,4);q.y=fminf(q.y,4);q.z=fminf(q.z,4);s=add(s,q);}s=mul(s,1.f/(AA*AA));float*f=&s.x;for(int k=0;k<3;k++){float t=f[k]*1.02f;t=(t*(2.51f*t+.03f))/(t*(2.43f*t+.59f)+.14f);im[(y*(long)W+x)*3+k]=255*powf(cl(t,0,1),1/2.2f);}}
 FILE*o=fopen(v[3],"wb");fprintf(o,"P6\n%d %d\n255\n",W,H);fwrite(im,3,(long)W*H,o);fclose(o);return 0;}
