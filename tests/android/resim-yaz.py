# Ekran görüntülerini küçültüp iş kaydına yazar (kayıttan da bakılabilsin diye). Kullanım: resim-yaz.py <klasör>
import sys, glob, io, base64, os
from PIL import Image
for p in sorted(glob.glob(sys.argv[1] + "/*.png")):
    try:
        im = Image.open(p).convert("RGB"); im.thumbnail((270, 600)); b = io.BytesIO(); im.save(b, "JPEG", quality=60); print("RESIM", os.path.basename(p)[:-4], base64.b64encode(b.getvalue()).decode())
    except Exception as e: print("resim okunamadı", p, e)
