import sherpa_onnx as s,numpy as np,glob,sys,wave,json
D=glob.glob('/tmp/v/kokoro*/')[0];m=glob.glob(D+'*.onnx')[0]
c=s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=m,voices=D+'voices.bin',tokens=D+'tokens.txt',data_dir=D+'espeak-ng-data',lexicon=D+'lexicon-us-en.txt,'+D+'lexicon-zh.txt'),num_threads=2),rule_fsts=','.join(sorted(glob.glob(D+'*zh.fst'))),max_num_sentences=1)
t=s.OfflineTts(c);print(t.num_speakers,t.sample_rate)
L=["你是不是经常刷到这种视频：","假如你在八八四年去大唐，能活几天？","我一口气，把九十四个年份，全部做完了！","秦汉，三国，唐宋，元明清，从开国一直看到亡国。","日本，法国，德国，美国，奥斯曼，印度，也都有。","点一下地图，就知道那一年，那个地方，老百姓过得怎么样。","想看的话，直接打开游戏就能看。比站搜，奶蛙游戏厅！"]
sid=int(sys.argv[1]);out=[];T=[];x=0
for i,l in enumerate(L):
    a=np.array(t.generate(l,sid=sid,speed=float(sys.argv[2])).samples);e=np.where(abs(a)>.012)[0];a=a[max(0,e[0]-600):e[-1]+1500];a=a/abs(a).max()*.9;T.append((round(x,3),round(x+len(a)/t.sample_rate,3)));out+=[a,np.zeros(int(.13*t.sample_rate))];x+=len(a)/t.sample_rate+.13
A=np.concatenate(out);w=wave.open(f'v{sid}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(t.sample_rate);w.writeframes((A*32767).astype('<i2').tobytes());json.dump(T,open(f'v{sid}.json','w'));print(sid,round(x,1),T)
