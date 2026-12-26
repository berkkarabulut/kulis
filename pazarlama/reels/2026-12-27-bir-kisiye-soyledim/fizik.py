# Zincir: telefon + 9 taş. Düzlemde katı cisim fiziği (x ileri, y yukarı).
import pymunk,numpy as np,sys,json
SURE=16;R=1.8;H0=.15;N=10
def kur(tk=.15,ara=.60,mu=.45,muz=1.2,el=.02,dt=1/16000,itme=.55,q=2.6):
    h=[H0]+[.27*R**k for k in range(N-1)]
    t=[.0095]+[tk*x for x in h[1:]]
    w=[.072]+[.58*x for x in h[1:]]
    sp=pymunk.Space();sp.gravity=(0,-9.81);sp.iterations=60;sp.collision_slop=2e-5;sp.collision_bias=(1-.2)**60
    z=pymunk.Segment(sp.static_body,(-50,-1),(300,-1),1.);z.friction=muz;z.elasticity=0;sp.add(z)
    x=0;B=[];X=[]
    for i in range(N):
        m=1000*h[i]*t[i]  # birim derinlik; gerçek kütle w ile ölçeklenir
        m=q**i
        b=pymunk.Body(m,pymunk.moment_for_box(m,(t[i],h[i])));b.position=(x+t[i]/2,h[i]/2)
        s=pymunk.Poly.create_box(b,(t[i],h[i]));s.friction=mu;s.elasticity=el;sp.add(b,s);B.append(b);X.append(x)
        x+=t[i]+ara*h[i]
    # telefona hafif itme (titreşim)
    om=itme*np.sqrt(9.81/H0)*.35;B[0].angular_velocity=-om;B[0].velocity=(om*h[0]/2,om*t[0]/2)
    rec=[];T=[];k=0;tt=0
    while tt<SURE:
        if k%16==0:
            rec.append([(b.position.x,b.position.y,-b.angle) for b in B]);T.append(tt)
        sp.step(dt);tt+=dt;k+=1
    return np.array(T),np.array(rec),h,t,w,X
if __name__=='__main__':
    T,S,h,t,w,X=kur()
    A=np.degrees(S[:,:,2])
    print('boylar',[round(x,2) for x in h]);print('son açı',A[-1].round(1))
    # vuruş anları: i+1'in ilk kıpırdadığı an
    hit=[float(T[np.argmax(A[:,i]>.05)]) if (A[:,i]>.05).any() else None for i in range(N)]
    print('kıpırdama',[None if q is None else round(q,3) for q in hit]);yat=[float(T[np.argmax(A[:,i]>A[-1,i]-1)]) for i in range(N)];print('yatma',np.round(yat,3))
    np.savez('fizik.npz',T=T,S=S,h=h,t=t,w=w,X=X,hit=[q or 0 for q in hit],yat=yat)
