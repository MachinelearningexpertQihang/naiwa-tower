#!/bin/bash
# after.sh 等的进程号 路号 游戏…  ：前一路拍完接着拍
while kill -0 $1 2>/dev/null;do sleep 5;done;shift;exec ./queue.sh "$@"
