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
    c.goto(B); assert c.locator('nav a').count()==2
    for l in ['en','ja','zh','es']: c.select_option('.langs',l); c.wait_for_timeout(350); wide(c,'c-'+l)
    c.select_option('.langs','ko'); c.click('text=내 예약 확인'); c.fill('#fcode',code.lower()); c.fill('#flast','5678'); c.click('form button'); c.wait_for_selector('.st.completed'); wide(c,'find')
    for l in ['ja','ko']: r.select_option('.langs',l); r.wait_for_timeout(200); wide(r,'d-'+l)
    # Voice booking with a stand-in microphone
    FAKE="""window.SpeechRecognition=undefined;window.webkitSpeechRecognition=class{start(){window.__lang=this.lang;const m=window.__say;setTimeout(()=>{if(m==='deny')return this.onerror({error:'not-allowed'});if(m==='silent')return this.onend();this.onresult({results:[Object.assign([{transcript:m}],{isFinal:true})]});},50)}abort(){}}"""
    vc=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True); vc.add_init_script(FAKE); v=vc.new_page(); v.on('pageerror',lambda e:errs.append('PAGE '+str(e)))
    v.goto(B); v.select_option('.langs','ko'); v.click('.voice summary'); v.evaluate("window.__say='내일 오후 2시 30분 공항에서 하얏트 리젠시까지 3명, 가방 4개, 하와이안항공 456편'"); v.click('[data-mic]'); v.wait_for_selector('.voice .msg.good')
    assert v.evaluate('window.__lang')=='ko-KR'; assert v.input_value('#pdate')==d(1) and v.input_value('#ptime')=='14:30' and v.input_value('#passengers')=='3' and v.input_value('#bags')=='4' and v.input_value('#flight')=='HA456' and v.input_value('#to_zone')=='waikiki' and v.input_value('#to_text').startswith('Hyatt Regency')
    expect(v.locator('.fare b')).to_have_text('$38'); assert '성함' in v.inner_text('.voice .note'); assert v.locator('.code').count()==0; wide(v,'voice'); v.locator('.voice').screenshot(path='/tmp/s-voicebox.png')
    v.click('.voice >> text="日本語"'); v.evaluate("window.__say='deny'"); v.click('[data-mic]'); v.wait_for_selector('.voice .msg:not(.good)'); assert v.evaluate('window.__lang')=='ja-JP'
    v.click('.voice >> text="English"'); v.evaluate("window.__say='silent'"); v.click('[data-mic]'); expect(v.locator('.voice .msg')).to_contain_text('microphone key'); v.fill('.voice textarea','round trip Aulani to the airport'); v.click('.voice >> text="Fill in the form"'); assert v.input_value('#from_zone')=='ko_olina' and v.input_value('#passengers')=='3'; assert v.locator('#rdate').is_visible()
    c.goto(B); c.select_option('.langs','zh'); wide(c,'voice-zh')
    print('console',errs)
