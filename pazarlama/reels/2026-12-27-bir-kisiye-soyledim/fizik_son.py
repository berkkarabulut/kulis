import fizik,numpy as np
fizik.SURE=14
T,S,h,t,w,X=fizik.kur(q=1.0,tk=.14,ara=.6,mu=.3,el=0,itme=.55,dt=1/16000)
A=np.degrees(S[:,:,2]);hit=[float(T[np.argmax(A[:,i]>.05)]) for i in range(10)];yat=[float(T[np.argmax(A[:,i]>A[-1,i]-1.5)]) for i in range(10)]
print(np.round(hit,3),np.round(yat,3),A[-1].round(1),np.round(X,2))
np.savez('fizik.npz',T=T,S=S,h=h,t=t,w=w,X=X,hit=hit,yat=yat)
