from playwright.sync_api import sync_playwright, expect
import re,datetime,sys
B='http://localhost:8787'; errs=[]
today=(datetime.datetime.utcnow()-datetime.timedelta(hours=10)).date(); d=lambda n:(today+datetime.timedelta(days=n)).isoformat()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-proxy-server'])
    def ctx():
        c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True); g=c.new_page()
        g.on('console',lambda m:errs.append(m.text) if m.type=='error' else None); g.on('pageerror',lambda e:errs.append('PAGE '+str(e))); g.on('dialog',lambda x:x.accept()); return g
    def wide(g,n):
        w=g.evaluate('document.documentElement.scrollWidth'); assert w<=390,(n,w); tx=g.inner_text('body'); assert not re.search(r'\bnull\b|undefined|\[object|NaN',tx),(n,re.findall(r'.*(?:null|undefined|object|NaN).*',tx)); g.screenshot(path=f'/tmp/s-{n}.png',full_page=True)
    playing=lambda g:g.evaluate('alarm.ringing && !alarm.el.paused && !alarm.el.muted && alarm.el.volume===1')
    c=ctx(); c.goto(B); c.select_option('.langs','ko'); 
    c.fill('#from_text','hnl'); c.locator('#from-list li').first.click(); print('from',c.input_value('#from_text'),c.input_value('#from_zone'))
    c.fill('#to_text','hotel renew'); c.locator('#to-list li').first.click(); assert c.input_value('#to_zone')=='waikiki'
    c.fill('#pdate',d(3)); c.select_option('#ptime','14:00'); c.wait_for_selector('.fare b'); assert c.inner_text('.fare b')=='$35'
    c.select_option('#infant','1'); expect(c.locator('.fare b')).to_have_text('$45')
    c.click('button[type=submit]'); assert '성함' in c.inner_text('[role=alert]'); assert c.evaluate('document.activeElement.id')=='name'
    c.fill('#name','김하나'); c.select_option('#cc','+82'); c.fill('#phone','010-1234-5678'); c.fill('#email','guest@example.com')
    c.click('button[type=submit]'); expect(c.locator('[role=alert]')).to_contain_text('항공편')
    c.fill('#flight','ke 53'); wide(c,'customer'); c.click('button[type=submit]'); c.wait_for_selector('.code'); code=c.inner_text('.code'); wide(c,'done'); print(code)
    a=ctx(); a.goto(B+'/admin'); f=a.locator('form input'); f.nth(0).fill('test-setup'); f.nth(1).fill('long-enough-pw'); f.nth(2).fill('long-enough-pw'); a.click('form button'); a.wait_for_selector('article')
    wide(a,'admin'); a.click('text=드라이버 >> nth=0'); a.wait_for_selector('text=드라이버 번호')
    i=a.locator('details[open] form input'); [i.nth(k).fill(v) for k,v in enumerate(['CB-0071','Test Driver','+18085550001','White Toyota Sienna','ABC123'])]; a.click('details[open] form button'); a.wait_for_selector('.msg.good .code'); pin=a.inner_text('.msg.good .code'); wide(a,'admin-driver')
    r=ctx(); r.goto(B+'/driver'); r.fill('#n','cb-0071'); r.fill('#p',pin); r.click('form button'); r.wait_for_selector('text=No jobs assigned')
    wide(r,'driver-empty'); r.click('text=New booking'); r.fill('#from_text','Aulani'); r.locator('#from-list li').first.click(); r.fill('#to_text','airport'); r.locator('#to-list li').first.click(); r.fill('#pdate',d(4)); r.select_option('#ptime','23:30'); r.wait_for_selector('.fare b'); assert r.inner_text('.fare b')=='$80'
    r.fill('#name','Driver Guest'); r.fill('#phone','808 555 0199'); wide(r,'driver-form'); r.click('button[type=submit]'); r.wait_for_selector('.msg.good'); wide(r,'driver-sent')
    a.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); a.wait_for_selector('dialog.ring'); a.wait_for_timeout(300); assert playing(a); a.screenshot(path='/tmp/s-ring.png'); a.click('dialog.ring button'); assert a.inner_text('.msg.good .code')==pin; a.locator('.seg button').first.click(); a.wait_for_timeout(300); expect(a.locator('article')).to_have_count(2); assert a.evaluate('alarm.el.paused'); 
    a.locator('article',has_text='김하나').locator('button').first.click(); a.wait_for_selector('dialog[open]'); a.locator('dialog select').first.select_option(label='CB-0071 Test Driver'); a.click('dialog >> text="저장"'); a.wait_for_selector('dialog .st.confirmed'); a.click('dialog >> text="예약 확정"'); t=a.locator('dialog textarea').last.input_value(); print(t); a.click('dialog >> text="드라이버 안내"'); print(a.locator('dialog textarea').last.input_value())
    a.locator('dialog').screenshot(path='/tmp/s-admin-edit.png'); a.click('dialog >> text="기록 보기"'); a.wait_for_selector('dialog li'); print(a.inner_text('dialog ul.plain')); a.click('dialog >> text="닫기"')
    r.click('text=My jobs'); r.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); r.wait_for_selector('dialog.ring'); r.wait_for_timeout(300); assert playing(r); r.click('dialog.ring button'); r.reload(); r.wait_for_selector('article'); assert r.locator('dialog.ring').count()==0; wide(r,'driver-job')
    for l in ['Accept','On the way','Arrived','Guest on board','Trip completed']:
        r.click(f'article button:text-is("{l}")'); r.wait_for_timeout(500)
    assert r.locator('text=No jobs assigned').count()==1
    a.click('.seg button >> nth=0'); a.wait_for_timeout(500); a.locator('select').last.select_option('all'); assert a.locator('.st.completed').count()==1
    a.locator('article',has_text='Driver Guest').locator('button.danger').click(); expect(a.locator('article')).to_have_count(1); a.locator('select').last.select_option('trash'); expect(a.locator('article')).to_contain_text('Driver Guest'); wide(a,'trash'); a.click('article >> text="복원"'); expect(a.locator('article')).to_have_count(0); a.locator('select').last.select_option('all'); expect(a.locator('article')).to_have_count(2)
    for k,n in [(1,'admin-new'),(3,'admin-fares'),(4,'admin-set')]:
        a.locator('.seg').first.locator('button').nth(k).click(); a.wait_for_timeout(400); wide(a,n)
    a.locator('.seg').first.locator('button').nth(3).click(); a.locator('.fline').first.wait_for(); assert a.locator('h2',has_text='정해야 할 요금 15건').count()==1
    a.locator('.panel',has_text='아이에아').locator('button',has_text='$45').click(); expect(a.locator('.msg.good')).to_contain_text('$45'); assert a.locator('h2',has_text='14건').count()==1
    a.locator('.fline',has_text='와이키키').click(); i=a.locator('form input').first; assert i.input_value()=='35'; i.fill('38'); a.click('text="요금 저장"'); expect(a.locator('.msg.good')).to_contain_text('$38'); wide(a,'fare-edit')
    import subprocess,json as J
    DD=J.loads(subprocess.run(['node','-e','const s=require("fs").readFileSync("web/admin.js","utf8");const g=n=>{const a=s.indexOf("const "+n+" = ")+11;return new Function("return "+s.slice(a,s.indexOf("\\n  };",a)+4))()};process.stdout.write(JSON.stringify({en:g("EN"),ja:g("JA")}))'],capture_output=True,text=True).stdout)
    X=lambda k:DD[LK][k]
    # English office: no Korean may be left except names, the language button and the bilingual app links
    def english(n):
        a.wait_for_timeout(350); t=a.evaluate("""()=>{const c=document.body.cloneNode(true);c.querySelectorAll('.lg,pre,script,.voice .seg').forEach(x=>x.remove());let t=c.textContent;document.querySelectorAll('input,textarea,[aria-label]').forEach(x=>{t+='\\n'+(x.placeholder||'')+'\\n'+(x.getAttribute('aria-label')||'')});return t}""")
        left=[x for x in re.findall(r'[^\n]{0,20}[가-힣]+[^\n]{0,20}',t.replace('김하나','').replace('한국어','').replace('한국 Korea',''))]; assert not left,(n,left[:5]); wide(a,LK+'-'+n)
    for LK,LN in [('en','English'),('ja','日本語')]:
      asked=[]; a.on('dialog',lambda x:asked.append(x.message))
      a.locator('.lg button',has_text=LN).click(); a.wait_for_selector('article, .mute'); assert a.title().endswith(X('Kingdom 관리자'))
      for k,n in enumerate(['list','new','drivers','fares','set']): a.locator('.seg').first.locator('button').nth(k).click(); english(n)
      a.locator('.fline').first.click() if a.locator('.fline').count() else None
      a.locator('.seg').first.locator('button').nth(3).click(); a.locator('.fline').first.click(); english('fare'); 
      a.locator('.seg').first.locator('button').nth(2).click(); a.locator('details >> nth=1').evaluate('e=>e.open=true'); a.click(f'text="{X("새 PIN")}"'); a.wait_for_selector('.msg.good .code'); english('pin')
      a.locator('.seg').first.locator('button').nth(0).click(); a.wait_for_timeout(300); a.locator('select').last.select_option('all'); a.locator('article button',has_text=X('열기')).first.click(); a.wait_for_selector('dialog[open]'); a.evaluate("document.querySelectorAll('dialog details').forEach(d=>d.open=true)"); a.click('dialog >> text="'+X('드라이버 안내')+'"') if a.locator('dialog button:not([disabled])',has_text=X('드라이버 안내')).count() else None; a.click('dialog >> text="'+X('기록 보기')+'"'); a.wait_for_selector('dialog li')
      ht=a.inner_text('dialog'); assert not re.search('[가-힣]',re.sub('김하나|Kingdom.*?4207','',a.evaluate("(()=>{const d=document.querySelector('dialog').cloneNode(true);return d.textContent})()"))),re.findall('.{10}[가-힣]+.{10}',ht)[:4]
      a.locator('dialog').screenshot(path='/tmp/s-'+LK+'-edit.png'); a.click('dialog >> text="'+X('닫기')+'"'); a.locator('article button.danger').first.click(); a.wait_for_timeout(400); a.locator('select').last.select_option('trash'); english('trash'); a.click('article >> text="'+X('복원')+'"'); a.wait_for_timeout(400)
      assert asked and not any(re.search('[가-힣]',re.sub('김하나','',m)) for m in asked),asked
    a.locator('.lg button',has_text='한국어').click(); a.wait_for_selector('text="예약 추가"')
    c.goto(B); assert c.locator('nav a').count()==2
    for l in ['en','ja','zh','es']: c.select_option('.langs',l); c.wait_for_timeout(350); wide(c,'c-'+l)
    c.select_option('.langs','ko'); c.click('text=내 예약 확인'); c.fill('#fcode',code.lower()); c.fill('#flast','5678'); c.click('form button'); c.wait_for_selector('.st.completed'); wide(c,'find')
    for l in ['ja','ko']: r.select_option('.langs',l); r.wait_for_timeout(200); wide(r,'d-'+l)
    c.goto(B); c.select_option('.langs','zh'); wide(c,'voice-zh')
    print('console',errs)
import glob,json,os
# Voice booking: the browser records a spoken file through a fake microphone and really encodes and uploads it.
def voice(f,lang,label,perm=True,init=None,full=False):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-proxy-server','--use-fake-device-for-media-stream']+(['--use-fake-ui-for-media-stream'] if perm else ['--deny-permission-prompts'])+([f'--use-file-for-fake-audio-capture={os.path.abspath(f)}%noloop'] if f else []))
        c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True); v=c.new_page(); er=[]; v.on('pageerror',lambda e:er.append(str(e)))
        if init: v.add_init_script(init)
        got={}
        v.on('request',lambda r: got.update(wav=r.post_data,lang=r.url.split('lang=')[1]) if '/api/transcribe' in r.url else None)
        v.goto(B); v.select_option('.langs',lang if lang!='en' else 'en'); v.click('.voice summary'); v.click(f'.voice >> text="{label}"'); v.click('[data-mic]')
        if not full and (not perm or init): v.wait_for_selector('.voice .msg'); t=v.inner_text('.voice .msg'); assert not er,er; b.close(); return t,None
        v.wait_for_timeout(1500); assert v.locator('.voice meter').count()==1
        v.wait_for_selector('.voice .msg',timeout=40000); t=v.inner_text('.voice .msg >> nth=0'); val={k:v.input_value('#'+k) for k in ['pdate','ptime','passengers','bags','flight','to_text']}
        w=v.evaluate('document.documentElement.scrollWidth'); assert w<=390; v.screenshot(path=f'/tmp/s-voice-{lang}.png',full_page=True); assert not er,er; b.close(); return t,(got,val)
import base64
for f in sorted(glob.glob('test/audio/*.wav')):
    n=f.split('/')[-1][:3]; l=n[:2]; t,(g,val)=voice(f,l,{'en':'English','ja':'日本語','ko':'한국어'}[l]); raw=base64.b64decode(g['wav']); open('/tmp/a/up-'+n+'.wav','wb').write(raw); print(n,g['lang'],round((len(raw)-44)/16000,1),'s |',t.replace(chr(10),' / ')[:110]); 
    if l=='ko': assert val['ptime']=='14:30' and val['passengers']=='3' and val['flight']=='HA456',val
_,(g,val)=voice('test/audio/ko1.wav','ko','한국어',init='AudioContext.prototype.createScriptProcessor=()=>{throw 1}',full=True); raw=base64.b64decode(g['wav']); assert len(raw)>100000; print('spare recorder ok',len(raw))
# An open old page must replace itself, but never while something is half typed.
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-proxy-server']); v=b.new_page(); new=[False]; n=[0]
    def rt(r):
        x=r.fetch(); hd=dict(x.headers)
        if new[0]: hd['x-kt-build']='newversion00'
        r.fulfill(response=x,headers=hd)
    v.route('**/api/*',rt); v.on('load',lambda *_:n.__setitem__(0,n[0]+1)); v.goto(B); v.wait_for_selector('#from_text'); assert n[0]==1; my=v.evaluate('MY_BUILD'); assert re.fullmatch('[0-9a-f]{12}',my),my
    fire="document.dispatchEvent(new Event('visibilitychange'))"
    v.fill('#name','half typed'); new[0]=True; v.evaluate(fire); v.wait_for_selector('#upd'); assert n[0]==1 and v.input_value('#name')=='half typed'; v.click('#upd button'); v.wait_for_timeout(1200); assert n[0]==2,n
    v.wait_for_timeout(1500); assert n[0]==2,('reload loop',n); v.evaluate('sessionStorage.clear()'); v.evaluate('updater.go()'); v.wait_for_timeout(1500); assert n[0]==3,n; print('self update ok'); b.close()
print('denied:',voice(None,'ko','한국어',perm=False)[0].replace(chr(10),' / '))
print('no api:',voice(None,'ko','한국어',init='Object.defineProperty(navigator,"mediaDevices",{value:undefined})')[0].replace(chr(10),' / '))
