# 一个包一个进程，最多 150 秒；结果都写进 $1
O=$1; shift; : > $O; for z in "$@"; do timeout 170 node t.cjs "$z" >> $O 2>&1 || echo "✗ 超时 $z" >> $O; done; echo 完了 >> $O
