import math
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(min(1,max(0,(x-a)/(b-a))))
SZ=[(.9,2.5,'d','d1',4),(3.3,5.2,'b','b1',7),(5.8,7.8,'b','b2',7),(8.5,10.6,'b','b3',7),(11.2,12.7,'b','b4',4),(16.3,18.2,'b','b5',7),(18.6,20.5,'b','b6',7),(25.6,27.8,'b','b7',9)]
# dağcının bulunduğu çubuk: (an, çubuk). ara: zıplayarak
YOL=[(3.0,4),(5.4,11),(8.0,19),(11.0,28),(12.6,33),(16.4,33),(18.4,38),(20.7,40),(24.8,55)]
BEK=(12.9,16.3);DUS=(28.3,29.7);J=30.4;JNG=31.7;BIT=40.1;SON=55
def cubuk(t):
  if t<=YOL[0][0]:return YOL[0][1]
  for (a,u),(b,v) in zip(YOL,YOL[1:]):
    if t<=b:return u+(v-u)*(t-a)/(b-a)
  return YOL[-1][1]
