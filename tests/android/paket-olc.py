# Paketin kod (DEX) boyutunu ölçer, sınırı geçerse düşer. Kullanım: paket-olc.py <eski.aab> <yeni.aab>
# Google'ın sınırı 10 MB; biz 9 MB'ta uyarı veriyoruz ki yeni eklenti eklenince sınıra yaklaşıldığı önceden görülsün.
import sys, zipfile
def dex(p): return sum(i.file_size for i in zipfile.ZipFile(p).infolist() if i.filename.endswith(".dex"))
e, y = dex(sys.argv[1]), dex(sys.argv[2]); ad = zipfile.ZipFile(sys.argv[2]).namelist()
harita = any("proguard.map" in a for a in ad)
print(f"SONUC boyut: eski {e/1e6:.2f} MB -> yeni {y/1e6:.2f} MB (%{100*(e-y)/e:.0f} küçüldü) | çökme raporu haritası pakette={harita} | {'GECTI' if y < 9e6 and harita else 'KALDI'}")
sys.exit(0 if y < 9e6 and harita else 1)
