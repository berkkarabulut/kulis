cd /tmp/r; rm -f p0.mp4 p1.mp4; python3 rp.py 0 2 "$@" & python3 rp.py 1 2 "$@" & wait
printf "file 'p0.mp4'\nfile 'p1.mp4'\n" > liste.txt; ffmpeg -v error -y -f concat -safe 0 -i liste.txt -c copy gor.mp4
