#!/bin/bash
# 出一条：bash one.sh 游戏
cd "$(dirname "$0")"; export NODE_PATH=/opt/npm-tools/node_modules; mkdir -p /tmp/m1/$1; node rec.cjs $1 m && node rec.cjs $1 r && python3 mix.py $1 && echo "成了 $1"
