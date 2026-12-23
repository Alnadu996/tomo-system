from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':360,'height':800})
 p.on('pageerror',lambda e:print(e))
 p.goto('file:///mnt/data/Tomo-Pick.html')
 p.screenshot(path='/tmp/mobile.png')
 print(p.evaluate("""()=>{let a=[];for(let i=0;i<6;i++){go(i);a.push([i,document.body.scrollWidth,$('main').innerText.length])}
 for(let i=0;i<14;i++){day=i;calendar();if(!$('fb').innerText)throw Error(i)}
 go(1);$('tom').selectedIndex=1;$('tom').dispatchEvent(new Event('input',{bubbles:true}));a.push($('list').innerText)
 day=0;go(5);for(let [k,v] of Object.entries({region:1,source:'test',person:'X',code:'P1',oid:'T',hh:'T',discovery:'test',ok:1,o0:218,o1:190,o2:0,o3:0,o4:0}))$(k).value=v;
 record('events');$('actor').value=1;$('person').value='Y';record('events');record('orders');go(0);a.push(document.querySelector('.stats').innerText);return a}"""))
 b.close()
