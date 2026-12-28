"""Bahane Makinesi: top etiketleri, tabela, LED yazıları, kapanış yazısı"""
import sys,os;sys.path.insert(0,'../../hikaye-gunluk')
import ortak;from ortak import *
O='/home/claude/is/bahane';ortak.O=O
def k(x,y,w,h,s,t=''):return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;{s}">{t}</div>'
T=['BAŞIM<br>AĞRIYOR','KEDİM<br>HASTA','KUZENİM<br>GELDİ','TRAFİK<br>VAR','CANIM<br>İSTEMİYOR','TABİİ<br>GELİRİM!']
Z=[];KB=K.replace('class="k"','style="height:84px;vertical-align:-9px"')
for i,t in enumerate(T):
    z,r=('#cbbf9f','#4d4433') if i==4 else ('#fff8e8','#2a1420')
    Z.append((k(0,0,200,200,f'border-radius:50%;background:{z};display:flex;align-items:center;justify-content:center;text-align:center;font:700 {44 if i!=4 else 42}px/45px BC;color:{r}',t),200,200,f'{O}/et{i}.png',True,3))
Z.append((k(0,0,900,150,'text-align:center;font:900 104px/140px PF;color:#ffe9cf;letter-spacing:1px;text-shadow:0 6px 0 #7a1409','Bahane Makinesi'),900,150,f'{O}/tabela.png',True,2))
L={'0':('PLANA 1 SAAT KALDI','GİTMEK İSTEMİYORSUN'),'1':('BAŞIM AĞRIYOR','GEÇEN SEFER DE AĞRIDI'),'2':('KEDİM HASTA','KEDİN YOK'),'3':('KUZENİM GELDİ','KUZENİN DE DAVETLİ'),'4':('TRAFİK VAR','EVDESİN'),'5':('CANIM İSTEMİYOR','AAA, DOĞRUYU SÖYLÜYOR'),'5b':('SÖYLEYEBİLECEK MİSİN?',''),'5c':('SÖYLEYEMEDİN',''),'6':('TABİİ GELİRİM!','GEÇMİŞ OLSUN'),'7':('ÖDÜLÜN: 4 SAAT','AYAKTA SOHBET')}
for a,(u,b) in L.items():
    for q in (1,2):
        if q==2 and not b:continue
        ic=f'<div style="font:700 {74 if b else 84}px/84px BC;letter-spacing:3px;color:#ffb347">{u}</div>'+(f'<div style="font:700 {80 if len(b)<18 else 70}px/88px BC;letter-spacing:2px;color:#ff6a3d;visibility:{"visible" if q==2 else "hidden"}">{b}</div>' if b else '')
        Z.append((k(0,0,860,200,'display:flex;flex-direction:column;justify-content:center;text-align:center;-webkit-mask:radial-gradient(circle at center,#000 1.75px,#0009 2.3px) 0 0/5px 5px',ic),860,200,f'{O}/led{a}_{q}.png',True,1.5))
Z.append((f'<div class=b style="top:590px;font-size:104px">“Canım istemiyor”<br>diyemediysen,</div>',1080,1920,f'{O}/son1.png',True,1.5))
Z.append((f'<div class=b style="top:830px;font-size:104px">Kulis’e yaz.</div><div class=a style="top:985px;font-size:44px">Takma adınla yazarsın,<br>gerçek adın görünmez.</div><div class=im style="top:1190px;font-size:96px;line-height:100px">{KB}ulis</div>',1080,1920,f'{O}/son2.png',True,1.5))
Z.append((f'<div class=a style="top:1330px;font:italic 600 62px/70px CT;color:#ffd9c4">Herkesin bir kulisi var.</div>',1080,1920,f'{O}/son3.png',True,1.5))
cek(Z)
