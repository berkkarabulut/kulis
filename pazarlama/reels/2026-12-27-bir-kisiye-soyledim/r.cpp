// Işın izleyici: 10 yuvarlak köşeli kutu + tuz gölü + bulutlu gök. 16 şeritli vektör.
#include <immintrin.h>
#include <cmath>
#include <cstdlib>
#include <cstring>
#include <algorithm>
#include <omp.h>
#define W 16
typedef float vf __attribute__((vector_size(64)));typedef int vi __attribute__((vector_size(64)));
#define S(x) ((vf){} + (float)(x))
static inline vf sel(vi m,vf a,vf b){return m?a:b;}
static inline vf mn(vf a,vf b){return _mm512_min_ps((__m512)a,(__m512)b);}static inline vf mx(vf a,vf b){return _mm512_max_ps((__m512)a,(__m512)b);}
static inline vf ab(vf a){return _mm512_abs_ps((__m512)a);}static inline vf sq(vf a){return _mm512_sqrt_ps((__m512)a);}
static inline vf fl(vf a){return _mm512_roundscale_ps((__m512)a,_MM_FROUND_TO_NEG_INF|_MM_FROUND_NO_EXC);}
static inline vi toi(vf a){return (vi)_mm512_cvttps_epi32((__m512)a);}static inline vf tof(vi a){return _mm512_cvtepi32_ps((__m512i)a);}
static inline vf cl(vf a,float l=0,float h=1){return mn(mx(a,S(l)),S(h));}
static inline bool any(vi m){return _mm512_test_epi32_mask((__m512i)m,(__m512i)m)!=0;}
static inline vf ss(vf a,vf b,vf x){x=cl((x-a)/(b-a));return x*x*(3.f-2.f*x);}
static inline vf vexp(vf x){x=cl(x,-60,60)*1.44269504f;vf i=fl(x),f=x-i;vf p=1.f+f*(.6931472f+f*(.2402265f+f*(.0555041f+f*(.0096181f+f*.0013333f))));return _mm512_scalef_ps((__m512)p,(__m512)i);}
static inline vf vsin(vf x){x=x*.15915494f;x=x-fl(x+.5f);vf y=x*(8.f-16.f*ab(x));return y*(.775f+.225f*ab(y));}
static inline vf vcos(vf x){return vsin(x+1.5707963f);}
static inline vf vacos(vf x){vf a=ab(x);a=mn(a,S(1));vf r=(-0.0187293f*a+0.0742610f)*a-0.2121144f;r=(r*a+1.5707288f)*sq(1.f-a);return sel(x<0.f,3.1415927f-r,r);}
static inline vf vatan2p(vf y,vf x){vf a=mn(ab(x),ab(y))/mx(mx(ab(x),ab(y)),S(1e-9));vf s=a*a;vf r=((-0.0464965f*s+0.1593142f)*s-0.3276228f)*s*a+a;r=sel(ab(y)>ab(x),1.5707963f-r,r);r=sel(x<0.f,3.1415927f-r,r);return sel(y<0.f,-r,r);}
struct v3{vf x,y,z;};
static inline v3 operator+(v3 a,v3 b){return{a.x+b.x,a.y+b.y,a.z+b.z};}static inline v3 operator-(v3 a,v3 b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
static inline v3 operator*(v3 a,vf b){return{a.x*b,a.y*b,a.z*b};}static inline v3 operator*(v3 a,v3 b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
static inline v3 operator*(v3 a,float b){return a*S(b);}
static inline vf dot(v3 a,v3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}static inline v3 cr(v3 a,v3 b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline v3 nz(v3 a){return a*(1.f/sq(dot(a,a)+1e-20f));}static inline v3 K(float x,float y,float z){return{S(x),S(y),S(z)};}
static inline v3 mix(v3 a,v3 b,vf t){return a+(b-a)*t;}static inline v3 sel(vi m,v3 a,v3 b){return{sel(m,a.x,b.x),sel(m,a.y,b.y),sel(m,a.z,b.z)};}

struct Obj{float cx,cy,cz,s,c,ht,hh,hw,rr,bev;float col[3],ink[3];float ta,tel,lod;int tex;};   // s,c: eğim
struct Sub{float p[3],r[3],u[3],f[3];float foc,lens,jx,jy,la;Obj o[10];};
struct Fr{int n;float sun[3],fog,L,time;int nr;float rp[12][8];};  // rp: x0,x1,z yarı en, yaş, ölçek, güç
struct Tex{int w,h;unsigned*d;};static Tex TX[16][6];
static int SW,SH;static float*SK[3];static float A0,A1,E1;
static int NW;static float*NT; // zemin gürültüsü: 4 kanal (yükseklik,dx,dz,benek)
static float SUNC[3]={4.3f,2.55f,1.55f};
extern "C" void tex(int i,int l,int w,int h,unsigned*d){TX[i][l]={w,h,d};}
extern "C" void sky(int w,int h,float a0,float a1,float e1,float*r,float*g,float*b){SW=w;SH=h;A0=a0;A1=a1;E1=e1;SK[0]=r;SK[1]=g;SK[2]=b;}
extern "C" void noise(int w,float*n){NW=w;NT=n;}
static inline vf ga(const float*p,vi i){return (vf)_mm512_i32gather_ps((__m512i)i,p,4);}
static inline v3 gok(v3 d){ // yön → gök rengi
  vf az=vatan2p(d.z,d.x);vf e=sq(d.x*d.x+d.z*d.z);vf el=vatan2p(ab(d.y),e);
  vf x=cl((az-A0)/(A1-A0))*(SW-1.01f),y=cl(sq(el/E1))*(SH-1.01f);vi xi=toi(x),yi=toi(y);vf fx=x-tof(xi),fy=y-tof(yi);vi k=yi*SW+xi;
  v3 o;vf*q[3]={&o.x,&o.y,&o.z};for(int c=0;c<3;c++){vf a=ga(SK[c],k),b=ga(SK[c],k+1),g=ga(SK[c],k+SW),h=ga(SK[c],k+SW+1);*q[c]=(a+(b-a)*fx)*(1.f-fy)+(g+(h-g)*fx)*fy;}
  return o;}
static inline void nois(vf x,vf z,vf&h,vf&dx,vf&dz,vf&b){x=(x-fl(x))*(float)NW;z=(z-fl(z))*(float)NW;vi xi=toi(x),zi=toi(z);vf fx=x-tof(xi),fz=z-tof(zi);vi m=(vi){}+(NW-1);vi x1=(xi+1)&m,z1=(zi+1)&m;xi&=m;zi&=m;
  vi a=(zi*NW+xi)*4,q=(zi*NW+x1)*4,g=(z1*NW+xi)*4,e=(z1*NW+x1)*4;vf*o[4]={&h,&dx,&dz,&b};for(int c=0;c<4;c++){vf A=ga(NT+c,a),B=ga(NT+c,q),G=ga(NT+c,g),H=ga(NT+c,e);*o[c]=(A+(B-A)*fx)*(1.f-fz)+(G+(H-G)*fx)*fz;}}
static inline void texs(const Tex&t,vf u,vf v,v3&c,vf&a){u=cl(u)*(t.w-1.01f);v=cl(v)*(t.h-1.01f);vi x=toi(u),y=toi(v);vf fx=u-tof(x),fy=v-tof(y);vi k=y*t.w+x;vf w[4]={(1.f-fx)*(1.f-fy),fx*(1.f-fy),(1.f-fx)*fy,fx*fy};int of[4]={0,1,t.w,t.w+1};
  c=K(0,0,0);a=S(0);for(int i=0;i<4;i++){vi p=(vi)_mm512_i32gather_epi32((__m512i)(k+of[i]),t.d,4);vf q=w[i]*(1.f/255);c.x+=tof(p&255)*q;c.y+=tof((p>>8)&255)*q;c.z+=tof((p>>16)&255)*q;a+=tof((p>>24)&255)*q;}}
// yerel: X kalınlık (ileri), Y boy, Z en
static inline v3 loc(const Obj&o,v3 p){vf x=p.x-o.cx,y=p.y-o.cy;return{x*o.c-y*o.s,x*o.s+y*o.c,p.z-o.cz};}
static inline v3 locd(const Obj&o,v3 d){return{d.x*o.c-d.y*o.s,d.x*o.s+d.y*o.c,d.z};}
static inline v3 dun(const Obj&o,v3 d){return{d.x*o.c+d.y*o.s,-d.x*o.s+d.y*o.c,d.z};}
static inline vi kes(const Obj&o,v3 p,v3 d,vf&t0,vf tmax,bool kose){ // ışın-taş
  v3 q=loc(o,p),e=locd(o,d);vf ix=1.f/sel(ab(e.x)<1e-7f,S(1e-7),e.x),iy=1.f/sel(ab(e.y)<1e-7f,S(1e-7),e.y),iz=1.f/sel(ab(e.z)<1e-7f,S(1e-7),e.z);
  vf ax=ab(ix)*o.ht,ay=ab(iy)*o.hh,az=ab(iz)*o.hw,bx=-q.x*ix,by=-q.y*iy,bz=-q.z*iz;
  vf a2=mx(by-ay,bz-az),b2=mn(by+ay,bz+az);vi ok=(a2<b2);
  if(kose&&any(ok&(mx(a2,bx-ax)<mn(b2,bx+ax)))){ // köşe daireleri
    vf ry=S(o.hh-o.rr),rz=S(o.hw-o.rr);
    for(int k=0;k<2;k++){vf t=k?b2:a2;vf y=q.y+e.y*t,z=q.z+e.z*t;vi c=(ab(y)>ry)&(ab(z)>rz);if(!any(c))continue;
      vf cy=sel(y>0.f,ry,-ry),cz=sel(z>0.f,rz,-rz);vf oy=q.y-cy,oz=q.z-cz;vf A=e.y*e.y+e.z*e.z+1e-20f,B=oy*e.y+oz*e.z,C=oy*oy+oz*oz-o.rr*o.rr,D=B*B-A*C;ok&=~(c&(D<0.f));vf r=sq(mx(D,S(0)));vf tn=k?(-B+r)/A:(-B-r)/A;if(k)b2=sel(c,tn,b2);else a2=sel(c,tn,a2);}}
  vf tn=mx(a2,bx-ax),tf=mn(b2,bx+ax);t0=tn;return ok&(tn<tf)&(tn>1e-5f)&(tn<tmax);}
static inline vf golge(const Obj*o,int n,v3 p,v3 d,int hic){vi g=(vi){};for(int i=0;i<n;i++){if(i==hic)continue;vf t;g|=kes(o[i],p,d,t,S(1e9),false);}return sel(g,S(0),S(1));}
static vf kutuAO(const Obj&o,v3 p,v3 n){v3 q=loc(o,p),m=locd(o,n);vf R[3]={S(o.ht),S(o.hh),S(o.hw)};vf f[3]={sel(q.x<0.f,-R[0],R[0]),sel(q.y<0.f,-R[1],R[1]),sel(q.z<0.f,-R[2],R[2])};
  vf s[3]={sel(R[0]>ab(q.x),S(1),S(-1)),sel(R[1]>ab(q.y),S(1),S(-1)),sel(R[2]>ab(q.z),S(1),S(-1))};vf I=S(1),N=S(-1);
  #define V(a,b,c) nz(v3{(a)*f[0]-q.x,(b)*f[1]-q.y,(c)*f[2]-q.z})
  v3 v[6]={V(I,I,N),V(I,s[0],s[0]),V(I,N,I),V(s[2],s[2],I),V(N,I,I),V(s[1],I,s[1])};
  vf r=S(0);for(int i=0;i<6;i++){v3 a=v[i],b=v[(i+1)%6];r+=dot(m,nz(cr(a,b)))*vacos(dot(a,b));}
  vf z=ab(r)*(1.f/6.2831853f);vi ic=(ab(q.x)<R[0])&(ab(q.y)<R[1])&(ab(q.z)<R[2]);return sel(ic,S(.6f),cl(z));}
static const float PI=3.14159f;
struct Ctx{const Obj*o;const Fr*f;v3 sun;float fogc[3];};
// taş gölgelendirme
static v3 tas(const Ctx&C,const Obj&o,int id,v3 P,v3 d,vf t,vf rnd,vf rn2,bool ucuz){
  v3 q=loc(o,P);vf dx=o.ht-ab(q.x);vf yy=ab(q.y)-(o.hh-o.rr),zz=ab(q.z)-(o.hw-o.rr);vf ky=mx(yy,S(0)),kz=mx(zz,S(0));vf l=sq(ky*ky+kz*kz)+1e-9f;vf kd=sel((yy>0.f)&(zz>0.f),o.rr-l,mn(o.hh-ab(q.y),o.hw-ab(q.z)));
  vi yan=kd<dx; // yan yüz
  vf sy=sel(q.y>0.f,S(1),S(-1)),sz=sel(q.z>0.f,S(1),S(-1));vi kos=(yy>0.f)&(zz>0.f);vi yk=(o.hh-ab(q.y))<(o.hw-ab(q.z));
  v3 dis={S(0),sel(kos,ky/l*sy,sel(yk,sy,S(0))),sel(kos,kz/l*sz,sel(yk,S(0),sz))};v3 on={sel(q.x>0.f,S(1),S(-1)),S(0),S(0)};
  vf b=S(o.bev);vf g1=cl(1.f-kd/b),g2=cl(1.f-dx/b);v3 n=sel(yan,nz(dis+on*(g2*g2*.9f)),nz(on+dis*(g1*g1*.9f)));v3 N=dun(o,n);
  v3 al=K(o.col[0],o.col[1],o.col[2]);vf em=S(0);v3 emc=K(0,0,0);vi yuz=(~yan)&(q.x<0.f);
  if(any(yuz)){v3 c;vf a;int lv=(int)o.lod;texs(TX[o.tex][lv],(q.z/o.hw)*.5f+.5f,.5f-(q.y/o.hh)*.5f,c,a);
    if(o.tel>0){emc=sel(yuz,c*c*1.25f,K(0,0,0));al=sel(yuz,K(.01,.01,.012),al);}
    else{vf ink=mx(1.f-c.x,(1.f-a)*o.ta);al=sel(yuz,mix(al,K(o.ink[0],o.ink[1],o.ink[2]),ink),al);}}
  if(!o.tel){vf h,a1,a2,be;float k=1.f/(o.hh*1.3f);nois(q.z*k+.37f*id,q.y*k+(q.x*k)*2.f,h,a1,a2,be);vf h2,be2;nois(q.z*k*5.f,q.y*k*3.f,h2,a1,a2,be2);al=al*(.93f+.09f*h+.05f*h2);}
  v3 sd=nz(C.sun+v3{(rnd-.5f)*.03f,(rn2-.5f)*.03f,(rn2-.5f)*-.02f});vf nl=cl(dot(N,C.sun));vf sh=nl>0.f?S(1):S(0);if(any(nl>0.f))sh=sh*golge(C.o,10,P+N*S(o.hh*1e-3f),sd,id);
  vf ao=S(1);if(!ucuz){for(int j=std::max(0,id-1);j<=std::min(9,id+1);j++)if(j!=id)ao*=1.f-kutuAO(C.o[j],P,N)*.92f;}
  vf up=.5f+.5f*N.y;v3 am=mix(K(.50,.27,.26),K(.33,.27,.46),up)*(ao*(.55f+.45f*ss(S(0),S(o.hh*.5f),P.y+.0f)));
  v3 c=al*(K(SUNC[0],SUNC[1],SUNC[2])*(nl*sh*.40f)+am);
  vf nv=cl(-dot(N,d));vf fr=1.f-nv;fr=fr*fr*fr*fr*fr;fr=.035f+.5f*fr;v3 r=d+N*(2.f*nv);v3 e=gok(r);c=c+e*(fr*ao);
  v3 hv=nz(C.sun-d);vf sp=cl(dot(N,hv));sp=sp*sp;sp=sp*sp;sp=sp*sp;sp=sp*sp;sp=sp*sp;sp=sp*sp;c=c+K(SUNC[0],SUNC[1],SUNC[2])*(sp*sh*.35f);
  return c+emc;}
static inline v3 sis(const Ctx&C,v3 c,v3 d,vf t){vf f=1.f-vexp(-t*C.f->fog);v3 h=K(.80,.44,.42);return mix(c,h,f);}
static inline vf enyakin(const Ctx&C,v3 p,v3 d,vi&id){vf T=S(1e9);id=(vi){}-1;for(int i=0;i<10;i++){vf t;vi h=kes(C.o[i],p,d,t,T,true);if(any(h)){T=sel(h,t,T);id=h?(vi){}+i:id;}}return T;}
static v3 zemin(const Ctx&C,v3 P,v3 d,vf t,vf rnd,vf rn2){const Fr&F=*C.f;
  // ölçekler: kamera büyüdükçe desen akar
  float ls=log2f(F.L/.15f)/2.f;float fl0=floorf(ls),fr=ls-fl0;float s0=.42f*powf(4,fl0);vf hx=S(0),hz=S(0),be=S(0),al=S(0);float wt[3]={1-fr,1,fr};float sc=s0;
  for(int k=0;k<3;k++,sc*=4){vf h,a,b,c;nois(P.x/sc+.13f*k,P.z/sc+.31f*k,h,a,b,c);vf fd=1.f/(1.f+t*t/(sc*sc*160.f));hx+=a*(wt[k]*fd);hz+=b*(wt[k]*fd);be+=c*(wt[k]*.5f);al+=h*wt[k]*.5f;}
  float amp=.010f;vf nx=hx*amp,nzv=hz*amp;vf kop=S(0);
  for(int k=0;k<F.nr;k++){const float*r=F.rp[k];float x0=r[0],x1=r[1],hw=r[2],ya=r[3],H=r[4],gu=r[5];vf ex=mx(mx(x0-P.x,P.x-x1),S(0)),ez=mx(ab(P.z)-hw,S(0));vf ds=sq(ex*ex+ez*ez)+1e-6f;float c=1.05f*sqrtf(9.81f*H*.12f);vf w=ds-c*ya;float lam=.11f*H;vf en=vexp(-(w*w)/(lam*lam*5.f))*(gu/(1+ya*1.1f/sqrtf(H)));vf s=vcos(w*(6.2832f/lam))*en;
    vf gx=sel(P.x<x0,-ex,ex)/ds,gz=sel(P.z<0.f,-ez,ez)/ds;nx+=gx*s*.16f;nzv+=gz*s*.16f;kop+=en*cl(.35f+.9f*be)*.8f;}
  // sırt taneleri: uzakta yansıma titremesi
  vf ro=.004f+.010f*cl(t/(F.L*14.f));nx+=(rnd-.5f)*ro;nzv+=(rn2-.5f)*ro;v3 N=nz(v3{nx,S(1),nzv});vf nv=cl(-dot(N,d),.001f,1);vf fr2=1.f-nv;fr2=.07f+.90f*fr2*fr2*fr2*sq(fr2);
  v3 r=d+N*(2.f*nv);r.y=mx(r.y,S(.004f));r=nz(r);v3 p2=P+K(0,F.L*1e-4f,0);vi id;vf T=enyakin(C,p2,r,id);v3 ref=gok(r);for(int i=0;i<10;i++){vi m=id==i;if(any(m)){v3 q=p2+r*T;ref=sel(m,sis(C,tas(C,C.o[i],i,q,r,T,rnd,rn2,true),r,T+t),ref);}}
  v3 sd=nz(C.sun+v3{(rnd-.5f)*.03f,(rn2-.5f)*.02f,(rn2-.5f)*-.03f});vf sh=golge(C.o,10,p2,sd,-1);
  vf ao=S(1);for(int j=0;j<10;j++){const Obj&o=C.o[j];vf a=P.x-o.cx,b=P.z-o.cz;vi m=(a*a+b*b)<(o.hh*o.hh*16.f);if(any(m))ao*=1.f-sel(m,kutuAO(o,P,K(0,1,0)),S(0))*.95f;}
  v3 tuz=K(.80,.66,.62)*(.80f+.22f*al+.16f*be);v3 dif=tuz*(K(SUNC[0],SUNC[1],SUNC[2])*(C.sun.y*sh*.36f)+K(.46,.36,.52)*ao);
  v3 c=mix(dif,ref,fr2);kop=cl(kop);c=mix(c,K(1.0,.78,.70)*(.35f+.65f*sh),kop*.75f);return c;}
extern "C" void ciz(const Fr*F,const Sub*sb,int w,int h,float*rgb,float*dep,int y0,int y1){
 #pragma omp parallel for schedule(dynamic,8)
 for(int y=y0;y<y1;y++)for(int x=0;x<w;x+=W){v3 ac=K(0,0,0);vf dz=S(0);vf px;for(int k=0;k<W;k++)px[k]=x+k;
  vi hs=(vi){}+(y*7919);for(int k=0;k<W;k++)hs[k]=(x+k)*12289+y*51749+1;hs=(hs^(hs>>7))*1664525;hs^=(vi)_mm512_srli_epi32((__m512i)hs,13);vf h1=tof(hs&65535)*(1.f/65536);vf h2=tof((vi)_mm512_srli_epi32((__m512i)(hs*22695477),16))*(1.f/65536);
  for(int s=0;s<F->n;s++){const Sub&q=sb[s];vf rn=h1+s*.61803399f;rn-=fl(rn);vf r2=h2+s*.75487766f;r2-=fl(r2);
   Ctx C{q.o,F,K(F->sun[0],F->sun[1],F->sun[2])};
   vf sx=(px+q.jx-w*.5f)/q.f[0+0*0]*0.f;(void)sx;vf ux=(px+q.jx-w*.5f)/(float)w,uy=S((h*.5f-y-q.jy)/(float)w);
   v3 f=K(q.f[0],q.f[1],q.f[2]),r=K(q.r[0],q.r[1],q.r[2]),u=K(q.u[0],q.u[1],q.u[2]);v3 d=f+r*(ux*(1.f/1.3954f))+u*(uy*(1.f/1.3954f));
   v3 p=K(q.p[0],q.p[1],q.p[2]);vf la=(q.la+h1)*6.2831853f;vf lr=sq(rn)*q.lens;v3 of=r*(vcos(la)*lr)+u*(vsin(la)*lr);v3 hedef=p+d*S(q.foc);p=p+of;d=nz(hedef-p);
   vi id;vf T=enyakin(C,p,d,id);vf tg=sel(d.y<-1e-5f,-p.y/d.y,S(1e9));vi gz=tg<T;id=gz?(vi){}+20:id;T=mn(T,tg);
   v3 c=gok(d);if(any(gz))c=sel(gz,sis(C,zemin(C,p+d*T,d,T,rn,r2),d,T),c);
   for(int i=0;i<10;i++){vi m=id==i;if(any(m))c=sel(m,sis(C,tas(C,q.o[i],i,p+d*T,d,T,rn,r2,false),d,T),c);}
   c={mn(c.x,S(5)),mn(c.y,S(5)),mn(c.z,S(5))};ac=ac+c;dz+=1.f/T;}
  float iv=1.f/F->n;for(int k=0;k<W&&x+k<w;k++){float*o=rgb+3*(y*w+x+k);o[0]=ac.x[k]*iv;o[1]=ac.y[k]*iv;o[2]=ac.z[k]*iv;dep[y*w+x+k]=1.f/(dz[k]*iv+1e-9f);}}}
// --- gök: hacimsel bulut, bir kere hesaplanır
static float hsh(int x,int y,int z){unsigned n=x*374761393u+y*668265263u+z*2147483647u*3+z*1274126177u;n=(n^(n>>13))*1274126177u;return ((n^(n>>16))&0xffffff)/16777216.f;}
static float vn(float x,float y,float z){int i=floorf(x),j=floorf(y),k=floorf(z);x-=i;y-=j;z-=k;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);auto L=[](float a,float b,float t){return a+(b-a)*t;};
 return L(L(L(hsh(i,j,k),hsh(i+1,j,k),x),L(hsh(i,j+1,k),hsh(i+1,j+1,k),x),y),L(L(hsh(i,j,k+1),hsh(i+1,j,k+1),x),L(hsh(i,j+1,k+1),hsh(i+1,j+1,k+1),x),y),z);}
static float yog(float x,float y,float z,int okt){float h=(y-1.5f)/2.3f;if(h<0||h>1)return 0;float cov=vn(x*.10f+7,3.1f,z*.10f+2)*.65f+vn(x*.27f,9.f,z*.27f)*.35f;float a=.5f,f=.8f,s=0,n=0;for(int i=0;i<okt;i++){s+=a*vn(x*f,y*f*1.25f+i*7,z*f);n+=a;a*=.52f;f*=2.17f;}s/=n;
 float pr=std::min(h*7.f,1.f)*(1-h*h*.75f);float d=s*pr-(1.02f-cov*1.02f);return std::max(0.f,std::min(1.f,d*4.5f));}
extern "C" void gokyap(int w,int h,float a0,float a1,float e1,const float*sun,float*R,float*G,float*B){
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){float az=a0+(a1-a0)*x/(w-1.f),t=y/(h-1.f),el=e1*t*t;float dx=cosf(el)*cosf(az),dy=sinf(el),dz=cosf(el)*sinf(az);
  float c[3];float st[6]={0,.05,.13,.27,.55,1.0};float kr[6][3]={{1.02,.60,.42},{1.00,.52,.42},{.86,.40,.43},{.52,.27,.43},{.22,.14,.33},{.10,.075,.22}};float q=el/1.3f;int i=0;while(i<4&&q>st[i+1])i++;float m=std::min(1.f,std::max(0.f,(q-st[i])/(st[i+1]-st[i])));m=m*m*(3-2*m);for(int k=0;k<3;k++)c[k]=kr[i][k]+(kr[i+1][k]-kr[i][k])*m;
  // ince yüksek bulut
  if(dy>.03){float s=9.f/dy,X=dx*s,Z=dz*s;float v=0,a=.5,f=.045f;for(int k=0;k<6;k++){v+=a*vn(X*f*1.f+vn(Z*.02f,1,2)*3,k*3.f,Z*f*2.6f);a*=.55;f*=2.1;}float o=std::max(0.f,std::min(1.f,(v-.50f)*3.2f))*std::min(1.f,(dy-.03f)*7)*.55f;float w3[3]={1.05,.56,.50};for(int k=0;k<3;k++)c[k]+=(w3[k]-c[k])*o;}
  float T=1,L[3]={0,0,0};if(dy>.012){float s0=1.5f/dy,s1=std::min(3.8f/dy,95.f);if(s0<90){int n=110;float ds=(s1-s0)/n,s=s0+ds*hsh(x,y,5);for(int k=0;k<n&&T>.02f;k++,s+=ds){float X=dx*s,Y=dy*s,Z=dz*s;float d=yog(X+31,Y,Z+12,5);if(d>.002f){float od=0;for(int j=1;j<=5;j++){float l=.13f*j*j*.5f;od+=yog(X+31+sun[0]*l,Y+sun[1]*l,Z+12+sun[2]*l,3)*.13f*j;}
    float li=expf(-od*3.6f)*.85f+expf(-od*.9f)*.30f;float hh=(Y-1.5f)/2.3f;float a=1-expf(-d*ds*4.2f);float fa=1-expf(-s*.022f);float cc[3]={li*1.45f+.36f+.12f*hh,li*.82f+.23f+.12f*hh,li*.56f+.34f+.12f*hh};for(int q2=0;q2<3;q2++)L[q2]+=T*a*(cc[q2]*(1-fa)+c[q2]*fa);T*=1-a;}}}}
  float*o[3]={R,G,B};for(int k=0;k<3;k++)o[k][y*w+x]=(c[k]*T+L[k]);}}
// --- su serpintisi: yumuşak benekler
extern "C" void serp(float*rgb,const float*dep,int w,int h,int n,const float*s,const float*tx,int tw){ // s: x,y,r,z,alfa,r,g,b,tv
 int bn=8;
 #pragma omp parallel for schedule(static)
 for(int b=0;b<bn;b++){int Y0=h*b/bn,Y1=h*(b+1)/bn;for(int i=0;i<n;i++){const float*q=s+i*9;float r=q[2];int x0=std::max(0,(int)(q[0]-r)),x1=std::min(w-1,(int)(q[0]+r)),y0=std::max(Y0,(int)(q[1]-r)),y1=std::min(Y1-1,(int)(q[1]+r));const float*T=tx+((int)q[8]&7)*tw*tw;float k=(tw-1.01f)/(2*r);
  for(int y=y0;y<=y1;y++){float v=(y-q[1]+r)*k;int vi=v;if(vi<0||vi>=tw-1)continue;for(int x=x0;x<=x1;x++){float u=(x-q[0]+r)*k;int ui=u;if(ui<0||ui>=tw-1)continue;float a=T[vi*tw+ui];if(a<=0)continue;float z=(dep[y*w+x]-q[3])/(q[3]*.05f)+.5f;a*=q[4]*(z<0?0:z>1?1:z);float*o=rgb+3*(y*w+x);o[0]+=(q[5]-o[0])*a;o[1]+=(q[6]-o[1])*a;o[2]+=(q[7]-o[2])*a;}}}}}
