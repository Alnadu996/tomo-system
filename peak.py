import subprocess,json,numpy as np
a=np.frombuffer(subprocess.check_output('ffmpeg -loglevel error -i chosen.mp3 -ac 1 -ar 16000 -f f32le -'.split()),'f4')
a=np.pad(a,(0,640*12+(-len(a))%640))
r=np.sqrt((a.reshape(-1,640)**2).mean(axis=1))
amp=np.clip((r/np.quantile(r,.94))**.55-.1,0,1)
amp=np.convolve(amp,[.15,.7,.15],'same')
print(len(amp)/25)
print(''.join(' ▁▂▃▄▅▆▇█'[round(x*8)] for x in amp))
json.dump(dict(steps=[1.85,5.35,8.2],amp=amp.tolist()),open('speech.json','w'))
