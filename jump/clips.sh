#!/bin/bash
# 第 5 个数 = 只留上面几成（切掉宣传片自带字幕），第 6 个 = 缩略图取第几秒。数字门 2 用没字幕的版本：promo/gates2/film.py n
# 从宣传片里剪每一屏的画面：jump/v/<名>.mp4（540 宽竖屏 / 720 宽横屏）+ <名>.jpg 第一帧 + 横屏的模糊底图
cd "$(dirname "$0")/.."; A="naiwa 6-10"
c(){ k=$1;f=$2;s=$3;d=$4;z=${5:-1};w=$(ffprobe -v error -select_streams v -show_entries stream=width,height -of csv=p=0 "$f"|awk -F, '{print ($1>$2)?"l":"p"}');sc=$([ $w = l ]&&echo 720:-2||echo 540:-2);ffmpeg -v error -y -ss $s -t $d -i "$f" -vf "crop=trunc(iw*$z/2)*2:trunc(ih*$z/2)*2:(iw-ow)/2:0,scale=$sc,fps=30" -af "loudnorm=I=-18:TP=-2,afade=t=in:d=0.2,afade=t=out:st=$(awk "BEGIN{print $d-.4}"):d=0.4" -ar 44100 -c:v libx264 -profile:v main -crf 27 -maxrate 1500k -bufsize 3000k -preset slow -pix_fmt yuv420p -g 60 -c:a aac -b:a 64k -movflags +faststart jump/v/$k.mp4;ffmpeg -v error -y -i jump/v/$k.mp4 -frames:v 1 -q:v 5 jump/v/$k.jpg;ffmpeg -v error -y -ss ${6:-4} -i jump/v/$k.mp4 -frames:v 1 -vf scale=-2:420 -q:v 5 jump/v/${k}_t.jpg;[ $w = l ]&&ffmpeg -v error -y -ss 2 -i jump/v/$k.mp4 -frames:v 1 -vf "scale=-2:320,crop=180:320,boxblur=14:2,eq=brightness=-.12" -q:v 6 jump/v/${k}_b.jpg;}
[ -f /tmp/jump/g2.mp4 ]&&c gates2 /tmp/jump/g2.mp4 0 14.6 1 9.6 & c brawl "$A/naiwa-brawl-trailer-720p.mp4" 7 12 & wait
c tennis "$A/奶蛙网球_口播宣传片_45秒_压缩版.mp4" 12.5 12 .8 2 & c history "$A/奶蛙讲历史_口播宣传片_28秒_压缩版.mp4" 2.6 13 .82 8 & wait
c adventure "$A/奶蛙冒险队_宣传片_30秒.mp4" 7.5 13 & c lottery "$A/奶蛙刮刮乐_宣传片_B站.mp4" 2.2 13 & wait
c merge "$A/奶蛙挤挤乐_宣传片_35秒_压缩版.mp4" 6 13 & c survivor "$A/奶蛙幸存者_1.8宣传片_30秒_压缩版.mp4" 3 13 & wait
c cash "$A/奶蛙牌凑大钱_宣传片_30秒_压缩版.mp4" 2.5 13 & c pool "$A/奶蛙池_宣传片_35秒.mp4" 9 13 & wait
c zhua "$A/抓奶蛙_圣诞版宣传片_B站.mp4" 2.5 12 & c gates "$A/数字门_圣诞版宣传片_B站.mp4" 2.3 14 & wait
c pusher promo/naiwa-pusher-trailer.mp4 4.5 13 & c tower promo/naiwa-tower-6.4-trailer.mp4 3 13 & wait
