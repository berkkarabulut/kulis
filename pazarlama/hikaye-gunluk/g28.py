import sys;from ortak import *
def dokular():
    st=lambda a,b,c='':f'<div style="display:flex;align-items:flex-end;margin-bottom:46px"><div style="flex:1;font:600 47px/50px PM">{a}{"<div style=font-size:34px;font-weight:400;line-height:40px>"+c+"</div>" if c else ""}</div><div style="width:150px;border-bottom:4px dotted #333;margin:0 14px 6px"></div><div style="font:600 42px/50px PM;width:92px">{b}</div></div>'
    fis='<div style="position:absolute;inset:0;background:#f3efe6;color:#1d1a18;padding:64px 56px 0">'\
    '<div style="text-align:center;font:700 66px/72px PM">2026’NIN FİŞİ</div><div style="text-align:center;font:400 34px/46px PM;margin-bottom:26px">28.12.2026 &nbsp; KASA: SEN</div><div style="border-top:4px dashed #444;margin-bottom:42px"></div>'\
    +st('“YOLDAYIM”','AD','(EVDEN YAZILAN)')+st('“BU SON”','KEZ')+st('YARIM KALAN DİZİ','AD')+st('SPORA GİDİLEN','GÜN')+st('ESKİNİN PROFİLİ','KEZ','(YANLIŞLIKLA)')+st('KİMSEYE SÖYLEMEDİĞİM','ŞEY')\
    +'<div style="border-top:4px dashed #444;margin:6px 0 34px"></div><div style="display:flex;font:700 62px/64px PM"><div>TOPLAM</div><div style="flex:1;border-bottom:5px dotted #333;margin-left:24px"></div></div></div>'
    kat=[('5','Her şey yolunda'),('4','İdare eder'),('3','Kahvemi içmedim daha'),('2','Hâlâ cuma sanıyorum'),('1','Pazartesi'),('−1','Eskimi düşünüyorum'),('−2','Eskime yazdım')]
    pan='';num=''
    for i,(n,t) in enumerate(kat):
        y=i*146
        pan+=f'<div style="position:absolute;left:0;top:{y}px;height:146px;display:flex;align-items:center;font:600 62px/64px BC;letter-spacing:.5px;color:#211f22">{t}</div>'
    yz=[(pan,560,1022,f'{O}/kat.png',True,2),(fis,860,1170,f'{O}/fis.png',False,2)]
    for i,(n,t) in enumerate(kat):
        r='#FF9E74' if i==4 else '#26232a';yz.append((f'<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:700 118px/200px BC;color:{r}">{n}</div>',200,200,f'{O}/n{i}.png',True,2))
    yz.append(('<div style="position:absolute;inset:0;background:#120604;color:#ff7a4d;display:flex;align-items:center;justify-content:center;gap:34px;font:600 104px/150px PM;text-shadow:0 0 22px #ff5a2a"><span>PZT</span><svg width=70 height=84><path d="M35 80L4 40H24V4H46V40H66Z" fill="#ff7a4d"/></svg></div>',520,170,f'{O}/led.png',False,2))
    cek(yz)
def ev():
    yz=[]
    for i,t in enumerate(['“Uyuyorum” yazdı.<br>Dizi izliyor.','Buzdolabını açtı,<br>baktı, kapattı.<br>Üçüncü sefer.','Alarmı kurdu.<br>06:40, 06:45,<br>06:50, 06:55','Pazartesi bitti<br>diye pasta yiyor.','Kimseye<br>söylemediği<br>bir şey var.']):
        k=i==4;z=('#ffb089','#f0744a','#3d0f05') if k else ('#ffdf9f','#f0b058','#3b1f0a')
        yz.append((f'<div style="position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(90,35,0,.20) 0 6px,transparent 20px 34px,rgba(90,35,0,.13) 44px),radial-gradient(circle at 50% 45%,{z[0]},{z[1]})"></div><div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;font:600 40px/45px BC;color:{z[2]}"><div>{t}</div></div>',292,232,f'{O}/p{i}.png',False,3))
    cek(yz)
def mars():
    import random;random.seed(5)
    y=''.join(f'<circle cx="{random.uniform(0,1080):.0f}" cy="{random.uniform(0,1250):.0f}" r="{random.choice([.8,1,1.2,1.6,2.2])}" fill="#dfe6ff" opacity="{random.uniform(.25,.95):.2f}"/>' for _ in range(170))
    z=f'<div style="position:absolute;inset:0;background:radial-gradient(circle at 75% 30%,#1b1022,#06060f 60%,#030309)"></div><svg width=1080 height=1920 style="position:absolute">{y}</svg><div style="position:absolute;left:0;top:930px;width:1080px;height:990px;overflow:hidden;mix-blend-mode:screen;-webkit-mask:linear-gradient(transparent 180px,#000 270px)"><img src="file://{O}/dunya.png" width=1080 style="position:absolute;top:0"></div><div style="position:absolute;left:0;bottom:0;width:1080px;height:420px;background:linear-gradient(transparent,#030309dd 70%)"></div><img src="file://{O}/mars.png" style="position:absolute;width:230px;left:760px;top:690px"><svg width=1080 height=1920 style="position:absolute"><path d="M430 1310C440 1110 560 910 742 830" stroke="#FFB79B" stroke-width="5" stroke-dasharray="4 20" stroke-linecap="round" fill="none"/></svg><div style="position:absolute;left:300px;top:985px;transform:rotate(-9deg);background:linear-gradient(160deg,#FF9E7D,#F2714B);border-radius:44px 44px 44px 12px;padding:26px 40px 30px;font:600 62px/70px DS;color:#2a0c04;box-shadow:0 24px 60px #000b,0 0 90px #ff7a4d55">Napıyon<span style="font:600 28px DS;margin-left:22px;opacity:.75">19:00 ✓</span></div>'
    cek([(z,1080,1920,f'{O}/28-3-mars-z.png',False,1)]);birlestir('28-3-mars','<div class=b style="top:256px">Mars’a “napıyon”<br>yazdık.</div><div class=b style="top:480px;font-size:66px">Cevap 20:30’da burada.</div>'+imza(590))
def son(n):
    U={'1':('28-1-fis','<div class=b style="top:236px">Kendi fişini doldur.</div><div class=a style="top:1595px">Ekran görüntüsü al, hikâyende paylaş.<br>@kulistrsohbet’i etiketle.</div>'+imza(1520)),
       '2':('28-2-asansor','<div class=b style="top:236px">Bugün hangi kattasın?</div><div class=a style="top:1600px">Katını yaz, kapıyı tutuyoruz.</div>'+imza(1525)),
       '4':('28-4-isik','<div class=b style="top:240px;font-size:84px">Saat 22:30, ışığı yananlar</div><div class=a style="top:1590px">Sonuncusu sensen Kulis’e yaz. Takma adınla yazarsın, gerçek adın görünmez.</div>'+imza(1518))}
    birlestir(*U[n])
if __name__=='__main__':
    if sys.argv[1]=='d':dokular();ev()
    elif sys.argv[1]=='m':mars()
    else:[son(n) for n in sys.argv[2:]]
