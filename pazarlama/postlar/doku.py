"""Kaydırmalı postların dokuları ve üst yazıları (1080x1350)."""
import sys,subprocess;sys.path.insert(0,'../hikaye-gunluk')
import ortak;from ortak import *
O='/tmp/h/p';os.makedirs(O,exist_ok=True);ortak.O=O
def kt(x,y,w,h,s,t=''):return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;{s}">{t}</div>'
def dv(s,t):return f'<div style="{s}">{t}</div>'
# --- A: kapı askıları (29 Aralık)
KAPI=[('#f6ead2','#8e1f1c','31 ARALIK GECESİ','Hangi kapının arkasındasın?',[],'Kaydır, kendini bul.'),
('#e9e3f4','#4a3b7c','RAHATSIZ ETMEYİN','Evde, pijamalı',[('Planı','battaniye, kuruyemiş, kumanda'),('Uyuduğu saat','22.40'),('Yarın diyeceği','“Geri sayımı gördüm.”')],''),
('#ffe08a','#8a3a0c','GİRİN, KAPI AÇIK','Ev partisinde',[('Salon','boş, herkes mutfakta'),('Tanıdığı','2 kişi, biri gitti'),('Şarjı','%4')],''),
('#f7d9cb','#a32a17','YAVAŞ GİRİN','Kalabalık sofrada',[('Yediği','üçüncü tabak'),('Söylediği','“Vallahi doydum.”'),('Gelen','dördüncü tabak')],''),
('#cfe6ea','#114a5a','DOLU','Dışarıda, sırada',[('Listede adı','varmış'),('Beklediği','1 saat 10 dakika'),('00.00’da yeri','kaldırım')],''),
('#dfe9cf','#2f5220','BURADAYIZ','İşte, vardiyada',[('Molası','23.40’ta bitti'),('Geri sayımı','telefondan, sessizde'),('Yarın diyeceği','“Çift mesai mi bu?”')],''),
('#33131c','#ffb79b','ÇALMADAN GİRİN','Kulis’te',[('Adı','takma'),('Gerçek adı','görünmez'),('Getirdiği','kimseye söylemediği şey')],'')]
# --- B: mesajların Türkçesi (30 Aralık)
MSG=[('Tamam.','Hiç tamam<br>değil.',''),('Fark etmez.','Ediyor.','Üç seçenek sun,<br>doğrusunu bul.'),('Sen bilirsin.','Bilmiyorsun.','Bu cümle<br>bir uyarıydı.'),('Yok bir şey.','Var.','Tarihi ve saatiyle<br>hazır bekliyor.'),('Görmemişim ya.','Gördü.','İki gün düşündü,<br>vazgeçti.'),('Müsait olunca ara.','Şimdi ara.','Telefon<br>zaten elinde.'),('İyiyim, sağ ol.','Değil.','Doğrusunu<br>kimseye demedi.')]
# --- C: camı kırmayın (31 Aralık)
CAM=[('BU GECE CAMI KIRMAYIN',None,'İçinde 5 mesaj var.','Hiçbiri gönderilmeyecek.'),('BU GECE CAMI KIRMAYIN','Uyudun mu','Gidiş 00.07','Cevap 11.40: “Yeni gördüm.”'),('BU GECE CAMI KIRMAYIN','Yanlışlıkla aradım','Dört kere aramış.','Dördü de yanlışlıkla.'),('BU GECE CAMI KIRMAYIN','Kimse senin gibi değil','01.15’te herkes öyle görünür.','Öğlen bir daha bakın.'),('BU GECE CAMI KIRMAYIN','Ben çok değiştim','Bu mesajın aynısı','geçen yılbaşı da gitmişti.'),('BU GECE CAMI KIRMAYIN','Önceki mesajı görmezden gel','Görmezden gelinmedi.','Arkadaş grubunda okundu.'),('BU CAMI KIRABİLİRSİNİZ','Söyleyeceğini buraya yaz','Kulis’te takma adınla yazarsın,','gerçek adın görünmez.')]
# --- D: 1 Ocak sabahı bulunanlar
DEL=[('BULUNANLAR','Hepsi dün geceden.','Hiçbirini hatırlamıyorsun.'),('1 · TELEFON','02.41’de bir mesaj gitmiş.','Alıcı: tahmin ettiğin kişi.'),('2 · ŞAPKA','Kimin olduğu bilinmiyor.','Bütün fotoğraflarda sende.'),('3 · MİKROFON','Şarkı bitmiş.','Sen devam etmişsin.'),('4 · ANAHTAR','Hiçbir kapını açmıyor.','Mont cebinden çıktı.'),('5 · TOMBALA PULU','Birinci çinko itirazlı.','Konu hâlâ grupta tartışılıyor.'),('6 · BOŞ POŞET','Kimsenin görmediği şey.','Onu Kulis’e yaz.')]
def dokular():
    Z=[]
    for i,(z,r,u,ad,sat,alt) in enumerate(KAPI):
        y0=f'<svg width=660 height=1120 style="position:absolute"><defs><mask id=m><rect width=660 height=1120 rx=54 fill="#fff"/><circle cx=330 cy=160 r=104 /></mask></defs><g mask="url(#m)"><rect width=660 height=1120 fill="{z}"/><rect x=22 y=22 width=616 height=1076 rx=40 fill=none stroke="{r}" stroke-width=5 /><circle cx=330 cy=160 r=122 fill=none stroke="{r}" stroke-width=5 /></g></svg>'
        if i==0:ic=dv(f'font:700 50px/60px BC;letter-spacing:8px;color:{r}',u)+dv(f'font:900 80px/98px PF;color:{r};margin:40px -20px 0',ad)+dv(f'font:600 46px/56px BC;color:{r};margin-top:60px',alt)
        else:ic=dv(f'background:{r};color:{z};font:700 62px/96px BC;letter-spacing:3px;margin:0 -50px',u)+dv(f'font:900 {62 if len(ad)>15 else 80}px/88px PF;white-space:nowrap;margin:52px -20px 34px;color:{r}',ad)+''.join(dv(f'border-top:3px solid {r}55;padding:22px 0 20px;color:{r}',dv('font:600 36px/40px BC;letter-spacing:2px;opacity:.8',a)+dv('font:700 50px/56px BC',b)) for a,b in sat)
        Z.append((y0+kt(50,330,560,740,'text-align:center',ic),660,1120,f'{O}/At{i}.png',True,2))
    for i,(m,g,a) in enumerate(MSG):
        Z.append((kt(0,0,820,230,'display:flex;align-items:center;justify-content:center;font:600 78px/90px DS;color:#1d1830',m),820,230,f'{O}/Bm{i}.png',True,2))
        r='#d8431f'
        Z.append((kt(0,0,660,660,'border-radius:50%;background:radial-gradient(circle at 42% 36%,#fffaf0,#f7e7cf 70%,#e2c7a2);display:flex;align-items:center;justify-content:center;text-align:center',dv('',dv(f'font:900 {"92" if len(g)>9 else "124"}px/1.08 PF;color:{r}',g)+(dv('font:600 45px/54px BC;color:#3c2416;margin-top:20px',a) if a else ''))),660,660,f'{O}/Bl{i}.png',True,2))
    for i,(u,m,a,b) in enumerate(CAM):
        son=i==6
        Z.append((kt(0,0,860,150,f'background:{"#2c7a4b" if son else "#c4201b"};color:#fff;display:flex;align-items:center;justify-content:center;font:700 78px/90px BC;letter-spacing:3px',u),860,150,f'{O}/Cu{i}.png',False,2))
        Z.append((kt(0,0,860,190,'background:#f4f1ea;color:#1d1a18;text-align:center;font:600 54px/62px BC;padding-top:32px',a+'<br>'+b),860,190,f'{O}/Ca{i}.png',False,2))
        if m:Z.append((kt(0,0,640,270,f'display:flex;align-items:center;justify-content:center;text-align:center;font:600 70px/80px DS;color:{"#33100a" if son else "#fff"}',m),640,270,f'{O}/Cm{i}.png',True,2))
    Z.append((kt(0,0,330,600,'background:#15131c;color:#fff;font-family:DS',kt(0,40,330,90,'text-align:center;font:600 34px/40px DS','Eskin'+dv('font:500 22px/30px DS;color:#6fd08c','çevrimiçi'))+kt(24,500,282,66,'border-radius:33px;background:#2b2836;font:500 24px/66px DS;color:#fff;padding-left:26px','uyudun mu<span style="color:#FF8A65">|</span>')),330,600,f'{O}/tel.png',False,3))
    Z.append((kt(0,0,330,600,'background:#15131c;color:#fff;font-family:DS',kt(0,50,330,150,'text-align:center;font:600 84px/90px DS','09:12')+kt(20,200,290,146,'border-radius:26px;background:#fff;color:#1a1722;font:600 28px/36px DS;padding:18px 20px','Eskin<br><span style="font-weight:500">Bu ne demek şimdi?</span>')),330,600,f'{O}/tel2.png',False,3))
    for i,(u,a,b) in enumerate(DEL):
        Z.append((kt(0,0,860,390,'background:#f5f2ea;color:#1b1a19;padding:0 44px',dv('background:#e8a91d;margin:0 -44px;padding:0 44px;font:700 44px/76px BC;letter-spacing:5px;display:flex;justify-content:space-between','<span>1 OCAK SABAHI</span><span>2027</span>')+dv('font:700 92px/104px BC;margin-top:14px',u)+dv('font:500 52px/62px BC;margin-top:10px',a+'<br>'+b)),860,390,f'{O}/De{i}.png',False,2))
    Z.append((kt(0,0,300,300,'display:flex;align-items:center;justify-content:center;font:700 190px/300px PF;color:#8a1710','13'),300,300,f'{O}/pul.png',True,2))
    cek(Z)
def H(t,y,p=84):return f'<div class=b style="top:{y}px;font-size:{p}px">{t}</div>'
def A(y,t,p=38):return f'<div class=a style="top:{y}px;font-size:{p}px">{t}</div>'
def ust(s,i):
    if s=='A':return imza(1262)
    if s=='B':return (H('Mesajların Türkçesi',62,96) if i==0 else '')+(imza(1262) if i<6 else imza(1140)+A(1212,'Doğrusunu Kulis’e yaz. Takma adınla yazarsın,<br>gerçek adın görünmez.'))
    if s=='C':return imza(1262)
    return (H('Dün gece ne oldu?',56,96) if i==0 else '')+(imza(1262) if i<6 else imza(1200)+A(1268,'Takma adınla yazarsın, gerçek adın görünmez.',34))
def bir(s,i):
    ad=f'{s}{i}';cek([(ust(s,i),1080,1350,f'{O}/{ad}-u.png',True,2)])
    subprocess.run(['convert',f'{O}/{ad}-z.png','-resize','1080x1350!','(',f'{O}/{ad}-u.png','-filter','Lanczos','-resize','1080x1350!',')','-composite','-depth','8',f'{O}/{ad}.png'],check=True)
if __name__=='__main__':
    if sys.argv[1]=='d':dokular()
    else:
        for a in sys.argv[2:]:bir(a[0],int(a[1]))
