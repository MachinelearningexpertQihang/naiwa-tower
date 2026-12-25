#!/bin/bash
# 成片抽 10 帧看一眼：bash peek.sh 游戏 → /tmp/m1/peek.jpg
f="$(dirname "$0")/../../naiwa 11-20video/naiwa-$1-1min.mp4"; d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f"); a=(); for i in 0 1 2 3 4 5 6 7 8 9; do t=$(python3 -c "print($d*($i+.45)/10)"); ffmpeg -y -v error -ss $t -i "$f" -frames:v 1 -vf "scale=-2:480" /tmp/m1/x$i.png; a+=(-i /tmp/m1/x$i.png); done
l="0_0|w0_0|w0+w0_0|w0+w0+w0_0|w0+w0+w0+w0_0|0_h0|w0_h0|w0+w0_h0|w0+w0+w0_h0|w0+w0+w0+w0_h0"; ffmpeg -y -v error "${a[@]}" -filter_complex "xstack=inputs=10:layout=$l" -frames:v 1 /tmp/m1/peek.jpg; echo "$d 秒"; ffmpeg -i "$f" -af volumedetect -vn -f null - 2>&1 | grep -E "mean|max_v"
