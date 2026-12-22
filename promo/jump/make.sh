#!/bin/bash
# 出整片：配乐 → 两半同时渲染 → 合成 1080P 和 720p
cd "$(dirname "$0")/../.." && export NODE_PATH=/opt/npm-tools/node_modules
node promo/jump/mus.cjs
python3 promo/jump/film.py r 0 440 /tmp/jf/a.mp4 & python3 promo/jump/film.py r 440 900 /tmp/jf/b.mp4 & wait
printf "file a.mp4\nfile b.mp4\n" > /tmp/jf/l.txt; O="naiwa 11-20/naiwa-jump-trailer"
ffmpeg -v error -y -f concat -i /tmp/jf/l.txt -i /tmp/jf/mus.wav -map 0:v -map 1:a -c:v libx264 -preset veryfast -crf 19 -maxrate 14000k -bufsize 28000k -af "loudnorm=I=-13:TP=-1.2:LRA=9" -ar 48000 -c:a aac -b:a 256k -t 30 -movflags +faststart "$O.mp4"
ffmpeg -v error -y -i "$O.mp4" -vf scale=720:1280 -c:v libx264 -preset veryfast -crf 23 -maxrate 5000k -bufsize 10000k -c:a copy -movflags +faststart "$O-720p.mp4"
echo 好了 > /tmp/jf/done
