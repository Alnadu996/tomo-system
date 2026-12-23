from playwright.sync_api import sync_playwright
import base64,subprocess,pathlib
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox'])
 p=b.new_page();p.set_content(open('draw.html').read().replace('ARTDATA',base64.b64encode(open('art.png','rb').read()).decode()))
 def frame(i,t=-1):return base64.b64decode(p.evaluate('x=>draw(...x)',[i,t]))
 for i in range(8):open('release/'+('P'+str(i+1) if i<3 else 'S'+str(i-2))+'.jpg','wb').write(frame(i))
