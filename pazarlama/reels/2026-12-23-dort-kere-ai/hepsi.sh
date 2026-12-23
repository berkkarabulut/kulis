set -e
D=/tmp/b3/v4; python3 rp.py v4 0 2 & python3 rp.py v4 1 2 & wait
printf "file '%s'\nfile '%s'\n" $D/p0.mp4 $D/p1.mp4 > $D/liste.txt
ffmpeg -v error -y -f concat -safe 0 -i $D/liste.txt -i $D/ses.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart $D/ara.mp4 && mv $D/ara.mp4 $D/son.mp4
