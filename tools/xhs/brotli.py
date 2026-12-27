"""没有 brotli 包，借 node 自带的（只给字体裁剪用）"""
import subprocess
MODE_TEXT=1;MODE_FONT=2;MODE_GENERIC=0
def _n(c,b):return subprocess.run(['node','-e','const z=require("zlib"),fs=require("fs");process.stdout.write(z.%s(fs.readFileSync(0)))'%c],input=bytes(b),capture_output=True,check=True).stdout
def decompress(b,*a,**k):return _n('brotliDecompressSync',b)
def compress(b,mode=0,quality=11,lgwin=22,lgblock=0):return _n('brotliCompressSync',b)
