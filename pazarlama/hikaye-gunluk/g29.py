import sys;from ortak import *
d=lambda s,t='':f'<div style="{s}">{t}</div>'
def kutu(x,y,w,h,s,t=''):return d(f'position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;{s}',t)
def dokular():
    Z=[]
    # 29-1 kayıp ilanı
    ilan=kutu(0,0,780,890,'background:#f4f1ea;color:#161412;text-align:center;padding-top:44px',
      d('font:700 150px/140px OS;color:#c22216;letter-spacing:4px','KAYIP')+d('font:600 60px/84px OS;letter-spacing:14px;margin-bottom:26px','ARANIYOR')
      +'<svg width=240 height=240 viewBox="0 0 240 240"><circle cx=120 cy=120 r=116 fill="#d9d2c6"/><circle cx=120 cy=94 r=44 fill="#8d857a"/><path d="M34 198a92 92 0 0 1 172 0A116 116 0 0 1 34 198Z" fill="#8d857a"/><circle cx=204 cy=196 r=27 fill="#f4f1ea"/><circle cx=204 cy=196 r=19 fill="#35a45c"/></svg>'
      +d('font:700 62px/70px BC;margin-top:22px','“Birazdan yazarım” diyen kişi')+d('font:500 43px/54px BC;margin-top:10px','En son 3 gün önce görüldü, çevrimiçiydi.<br>Bulunca “aa görmemişim” der.')+d('font:700 48px/60px BC;margin-top:14px;color:#c22216','BULANA ÇAY ISMARLANIR'))
    Z.append((ilan,780,890,f'{O}/ilan.png',False,2))
    for i,t in enumerate(('GÖRDÜM','BENMİŞİM')):Z.append((kutu(0,0,190,97,'background:#f4f1ea;border-top:0;border-bottom:3px dashed #aaa;border-top:3px dashed #aaa;color:#161412;font:600 46px/91px BC;text-align:center;letter-spacing:2px',t),190,97,f'{O}/kup{i}.png',False,2))
    # 29-2 sözlük
    S=[('ne gerek vardı','Gerek vardı. Ekimden beri bekliyor.'),('çok düşüncelisin','Değişim kartı içinde mi?'),('tam da lazımdı','Dolaptaki beşinci kupa oldu.'),('ben de sana alacaktım','Almadı.'),('bende de vardı','Artık iki tane var.'),('bayıldım','Paketi daha açmadı.')]
    s=kutu(0,0,860,1095,'background:#f2e8d3;color:#22190f;padding:44px 60px;background-image:radial-gradient(circle at 20% 10%,#fff6 0,transparent 50%),linear-gradient(90deg,#0000 88%,#a8854a44)',
      '<div style="display:flex;justify-content:space-between;font:700 34px/40px OT;border-bottom:3px solid #22190f;padding-bottom:12px;margin-bottom:34px"><span>hediye</span><span>2026</span><span>hediyeleşmek</span></div>'
      +d('font:700 58px/64px OT;margin-bottom:6px','hediye alınca')+d('font:italic 400 38px/46px OT;margin-bottom:24px;color:#5a4630','söylenenler ve anlamları')
      +''.join(d('margin-bottom:24px;padding-left:36px;text-indent:-36px;font:400 45px/54px OT',f'<b style="color:#9c2413">{a}</b> <i style="font-size:36px">ünl.</i> {b}') for a,b in S))
    Z.append((s,860,1095,f'{O}/sozluk.png',False,2))
    # 29-3 yalan testi
    c='<span style="display:inline-block;width:56px;height:56px;border:5px solid #2b2622;border-radius:6px"></span>'
    t=kutu(0,0,860,1040,'background-color:#f1ede2;background-image:linear-gradient(#c9562f22 2px,transparent 2px),linear-gradient(90deg,#c9562f22 2px,transparent 2px);background-size:46px 46px;color:#1f1b18;padding:34px 52px',
      d('font:700 74px/78px BC;letter-spacing:3px','YALAN MAKİNESİ')+'<div style="display:flex;font:600 46px/60px BC;margin:14px 0 26px"><span>DENEK:</span><span style="flex:1;border-bottom:4px dotted #333;margin-left:16px"></span></div>'
      +'<div style="display:flex;justify-content:flex-end;font:600 34px/40px BC;margin-bottom:8px"><span style="width:130px;text-align:center">DOĞRU</span><span style="width:130px;text-align:center">YALAN</span></div>'
      +''.join(f'<div style="display:flex;align-items:center;height:108px;border-top:3px solid #2b262233"><span style="flex:1;font:600 47px/50px BC">{q}</span><span style="width:130px;text-align:center">{c}</span><span style="width:130px;text-align:center">{c}</span></div>' for q in('“5 dakikaya oradayım.”','“Kızmadım.”','“Telefonu görmemişim.”','“Eskimin fotoğraflarını sildim.”','“Kimseye söylemedim.”'))
      +'<svg width=756 height=150 style="margin-top:2px"><path d="M0 75H90L104 60 118 90 132 75H210L224 52 240 100 254 75H330L340 20 356 140 370 4 386 146 402 14 418 130 432 60 446 75H540L556 48 572 104 586 75H650L660 10 676 142 692 8 708 120 722 75H756" fill="none" stroke="#c4202b" stroke-width="6" stroke-linejoin="round"/></svg>')
    Z.append((t,860,1040,f'{O}/test.png',False,2))
    # 29-4 bilet
    al=lambda a,b,w:f'<div style="width:{w}px"><div style="font:600 30px/34px BC;letter-spacing:3px;color:#8a2c16">{a}</div><div style="font:700 62px/66px BC;color:#241510">{b}</div></div>'
    b=f'<svg width=900 height=720 style="position:absolute"><defs><mask id=m><rect width=900 height=720 rx=26 fill="#fff"/><circle cx=0 cy=520 r=34 /><circle cx=900 cy=520 r=34 /></mask></defs><rect width=900 height=720 fill="#f3dcc0" mask="url(#m)"/><rect width=900 height=118 fill="#c23f22" mask="url(#m)"/><path d="M50 520H850" stroke="#8a2c16" stroke-width=5 stroke-dasharray="4 16" stroke-linecap=round /></svg>'\
      +kutu(48,0,804,118,'display:flex;justify-content:space-between;align-items:center;color:#fff1dd;font:700 64px/118px BC;letter-spacing:4px','<span>GECE POSTASI</span><span>02:00</span>')\
      +kutu(48,152,804,160,'display:flex;align-items:center;justify-content:space-between',al('NEREDEN','YATAK',250)+'<svg width=120 height=50><path d="M4 25H106M84 6L108 25L84 44" stroke="#c23f22" stroke-width=9 fill=none stroke-linecap=round stroke-linejoin=round /></svg>'+al('NEREYE','ONUN PROFİLİ',360))\
      +kutu(48,336,804,150,'display:flex;justify-content:space-between',al('YOLCU','“SON KEZ BAKACAĞIM”',500)+al('KOLTUK','14 CAM',250))\
      +kutu(48,556,804,130,'display:flex;justify-content:space-between;align-items:center','<div style="font:600 42px/50px BC;color:#241510">Dönüş bileti<br>satılmamıştır.</div><div style="width:270px;height:110px;background:repeating-linear-gradient(90deg,#241510 0 5px,transparent 5px 11px,#241510 11px 20px,transparent 20px 24px,#241510 24px 27px,transparent 27px 37px)"></div>')
    Z.append((b,900,720,f'{O}/bilet.png',True,2))
    Z.append((d('position:absolute;inset:16px;border:12px solid #b3121b;border-radius:18px;color:#b3121b;font:700 150px/186px BC;letter-spacing:12px;text-align:center;-webkit-mask:radial-gradient(circle at 30% 40%,#000a,#000 60%)','İPTAL'),560,242,f'{O}/iptal.png',True,2))
    cek(Z)
A=lambda y,t:f'<div class=a style="top:{y}px">{t}</div>'
H=lambda t,y=236,p=92:f'<div class=b style="top:{y}px;font-size:{p}px">{t}</div>'
U={'1':('29-1-kayip',H('Görenler etiketlesin.',232)+imza(1560)+A(1632,'Etiketlediğin kişi “aa görmemişim” diyecek.')),
'2':('29-2-sozluk',H('Hediye sözlüğü')+imza(1545)+A(1618,'Sen en son hangisini dedin?')),
'3':('29-3-test',H('Arkadaşını makineye bağla.',232,86)+imza(1560)+A(1632,'Ekran görüntüsü al, hikâyende etiketle.')),
'4':('29-4-bilet',H('Bu gece bu trene<br>binme.',270)+imza(1400)+A(1474,'Ona yazacağını Kulis’e yaz.<br>Takma adınla yazarsın, gerçek adın görünmez.'))}
if __name__=='__main__':
    if sys.argv[1]=='d':dokular()
    else:[birlestir(*U[n]) for n in sys.argv[2:]]
