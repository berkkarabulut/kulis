set -e
for v in ${@:-v1 v2 v3}; do D=/tmp/b3/$v
  python3 rp.py $v 0 2 & python3 rp.py $v 1 2 & wait
  printf "file '%s'\nfile '%s'\n" $D/p0.mp4 $D/p1.mp4 > $D/liste.txt
  ffmpeg -v error -y -f concat -safe 0 -i $D/liste.txt -i $D/ses.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart $D/ara.mp4 && mv $D/ara.mp4 $D/son.mp4
  echo "$v bitti $(date +%T)"; done
