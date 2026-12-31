"""Son kullanma tarihi: ambalaj ön/arka yüzleri, raf etiketleri, kapanış yazıları"""
import sys,os;sys.path.insert(0,'../../hikaye-gunluk')
import ortak;from ortak import *
O='/home/claude/is/stt';ortak.O=O
def k(x,y,w,h,s,t=''):return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;{s}">{t}</div>'
W,Hh=500,680
def skt(tar,saat,uy,renk,ad,zem='#fbf6ea'):
    # arka yüz: küçük ad, basılmış tarih, saklama uyarısı
    s=f'<div style="font:700 44px/50px BC;letter-spacing:1px;color:{renk};padding-top:34px">{ad}</div>'
    s+=k(34,104,432,4,f'background:{renk}')
    s+=k(20,128,460,40,'font:700 36px/40px BC;letter-spacing:1px;color:#3a2f2a','SON KULLANMA TARİHİ')
    s+=k(28,180,444,238,f'background:#fff;border:5px solid #1c1715;border-radius:12px;display:flex;flex-direction:column;justify-content:center;color:#1c1715',f'<div style="font:700 {112 if saat else 128}px/112px PM;letter-spacing:-6px">{tar}</div>'+(f'<div style="font:700 78px/84px PM;letter-spacing:-3px">{saat}</div>' if saat else ''))
    s+=k(24,440,452,140,f'display:flex;align-items:center;justify-content:center;font:700 47px/52px BC;color:{renk}',f'<span>{uy}</span>')
    b=''.join(f'<i style="position:absolute;left:{x}px;top:0;width:{w}px;height:58px;background:#1c1715"></i>' for x,w in zip(range(0,300,10),(3,6,2,4,7,3,2,5,3,6,2,2,7,4,3,5,2,6,3,2,4,7,2,5,3,3,6,2,4,3)))
    s+=k(100,600,300,58,'',b)
    return k(0,0,W,Hh,f'background:{zem};text-align:center;overflow:hidden',s)
I={
'spor':'<g fill="#fff4df"><rect x=60 y=92 width=180 height=16 rx=8 /><rect x=48 y=46 width=30 height=108 rx=10 /><rect x=222 y=46 width=30 height=108 rx=10 /><rect x=20 y=64 width=24 height=72 rx=9 /><rect x=256 y=64 width=24 height=72 rx=9 /></g>',
'para':'<g fill="#0c3b2b"><ellipse cx=150 cy=108 rx=92 ry=64 /><circle cx=232 cy=92 r=30 /><rect x=92 y=150 width=26 height=36 rx=8 /><rect x=178 y=150 width=26 height=36 rx=8 /><path d="M210 50L236 40 236 76Z"/></g><rect x=128 y=52 width=48 height=9 rx=4 fill="#ffd45a"/><circle cx=152 cy=24 r=20 fill="#fff1c0" stroke="#0c3b2b" stroke-width=5 /><ellipse cx=258 cy=98 rx=7 ry=11 fill="#ffd45a"/>',
'saat':'<circle cx=150 cy=108 r=76 fill="#fff"/><circle cx=150 cy=108 r=76 fill=none stroke="#174a94" stroke-width=14 /><path d="M150 108V160M150 108V58" stroke="#174a94" stroke-width=13 stroke-linecap=round /><path d="M78 44L106 20M222 44L194 20" stroke="#174a94" stroke-width=22 stroke-linecap=round />',
'seker':'<g fill="#fff" stroke="#a3165a" stroke-width=7 stroke-linejoin=round><path d="M96 84L150 56 204 84 150 112Z"/><path d="M96 84V150L150 180V112Z"/><path d="M204 84V150L150 180V112Z"/></g><path d="M52 34L248 196" stroke="#a3165a" stroke-width=17 stroke-linecap=round />'}
def on(z1,z2,yr,marka,ad,alt,ic,rz,ry):
    s=k(0,0,W,Hh,f'background:linear-gradient({z1},{z2})')
    s+=k(0,28,W,60,f'font:italic 700 44px/60px PF;color:{yr}',marka)
    s+=f'<svg width=330 height=230 viewBox="0 0 300 209" style="position:absolute;left:85px;top:104px">{ic}</svg>'
    s+=k(-20,350,540,200,f'background:{rz};transform:rotate(-3deg);display:flex;align-items:center;justify-content:center;font:700 82px/80px BC;color:{ry}',f'<span>{ad}</span>')
    s+=k(0,590,W,50,f'font:600 38px/44px BC;letter-spacing:1px;color:{yr}',alt)
    return k(0,0,W,Hh,'text-align:center;overflow:hidden',s)
def dokular():
    Z=[];f=lambda n,h,w=W,hh=Hh:Z.append((h,w,hh,f'{O}/{n}.png',False,1.6))
    f('on0',on('#ff8a2b','#e2500c','#fff4df','Hareketli','SPORA<br>BAŞLIYORUM','12 aylık aile boyu',I['spor'],'#fff4df','#c43d05'))
    f('ar0',skt('16.01','','Kartı cüzdanda<br>saklayınız.','#c43d05','SPORA BAŞLIYORUM'))
    f('on1',on('#ffd45a','#f3a90f','#0c3b2b','Kumbara','PARA<br>BİRİKTİRİYORUM','%100 niyet',I['para'],'#0c3b2b','#ffdf85'))
    f('ar1',skt('05.01','','İndirim görünce<br>bozulur.','#0c5a3f','PARA BİRİKTİRİYORUM'))
    f('on2',on('#f4f9ff','#b9d7f7','#174a94','Şafak','ERKEN<br>KALKIYORUM','Tam yağlı, yarım uykulu',I['saat'],'#174a94','#fff'))
    f('ar2',skt('02.01','06.05','Alarm çalınca<br>ekşir.','#174a94','ERKEN KALKIYORUM'))
    f('on3',on('#ffd3e2','#f58fb4','#a3165a','İradem','ŞEKERİ<br>BIRAKTIM','İçinde tatlı krizi olabilir',I['seker'],'#a3165a','#fff'))
    f('ar3',skt('01.01','16.00','Misafirlikte<br>açılır.','#a3165a','ŞEKERİ BIRAKTIM'))
    # konserve: çepeçevre etiket (çevre = 3.1416 x 460 px), ön ortada, arka kenarlarda
    C,ch=1446,560
    oy=k(0,0,480,ch,'text-align:center',k(0,34,480,60,'font:italic 700 46px/60px PF;color:#ffe3c2','Kararlı')+f'<svg width=210 height=170 viewBox="0 0 200 160" style="position:absolute;left:135px;top:104px"><path d="M20 14H180V112H92L52 150V112H20Z" fill="#ffe3c2"/><path d="M44 0L160 134" stroke="#8d1420" stroke-width=17 /></svg>'+k(0,300,480,190,'background:#ffe3c2;display:flex;align-items:center;justify-content:center;font:700 82px/80px BC;color:#8d1420','<span>ONA<br>YAZMAYACAĞIM</span>')+k(0,506,480,44,'font:600 36px/40px BC;color:#ffe3c2','Bu sefer gerçekten'))
    ay=k(0,0,480,ch,'text-align:center;background:#fbf6ea',k(0,16,480,50,'font:700 44px/50px BC;color:#8d1420','ONA YAZMAYACAĞIM')+k(0,70,480,42,'font:700 36px/42px BC;color:#3a2f2a','SON KULLANMA TARİHİ')+k(34,122,412,230,'background:#fff;border:5px solid #1c1715;border-radius:12px;color:#1c1715;display:flex;flex-direction:column;justify-content:center','<div style="font:700 108px/108px PM;letter-spacing:-6px">01.01</div><div style="font:700 88px/90px PM;letter-spacing:-3px">00.07</div>')+k(20,372,440,160,'display:flex;align-items:center;justify-content:center;font:700 52px/56px BC;color:#8d1420','<span>Rafa çıkmadan<br>bozulmuş.</span>'))
    f('can',k(0,0,C,ch,'background:linear-gradient(#b51d2b,#8d1420)',k(C//2-240,0,480,ch,'',oy)+k(-240,0,480,ch,'',ay)+k(C-240,0,480,ch,'',ay)),C,ch)
    # kavanoz etiketi
    kv=lambda a:k(0,0,400,330,'background:#efe0bd;border:0;color:#3b2a1c;text-align:center',k(12,12,376,306,'border:4px double #7d5a34')+a)
    f('kon',kv(k(0,34,400,40,'font:italic 700 34px/40px PF','Ev yapımı')+k(0,84,400,214,'display:flex;align-items:center;justify-content:center;font:700 66px/68px CV','<span>kimseye<br>söylemediğin<br>şey</span>')),400,330)
    f('kar',kv(k(0,38,400,40,'font:700 32px/40px BC;letter-spacing:1px','SON KULLANMA TARİHİ')+k(0,84,400,130,'font:700 150px/130px CV;color:#a32a17','yok')+k(0,226,400,60,'font:700 48px/56px CV','kendi kendine geçmez')),400,330)
    # raf rayındaki etiketler
    for i,(a,b) in enumerate((('SPOR','geçen yıldan kalma'),('PARA','stoklarla sınırlı'),('ERKEN KALKMAK','iadesi yoktur'),('ŞEKER','yanında çay ister'),('ONA YAZMAMAK','2019’dan beri satılıyor'),('RAF ARKASI','tozunu alan olmadı'))):
        f(f'et{i}',k(0,0,420,120,'background:#fff;border-left:16px solid #ffcf2e;color:#1c1715;padding:10px 18px',f'<div style="font:700 48px/52px BC">{a}</div><div style="font:500 36px/42px BC;color:#5b504a">{b}</div>'),420,120)
    f('tab',k(0,0,1000,170,'background:linear-gradient(#d92d1f,#b51c11);color:#fff;text-align:center;font:700 104px/166px BC;letter-spacing:4px','YENİ YIL KARARLARI'),1000,170)
    KB=K.replace('class="k"','style="height:84px;vertical-align:-9px"')
    Z.append(('<div class=b style="top:470px;font-size:96px">Kararlar bozulur.<br>Bu bozulmaz.</div>',1080,1920,f'{O}/son1.png',True,1))
    Z.append((f'<div class=b style="top:760px;font-size:112px">Kulis’e yaz.</div><div class=a style="top:925px;font-size:46px">Takma adınla yazarsın,<br>gerçek adın görünmez.</div><div class=im style="top:1120px;font-size:96px;line-height:100px">{KB}ulis</div>',1080,1920,f'{O}/son2.png',True,1))
    Z.append(('<div class=a style="top:1270px;font:italic 600 62px/70px CT;color:#ffd9c4">Herkesin bir kulisi var.</div>',1080,1920,f'{O}/son3.png',True,1))
    cek(Z)
if __name__=='__main__':dokular()
