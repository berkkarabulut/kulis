import sys;from ortak import *
from g29 import d,kutu,H,A
def dokular():
    Z=[]
    # 31-1 takvim yaprağı
    t=kutu(0,0,780,1060,'background:#f7f1e2;color:#1d1712;text-align:center;font-family:OT',
      d('position:absolute;left:0;right:0;top:0;height:150px;background:#b9251b')+d('position:absolute;left:0;right:0;top:44px;font:700 74px/100px BC;letter-spacing:14px;color:#fff4e0','ARALIK 2026')
      +d('position:absolute;left:0;right:0;top:140px;font:700 430px/440px OT;color:#b9251b;letter-spacing:-14px','31')
      +d('position:absolute;left:0;right:0;top:566px;font:700 66px/70px BC;letter-spacing:12px','PERŞEMBE')
      +kutu(56,660,668,370,'border-top:4px solid #1d1712;padding-top:24px;text-align:left;font:400 41px/50px OT',
        '<b style="color:#b9251b">Günün öğüdü:</b> “Bu yıl farklı olacak” deme. 1 Ocak yaprağında da yazıyordu.<div style="height:20px"></div><b style="color:#b9251b">Günün yemeği:</b> Masada ne varsa. Yarın da aynısı yenecek.'))
    Z.append((t,780,1060,f'{O}/takvim.png',False,2))
    # 31-2 tabela
    I={
     'EKRAN<br>GÖRÜNTÜLERİ':'<rect x=66 y=34 width=68 height=128 rx=12 fill="#14284b"/><rect x=74 y=48 width=52 height=94 fill="#f4f6fa"/><path d="M84 72V60H96M116 118V130H104" stroke="#14284b" stroke-width=7 fill=none />',
     'ESKİNİN<br>KAZAĞI':'<path d="M76 46L40 68 28 126 50 132 58 96V158H142V96L150 132 172 126 160 68 124 46C114 60 86 60 76 46Z" fill="#14284b"/><path d="M58 142H142" stroke="#f4f6fa" stroke-width=6 />',
     '06:50<br>ALARMI':'<circle cx=100 cy=106 r=50 fill="#14284b"/><path d="M100 76V106L122 118" stroke="#f4f6fa" stroke-width=10 fill=none stroke-linecap=round /><path d="M46 72L68 48M154 72L132 48M66 150L54 166M134 150L146 166" stroke="#14284b" stroke-width=14 stroke-linecap=round />',
     'YARIM KALAN<br>DİZİ':'<rect x=34 y=60 width=132 height=88 rx=10 fill="#14284b"/><path d="M76 42L100 60L124 42" stroke="#14284b" stroke-width=9 fill=none /><path d="M86 82V126L122 104Z" fill="#f4f6fa"/>',
     '“BİRAZDAN<br>YAZARIM”':'<path d="M34 50H166V130H92L62 160V130H34Z" fill="#14284b"/><circle cx=72 cy=90 r=9 fill="#f4f6fa"/><circle cx=100 cy=90 r=9 fill="#f4f6fa"/><circle cx=128 cy=90 r=9 fill="#f4f6fa"/>',
     '“PAZARTESİ<br>BAŞLARIM”':'<rect x=40 y=50 width=120 height=108 rx=10 fill="#14284b"/><rect x=50 y=82 width=100 height=66 fill="#f4f6fa"/><path d="M68 40V62M132 40V62" stroke="#14284b" stroke-width=12 stroke-linecap=round /><path d="M72 114L94 134L130 96" stroke="#14284b" stroke-width=11 fill=none />'}
    g=''
    for i,(a,s) in enumerate(I.items()):
        g+=kutu(30+(i%3)*290,236+(i//3)*420,290,410,'text-align:center',f'<svg width=236 height=236 viewBox="0 0 200 200">{s}<path d="M42 42L158 158" stroke="#fff" stroke-width=22 /><circle cx=100 cy=100 r=87 fill=none stroke="#d6231c" stroke-width=17 /><path d="M40 40L160 160" stroke="#d6231c" stroke-width=15 /></svg>'+d('font:700 49px/51px BC;color:#14284b;margin-top:12px',a))
    Z.append((kutu(0,0,930,1080,'background:#f4f6fa;border-radius:34px;overflow:hidden',d('height:200px;background:#14284b;color:#fff;text-align:center;font:700 70px/74px BC;letter-spacing:3px;padding-top:26px','2027’YE GEÇERKEN<br>BUNLARI YANINA ALMA')+g),930,1080,f'{O}/yasak.png',False,2))
    # 31-4 yaprak saat
    for ad,s in(('s23','23'),('s59','59')):
        Z.append((kutu(0,0,440,480,'background:linear-gradient(#26242b,#1b1a20 49.6%,#121116 50.4%,#201e25);color:#fbeee2;font:700 390px/470px BC;text-align:center;letter-spacing:4px',s),440,480,f'{O}/{ad}.png',False,2))
    cek(Z)
U={'1':('31-1-takvim',H('Son yaprak',232)+imza(1560)+A(1632,'2026’dan aklında ne kaldı? Tek cümleyle yaz.')),
'2':('31-2-yasak',H('Kapıda arama var.',228)+imza(1555)+A(1628,'Listeye ne eklerdin?')),
'4':('31-4-saat',H('00:00’da ilk kime<br>yazacaksın?',250,96)+imza(1400)+A(1474,'Onun adını buraya yazma, Kulis’e yaz.<br>Takma adınla yazarsın, gerçek adın görünmez.'))}
if __name__=='__main__':
    if sys.argv[1]=='d':dokular()
    else:[birlestir(*U[n]) for n in sys.argv[2:]]
