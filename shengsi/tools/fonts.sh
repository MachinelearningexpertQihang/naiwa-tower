#!/bin/bash
# 从所有 js 里收集用到的字，裁两套字体：毛笔大字 yzb、正文 yzs。改了文案要重跑
cd "$(dirname "$0")/.."; T=$(mktemp); cat index.html $(grep -o "src/[a-z0-9_]*.js" index.html) > $T
pyftsubset ../tree-xian/mock/ms.ttf --text-file=$T --flavor=woff --output-file=assets/font/yzb.woff
N=$(fc-list | grep -i "NotoSansCJK-Bold" | head -1 | cut -d: -f1); pyftsubset "$N" --font-number=2 --text-file=$T --flavor=woff --output-file=assets/font/yzs.woff; ls -la assets/font/yz*
