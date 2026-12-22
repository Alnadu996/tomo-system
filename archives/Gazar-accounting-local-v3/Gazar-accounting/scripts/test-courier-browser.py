"""Optional Chromium test for local-only cashier screens (requires Python Playwright)."""
from playwright.sync_api import sync_playwright, expect
from tempfile import TemporaryDirectory
from subprocess import Popen, PIPE, run
from pathlib import Path
from urllib.request import Request, urlopen
from uuid import uuid4
import json, os, shutil

base='http://127.0.0.1:44217'
run(['node','scripts/build.mjs'],check=True)
with TemporaryDirectory(prefix='gazar-courier-browser-') as folder:
    with Popen(['node','scripts/local.mjs'], env={**os.environ,'PORT':'44217','GAZAR_STAGE_DIR':folder},stdout=PIPE) as server:
        try:
            assert 'staging' in server.stdout.readline().decode()
            keys=json.loads(Path(folder,'access.json').read_text())
            def request(path, data=None, cookie=''):
                payload=json.dumps(data).encode() if data is not None else None
                with urlopen(Request(base+path,payload,{'Cookie':cookie,'Origin':base,'Content-Type':'application/json'})) as res:
                    return json.load(res),res.headers
            def login(role):
                return request('/api/login',dict(role=role,code=keys['STAGE_'+role.upper()]))[1]['set-cookie'].split(';')[0]
            web,staff=login('a'),login('cashier')
            def view(cookie):
                return request('/api/view',cookie=cookie)[0]
            def action(cookie,op,**kw):
                return request('/api/action',dict(op=op,eventId=str(uuid4()),version=view(cookie)['version'],**kw),cookie)[0]
            p=next(p for p in view(staff)['products'] if p['id']=='potato')
            action(staff,'product',item=p['id'],previous=json.dumps([p['price'],p['cost'],p['stock']],separators=(',',':')),price=27,cost=p['cost'],stock=p['stock'])
            for _ in range(10): action(web,'add',item='potato')
            order=action(web,'confirm',quote=view(web)['quote'])['orderId']
            def change(op,**kw):
                revision=next(o['revision'] for o in view(staff)['orders'] if o['id']==order)
                return action(staff,op,id=order,revision=revision,**kw)
            change('weight',item='potato',gross=10.2,tare=.2)
            for _ in range(3): change('advance')
            with sync_playwright() as pw:
                browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
                page=browser.new_page(viewport={'width':390,'height':844})
                errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
                page.goto(base)
                page.get_by_text('الكاشير وجلسات التجربة',exact=True).click()
                login_form=page.locator('#login')
                login_form.locator('[name=role]').select_option('cashier')
                login_form.locator('[name=code]').fill(keys['STAGE_CASHIER'])
                login_form.locator('button').click()
                page.get_by_text('دفتر الحسابات والعهدة',exact=True).click()
                reg=page.locator('#registerCourier')
                reg.locator('[name=courier]').fill('RIDER1')
                reg.locator('[name=number]').fill('12025550100')
                reg.locator('button').click()
                ass=page.locator('#assignCourier')
                expect(ass.locator('button')).to_be_enabled()
                ass.locator('[name=id]').select_option(order)
                ass.locator('[name=code]').fill('١٢٣٤')
                ass.locator('button').click()
                expect(page.get_by_text('1234 · '+order,exact=True)).to_be_visible()
                form=page.locator('#courierInbound')
                message='تم توصيل طلب ١٢٣٤، تم تحصيل ٣٠٠ جنيه'
                form.locator('[name=message]').fill(message)
                form.locator('button').click()
                expect(page.locator('#notice')).to_contain_text('اتسجل التسليم والتحصيل')
                form.locator('[name=message]').fill(message)
                form.locator('button').click()
                expect(page.locator('#notice')).to_contain_text('لا يوجد قيد مكرر')
                for kind,ref,fields in [
                    ('purchase','LOT-A',{'supplier':'SUP1','item':'potato','quantity':'5','amount':'90'}),
                    ('purchase','LOT-B',{'supplier':'SUP1','item':'potato','quantity':'5','amount':'110'}),
                    ('cost','COST-01',{'id':order,'supplier':'SUP1','courier':'RIDER1','pack':'10','rider':'35'}),
                    ('remit','REMIT-01',{'id':order,'courier':'RIDER1','amount':'265','retained':'35'}),
                    ('settleSupplier','PAY-01',{'supplier':'SUP1','original':'LOT-A','account':'till','amount':'10'}),
                    ('overhead','RENT-01',{'supplier':'SUP1','amount':'5'})]:
                    page.locator('[name=ledgerKind]').select_option(kind)
                    form=page.locator('#ledgerEntry');form.locator('[name=ref]').fill(ref)
                    for name,value in fields.items():
                        field=form.locator(f'[name={name}]')
                        if field.evaluate('(el) => el.tagName')=='SELECT': field.select_option(value)
                        else: field.fill(value)
                    form.locator('button').click()
                    expect(page.locator('[id="posting-doc:'+ref+'"]')).to_be_visible()
                form=page.locator('#ledgerTrace')
                form.locator('[name=traceOrder]').select_option(order);form.locator('button').click()
                trace=page.locator('section').filter(has=page.get_by_role('heading',name='تتبّع حركة الفلوس'))
                trace.locator('summary').filter(has_text='COST-01').click()
                expect(trace.get_by_text('دفعة LOT-A',exact=False)).to_be_visible()
                expect(page.locator('section').filter(has=page.get_by_role('heading',name='نتيجة الفترة'))).to_contain_text('٥٠')
                assert not errors,errors
                browser.close()
                print('PASS Chromium mobile: cashier login, courier registration and assignment, inbound confirmation and replay, two purchases, cost, remittance, payable settlement, expense, order-to-lot trace, period net.')
        finally:
            server.terminate()
