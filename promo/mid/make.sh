#!/bin/bash
# 出一条中等片：bash make.sh treexian|persona（两半同时渲染 → 声音 → 1080P + 720p 放进 naiwa 11-20/）
cd "$(dirname "$0")"; export NODE_PATH=/opt/npm-tools/node_modules; n=$(node -p "require('./$1.cjs').segs.length")
node film.cjs $1 r $(seq 0 2 $((n-1))) & node film.cjs $1 r $(seq 1 2 $((n-1))) & wait
node film.cjs $1 s && node film.cjs $1 j naiwa-${2:-$1-trailer} && echo 好了 $1
