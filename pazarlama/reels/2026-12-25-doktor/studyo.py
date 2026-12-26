# Konuşmayı stüdyoya oturtur: tokluğu biraz alır, hafif sıkıştırır, kısa ve az oda yankısı ekler. studyo(x) -> stereo
import numpy as np,scipy.signal as sg
SR=48000
def pk(f,q,g):
  A=10**(g/40);w=2*np.pi*f/SR;a=np.sin(w)/(2*q);c=np.cos(w);b=np.array([1+a*A,-2*c,1-a*A]);d=np.array([1+a/A,-2*c,1-a/A]);return np.r_[b,d]/d[0]
def raf(f,g):
  A=10**(g/40);w=2*np.pi*f/SR;c=np.cos(w);a=np.sin(w)/2*np.sqrt(2);s=2*np.sqrt(A)*a
  b=np.array([A*((A+1)+(A-1)*c+s),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-s)]);d=np.array([(A+1)-(A-1)*c+s,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-s]);return np.r_[b,d]/d[0]
def sik(x,th=-20,r=2.):
  from scipy.ndimage import maximum_filter1d
  e=maximum_filter1d(np.abs(x),int(SR*.008));e=sg.sosfiltfilt(sg.butter(1,9,'low',fs=SR,output='sos'),e)
  d=20*np.log10(np.maximum(e,1e-6)/np.abs(x).max());return x*10**(-np.maximum(0,d-th)*(1-1/r)/20)
def studyo(x,yanki=.10,sure=.32,bas=-3.,orta=-2.5,parlak=1.5,tiz=0.,hp=110):
  x=x.astype(np.float64);x=sg.sosfilt(sg.butter(2,hp,'high',fs=SR,output='sos'),x)
  x=sg.sosfilt(np.array([pk(150,.8,bas),pk(300,.9,orta),pk(3200,.8,parlak),raf(6500,tiz)]),x);x=sik(x);x/=np.abs(x).max()+1e-9
  rng=np.random.default_rng(4);n=int(SR*(sure+.15));t=np.arange(n)/SR;ir=np.zeros((n,2))
  for c in(0,1):
    q=rng.standard_normal(n)*np.exp(-6.9*t/sure);q=sg.sosfilt(sg.butter(2,[350,4200],'band',fs=SR,output='sos'),q)
    q*=np.clip((t-.008)/.012,0,1);ir[:,c]=q/np.sqrt((q**2).sum())
  z=np.r_[x,np.zeros(n)];y=np.stack([sg.fftconvolve(z,ir[:,c])[:len(z)] for c in(0,1)],1);o=z[:,None]*(1-yanki*.2)+y*yanki
  return (o/np.abs(o).max()*.9).astype(np.float32)
