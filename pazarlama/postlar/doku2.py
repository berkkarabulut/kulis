"""2-5 Ocak postlarının dokuları: E levha, F müze, G pastane, H neon (1080x1350). python3 doku2.py d | u E0 E1 ..."""
import sys;from doku import *
from doku import kt,dv
R_='#c8161d'
def uc(ic):return f'<svg width=760 height=680 viewBox="0 0 760 680"><path d="M380 26 L738 646 L22 646 Z" fill="{R_}" stroke="{R_}" stroke-width=44 stroke-linejoin=round /><path d="M380 134 L640 586 L120 586 Z" fill="#fbfaf5" stroke="#fbfaf5" stroke-width=26 stroke-linejoin=round />{ic}</svg>'
def yu(ic,z='#fbfaf5'):return f'<svg width=700 height=700 viewBox="0 0 700 700"><circle cx=350 cy=350 r=345 fill="{R_}"/><circle cx=350 cy=350 r=272 fill="{z}"/>{ic}</svg>'
araba='<g fill="#141414"><path d="M270 470 l22 -78 q8 -26 34 -26 h108 q26 0 34 26 l22 78 v58 h-36 v-22 h-148 v22 h-36 z"/><path d="M304 456 l16 -54 q3 -10 14 -10 h92 q11 0 14 10 l16 54 z" fill="#fbfaf5"/></g><g fill=none stroke="#141414" stroke-width=17 stroke-linecap=round><path d="M300 576 q-46 -18 0 -36"/><path d="M452 576 q46 -18 0 -36"/></g>'
LEV=[(None,'Kaydır, ehliyetini yenile.',''),
(uc(araba),'“Sana bir şey sorabilir miyim?”','Kaygan zemin. Yavaşla.'),
(yu('<rect x=130 y=290 width=440 height=120 rx=8 fill="#fbfaf5"/>',R_),'Eskisinin profili','Girilmez. Geceleri hiç girilmez.'),
(yu('<path d="M430 520 V300 a88 88 0 0 0 -176 0 V430" fill=none stroke="#141414" stroke-width=52 /><path d="M184 410 h140 l-70 100 z" fill="#141414"/><path d="M160 160 L540 540" stroke="'+R_+'" stroke-width=56 />'),'“Boş ver, önemli değil”','Buradan sonra geri dönüş yok.'),
(yu('<text x=350 y=462 text-anchor=middle style="font:700 330px OS" fill="#141414">3</text>'),'Üst üste en fazla 3 mesaj','Dördüncüde ceza yersin.'),
('<svg width=700 height=700 viewBox="0 0 700 700"><path d="M208 8 H492 L692 208 V492 L492 692 H208 L8 492 V208 Z" fill="#fbfaf5"/><path d="M217 30 H483 L670 217 V483 L483 670 H217 L30 483 V217 Z" fill="'+R_+'"/><text x=350 y=440 text-anchor=middle style="font:700 250px OS;letter-spacing:6px" fill="#fbfaf5">DUR</text></svg>','“Eskim de böyle yapardı”','Bu cümleyi kurmadan önce.'),
('<svg width=700 height=700 viewBox="0 0 700 700"><rect x=8 y=8 width=684 height=684 rx=60 fill="#fbfaf5"/><rect x=30 y=30 width=640 height=640 rx=46 fill="#1450a8"/><g transform="translate(120 122) scale(1.3)"><svg width=354 height=354 viewBox="112 90 350 326" style="overflow:visible">'+re.sub(r'<svg[^>]*>|</svg>','',K)+'</svg></g></svg>','Söyleyemediğini buraya bırak','Süre sınırı yok, adın sorulmaz.')]
MUZ=[('','',''),('Kurabiye kutusu','İçinden hiç kurabiye çıkmadı.','Dikiş malzemesi, 1996'),('Poşet dolu poşet','Aileye katılan her poşet burada.','Karışık teknik, sürüyor'),('Kumanda, jelatiniyle','Tuşlar silindi, jelatin duruyor.','Plastik üzerine plastik, 2009'),('Misafir havlusu','Hiçbir misafir cesaret edemedi.','Pamuk, dantel, korku'),('Özel gün fincanı','Hâlâ o özel günü bekliyor.','Porselen, 12 kişilik, 2003'),('İsimsiz','Evde kimseye söylemediğin şey.','Yeri Kulis')]
PAS=[('Kaydır, tadına bak.','Hepsi bugün yapıldı.',''),('İçinde özür var.','“Ama”dan sonrası yenmiyor.','₺ bir kavga daha'),('Özürsüz pasta','Hamuru laf, kreması da laf.','₺ iki gün küslük'),('Hazır karışım','Üç saniyede yapıldı, belli.','₺ “Olmadı.”'),('Dolgulu özür','Dışı özür, içi savunma.','₺ eski defterler'),('Sade özür','Günde bir tane çıkar, hemen biter.','₺ karşılıksız'),('Dileyemediğin özür','Kulis’e yaz, gerçek adın görünmez.','')]
NEO=[('Gece 3’te açık olanlar','Kaydır, içeri bak.'),('Her gece açık.<br>Zile basma, direkt yaz.','“Uyumadım zaten” diyen arkadaş'),('Kapanalı iki yıl oldu.<br>Işığını söndüren çıkmadı.','Ona yazma, dükkân boş'),('Beş dakikada bir uğranıyor.<br>Yeni ürün gelmiyor.','Yine de bakılıyor'),('Aynı konuşma baştan alınıyor.<br>Bu sefer cevaplar çok iyi.','Üç gün önceki tartışma'),('Sahibi aranıyor.<br>En son 23.40’ta görüldü.','Bu gece kapalı'),('Takma adınla girersin,<br>gerçek adın görünmez.','Kapı hep aralık')]
def dokular():
    Z=[]
    for i,(s,a,b) in enumerate(LEV):
        if s:Z.append((s,760 if i==1 else 700,680 if i==1 else 700,f'{O}/Es{i}.png',True,2))
        else:Z.append((kt(0,0,900,560,'background:#12603f;border-radius:36px;padding:24px;color:#fff;text-align:center',kt(18,18,864,524,'border:9px solid #fff;border-radius:26px;padding-top:48px',dv('font:600 78px/92px OS','İlişkide')+dv('font:700 122px/140px OS','trafik kuralları')+'<svg width=360 height=130 viewBox="0 0 360 130" style="margin-top:14px"><path d="M20 65 H300 M240 15 L318 65 L240 115" fill=none stroke="#fff" stroke-width=26 stroke-linejoin=round /></svg>')),900,560,f'{O}/Es0.png',True,2))
        if i:Z.append((kt(0,0,840,220,'background:#fbfaf5;border-radius:18px;color:#141414;text-align:center;border:7px solid #141414;padding-top:22px',dv(f'font:700 {62 if len(a)<27 else 56}px/76px OS',a)+dv('font:500 48px/64px OS;color:#444',b)),840,220,f'{O}/Ep{i}.png',True,2))
    Z.append((kt(0,0,1000,500,'text-align:center;color:#efdcae',dv('font:900 150px/150px PF','Ev Müzesi')+dv('font:italic 400 58px/80px PF;margin-top:12px','Her evde aynı koleksiyon.')),1000,500,f'{O}/Fb.png',True,2))
    for i,(a,b,c) in enumerate(MUZ):
        if i:Z.append((kt(0,0,820,250,'background:#f6f1e4;color:#211b16;text-align:center;padding-top:24px',dv('font:700 66px/74px PF',a)+dv('font:500 46px/56px BC;margin-top:6px',b)+dv('font:italic 400 38px/48px PF;color:#7a6a56',c)),820,250,f'{O}/Fe{i}.png',False,2))
    for i,(a,b,c) in enumerate(PAS):
        Z.append((kt(0,0,800,230,'background:#fffaf1;border-radius:20px;color:#4a2020;text-align:center;display:flex;flex-direction:column;justify-content:center',dv('font:700 66px/76px PF',a)+dv(f'font:500 {44 if len(b)<45 else 38}px/50px BC;padding:0 30px',b)+(dv('font:700 42px/52px BC;color:#c4486a',c) if c else '')),800,230,f'{O}/Ge{i}.png',True,2))
    k0=K.replace('viewBox="112 90 350 326"','viewBox="112 90 380 326"');k1=re.sub(r'(fill|stroke)="(?!none)[^"]*"',r'\1="#a3182a"',k0)
    for q,n in((k1,'Gk'),(k0,'Hk')):Z.append((f'<div style="width:380px;height:326px">{q}</div>',380,326,f'{O}/{n}.png',True,3))
    cek(Z)
def ust2(s,i):
    y=1262
    if s=='G' and i==0:return H('Özür Pastanesi',56,104)+imza(y)
    if s=='F' and i==6:return imza(y)
    if s=='H':a,b=NEO[i];return (H(a,960,72) if i==0 else kt(90,930,900,190,'text-align:center;font:600 47px/62px DS;color:#fdeee6;text-shadow:0 2px 16px #000',a))+A(1070 if i==0 else 1090,b,40).replace('#FBEDE4','#FFB79B')+imza(y)
    return imza(y)
if __name__=='__main__':
    if sys.argv[1]=='d':dokular()
    else:
        import doku;doku.ust=ust2
        for a in sys.argv[2:]:doku.bir(a[0],int(a[1]))
