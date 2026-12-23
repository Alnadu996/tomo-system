from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--allow-file-access-from-files'])
 p=b.new_page(viewport={'width':360,'height':760});p.on('pageerror',lambda e:print(e));p.goto('file:///mnt/data/Tomo-Badr-V2.html')
 print(p.evaluate('''()=>{let errors=[];for(let i=0;i<30;i++){pick(i);if(document.body.scrollWidth>360)errors.push(i)};show(2);return [errors,document.body.scrollWidth,document.querySelectorAll('#fields input').length]}'''))
 p.locator('#fields input').nth(0).fill('100');p.locator('#fields input').nth(8).fill('7');print(p.locator('#stats').inner_text())
