# iki ekran görüntüsünün verilen yatay şeridinde değişen nokta yüzdesi (saat, pil ve ada kısmı sayılmaz: sadece saatin altı ile soldan/sağdan boşluklar)
import sys
from PIL import Image, ImageChops
a, b, y0, y1 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
A, B = Image.open(a).convert("RGB"), Image.open(b).convert("RGB")
s = A.width / 402 if A.width > 1100 else A.width / 375
y0, y1 = int(y0 * s), max(int(y1 * s), int(y0 * s) + 2)
d = ImageChops.difference(A.crop((0, y0, A.width, y1)), B.crop((0, y0, A.width, y1))).convert("L")
w, h = d.size; px = d.load(); n = t = 0
for y in range(0, h, 2):
    for x in range(0, w, 2):
        # saat ve pil yazısı dakika değişince oynar: o satırlarda sadece kenar boşlukları sayılır
        if h * .25 < y < h * .72 and w * .06 < x < w * .94: continue
        t += 1; n += px[x, y] > 14
print(round(n * 100 / max(t, 1), 2))
