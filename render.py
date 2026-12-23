from playwright.sync_api import sync_playwright
import base64,subprocess,pathlib
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox'])
 p=b.new_page();p.set_content(open('draw.html').read().replace('ARTDATA',base64.b64encode(open('art.png','rb').read()).decode()))
 def frame(i,t=-1):return base64.b64decode(p.evaluate('x=>draw(...x)',[i,t]))
 for i in range(8):open('release/'+('P'+str(i+1) if i<3 else 'S'+str(i-2))+'.jpg','wb').write(frame(i))
 for i in range(3):
  proc=subprocess.Popen(f'ffmpeg -loglevel error -y -f image2pipe -framerate 15 -vcodec mjpeg -i - -vf fps=30,format=yuv420p -c:v libx264 -threads 5 -preset veryfast -crf 18 -movflags faststart release/R{i+1}.mp4'.split(),stdin=subprocess.PIPE)
  for n in range(180):proc.stdin.write(frame(i,n/15))
  proc.stdin.close();assert not proc.wait()
