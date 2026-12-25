#!/bin/bash
# 排队拍：bash queue.sh 路号 游戏…（两路各一串）
cd "$(dirname "$0")"; n=$1; shift; for g in "$@"; do bash one.sh $g > /tmp/m1/$g.log 2>&1 || bash one.sh $g >> /tmp/m1/$g.log 2>&1; tail -1 /tmp/m1/$g.log >> /tmp/m1/done.log; done; echo "第 $n 路完" >> /tmp/m1/done.log
