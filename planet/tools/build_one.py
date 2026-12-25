"""单个 HTML（图、字体、声音全塞进去，双击就能玩）：先跑 build_page.py，再跑这个 → 参数是输出路径"""
import re,sys
D='/home/claude/planet_page/';R=lambda f:open(D+f,encoding='utf8').read();h=R('index.html')
h=re.sub(r'<link rel="stylesheet" href="([\w.]+)">',lambda m:'<style>'+R(m[1])+'</style>',h)
h=re.sub(r'<script src="([\w./]+)"></script>',lambda m:'<script>'+R(m[1]).replace('</script','<\\/script')+'</script>',h)
assert 'src="' not in re.sub(r'<script>.*?</script>','',h,flags=re.S);open(sys.argv[1],'w',encoding='utf8').write(h);print(len(h)>>10,'KB')
