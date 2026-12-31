#!/bin/bash
# bitir.sh <iş klasörü (kur.py)> <is/ara klasör> <çıktı adı> : iki parça çizer, sesle birleştirir
cd "$1"; rm -f $2/tamam; python3 kur.py 0 2 & python3 kur.py 1 2 & wait
cd $2; printf "file p0.mp4\nfile p1.mp4\n">l.txt; ffmpeg -v error -y -f concat -safe 0 -i l.txt -i ses.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart /mnt/user-data/outputs/$3.mp4; touch tamam
