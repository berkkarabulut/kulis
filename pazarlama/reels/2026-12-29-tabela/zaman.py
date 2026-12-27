# (başlama, satır, metin, renk)  renk: b beyaz, k kırmızı, s sarı, y yeşil, m mercan
G=17
def dur(a,b,c=''):return (a+' '+b)[:G].ljust(G)
def ad(x):return x[:G].ljust(G)
def orta(x):n=(G-len(x))//2;return (' '*n+x).ljust(G)
ON='02:00'
O=[]
def kalk(t,i,isim,saat,dr,rk):O.append((t,i*2,ad(isim),'b'));O.append((t+.12,i*2+1,dur(saat,dr),rk))
kalk(0.0,0,'GURUR','02:00','ZAMANINDA','y');O.append((1.75,1,dur('02:00','İPTAL'),'k'))
kalk(2.9,1,'MANTIK','02:04','10 DK GEÇ','s');O.append((4.1,3,dur('02:04','2 SAAT GEÇ'),'s'));O.append((5.1,3,dur('02:04','3 YIL GEÇ'),'k'))
kalk(6.4,2,'UYKU','02:09','KAÇIRDINIZ','k')
kalk(8.2,3,'ESKİSİNE YAZMAK','02:11','ZAMANINDA','y')
kalk(10.3,4,'KESİN SON KEZ','02:20','ZAMANINDA','y')
SA=11.9
for i,s in enumerate(('02:20','02:30','02:40','02:50','03:00')):kalk(SA+i*.16,i,'KESİN SON KEZ',s,'ZAMANINDA','y')
SEL=[13.6,14.45,15.15,15.75,16.25,16.7]
def ss_(d):return '%02d:%02d'%(d//60,d%60)
n=190
for t in SEL:
  for i in range(5):O.append((t+i*.03,i*2+1,dur(ss_(n),'ZAMANINDA'),'y'));n+=10
SIL=17.25
for r in range(10):O.append((SIL+r*.05,r,' '*G,'b'))
CAG=18.55;ONA=20.0;KUL=22.4;TAK=23.3
O.append((CAG,1,orta('SON ÇAĞRI'),'s'));O.append((ONA,3,orta('ONA YAZMA.'),'b'));O.append((KUL,3,orta("KULİS'E YAZ."),'m'));O.append((TAK,5,orta('TAKMA ADINLA.'),'b'));O.append((TAK+.55,6,orta('GERÇEK ADIN'),'b'));O.append((TAK+.65,7,orta('GÖRÜNMEZ.'),'b'))
J=25.2;BIT=J+8.45
SAAT=[(0,'01:59'),(.5,'02:00'),(2.9,'02:04'),(6.4,'02:09'),(8.2,'02:11'),(10.3,'02:20'),(SA,'02:30'),(SEL[0],'03:10'),(SEL[1],'03:50'),(SEL[2],'04:30'),(SEL[3],'05:10'),(SEL[4],'05:50'),(SEL[5],'06:30'),(CAG,'06:59')]
