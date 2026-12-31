import math
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(min(1,max(0,(x-a)/(b-a))))
# (başla, bit, kim, anahtar)   y: Yeni, u: Usta, k: kapıdaki
SZ=[(.5,2.5,'y','y1'),(3.1,5.2,'u','u1'),(8.4,9.9,'y','y2'),(10.15,12.2,'y','y3'),(13.7,15.5,'y','y4'),(17.0,18.8,'y','y5'),(20.4,22.2,'y','y6'),(23.2,24.9,'u','u2'),(25.5,27.1,'u','u3'),(29.0,30.3,'y','y7'),(31.0,33.0,'k','k1')]
HECE=dict(y1=4,u1=7,y2=4,y3=7,y4=7,y5=4,y6=5,u2=6,u3=5,y7=2,k1=7)
KAL=(5.7,6.25);IN=(7.45,7.85)              # Yeni'nin kalkışı ve inişi
G=[(0,'g1'),(12.9,'g2'),(16.2,'g3'),(19.6,'g4')];KP=(28.2,33.3)  # günler, kapının açılıp kapanması
J=34.7;JNG=36.2;BIT=44.6
