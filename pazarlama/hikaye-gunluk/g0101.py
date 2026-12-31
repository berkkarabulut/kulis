import sys;from ortak import *
from g29 import d,kutu,H,A
def dokular():
    Z=[]
    # 1: çalar saatin kadranı ve yapışkan not
    import math
    s='<svg width=700 height=700 viewBox="0 0 700 700"><circle cx=350 cy=350 r=350 fill="#fbf4e4"/>'
    for i in range(60):
        a=math.radians(i*6);r0=300 if i%5==0 else 316;s+=f'<line x1={350+r0*math.sin(a):.1f} y1={350-r0*math.cos(a):.1f} x2={350+332*math.sin(a):.1f} y2={350-332*math.cos(a):.1f} stroke="#2b2320" stroke-width={11 if i%5==0 else 4} />'
    for i in range(1,13):
        a=math.radians(i*30);s+=f'<text x={350+245*math.sin(a):.1f} y={350-245*math.cos(a)+27:.1f} text-anchor=middle style="font:700 78px OT" fill="#2b2320">{i}</text>'
    Z.append((s+'</svg>',700,700,f'{O}/kadran.png',True,2))
    Z.append((kutu(0,0,420,420,'background:linear-gradient(170deg,#ffe066,#ffd23f);color:#2b2320;text-align:center;padding-top:44px;transform-origin:0 0',d('font:700 58px/62px CV','2027 kararı:')+d('font:700 84px/88px CV;margin-top:12px','her gün<br>06.00’da')+d('font:700 58px/62px CV;margin-top:14px','kalkıyorum')),420,420,f'{O}/not.png',False,2))
    # 2: boş son kullanma etiketi, doldurulup paylaşılır
    cz=lambda w:f'<div style="border-bottom:5px dotted #b9a994;height:74px;width:{w}px;margin:0 auto"></div>'
    Z.append((kutu(0,0,780,1040,'background:#fbf6ea;text-align:center;color:#3a2f2a',
      d('background:#c43d05;color:#fff4df;font:700 74px/120px BC;letter-spacing:3px','2027 KARARIM')+cz(640)+cz(640)
      +d('font:700 54px/60px BC;letter-spacing:2px;margin-top:44px','SON KULLANMA TARİHİ')
      +'<div style="margin:18px auto 0;width:640px;height:230px;border:7px solid #1c1715;border-radius:16px;background:#fff;font:700 150px/220px PM;color:#d8cdbd;letter-spacing:-4px">__.__</div>'
      +d('font:700 50px/56px BC;margin-top:36px;color:#c43d05','Bozulma sebebi:')+cz(640)
      +kutu(200,945,380,62,'background:repeating-linear-gradient(90deg,#1c1715 0 5px,transparent 5px 11px,#1c1715 11px 20px,transparent 20px 24px,#1c1715 24px 27px,transparent 27px 37px)')),780,1040,f'{O}/bos.png',False,2))
    # 3: kazı kazan
    R=[('A – D','“Yoldayım” diyecek.<br>Evde olacak.'),('E – H','Bir kursa yazılacak.<br>İki kere gidecek.'),('I – L','Saçını kendi kesecek. Mart gibi.'),('M – P','Eskisini rüyasında görüp bütün gün düşünecek.'),('R – T','Gruptan çıkacak, aynı gün geri alınacak.'),('U – Z','Bir sırrı “sadece sana” diye 9 kişiye anlatacak.')]
    g=''
    for i,(a,b) in enumerate(R):
        g+=kutu(38+(i%2)*402,250+(i//2)*274,378,250,'background:#fff8e6;border:5px solid #c79a2a;border-radius:18px;padding:16px 18px;text-align:center',d('font:700 54px/58px BC;color:#8d1420;letter-spacing:3px',a)+d('font:600 41px/45px BC;color:#2b2320;margin-top:8px',b))
    Z.append((kutu(0,0,860,1110,'background:linear-gradient(160deg,#b81c2c,#7d0f2a);border-radius:30px;overflow:hidden',kutu(0,30,860,110,'text-align:center;font:900 92px/110px PF;color:#ffe2a0','Kazı, öğren: 2027')+kutu(0,150,860,70,'text-align:center;font:600 46px/60px BC;letter-spacing:2px;color:#ffd9c4','ADININ BAŞ HARFİNİ BUL')+g)  ,860,1110,f'{O}/kazi.png',True,2))
    # 4: kâğıt
    Z.append((kutu(0,0,360,250,'background:#f3ead6;color:#3b2a1c;text-align:center;font:700 62px/66px CV;display:flex;align-items:center;justify-content:center','<span>2027’nin<br>ilk sırrı</span>'),360,250,f'{O}/sir.png',False,2))
    cek(Z)
U={'1':('01-1-uyanis',H('Yılın ilk günü.<br>Saat 13.20.',232)+imza(1470)+A(1545,'Sen kaçta kalktın? Dürüst yaz.')),
'2':('01-2-bos-etiket',H('Karar senin.<br>Tarihi de sen bas.',226,88)+imza(1575)+A(1645,'Ekran görüntüsü al, doldur, bizi etiketle.')),
'3':('01-3-kazi',H('2027’de başına gelecek.',228,88)+imza(1570)+A(1642,'Harfi tutan arkadaşını etiketle.')),
'4':('01-4-kavanoz',H('Bu yılın ilk sırrı<br>kimde duracak?',250)+imza(1400)+A(1474,'Kulis’e yaz, içinde durmasın.<br>Takma adınla yazarsın, gerçek adın görünmez.'))}
if __name__=='__main__':
    if sys.argv[1]=='d':dokular()
    else:[birlestir(*U[n]) for n in sys.argv[2:]]
