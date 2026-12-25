'use strict';
(async () => {
  const D = {
    en: { login: 'Driver sign in', num: 'Driver number', pin: '6-digit PIN', go: 'Sign in', jobs: 'My jobs', add: 'New booking', sent: 'Bookings I sent', none: 'No jobs assigned right now.', nosent: 'You have not sent any bookings in this period.', accept: 'Accept', decline: 'Decline', on_the_way: 'On the way', arrived: 'Arrived', picked_up: 'Guest on board', completed: 'Trip completed', no_show: 'Report no-show', call: 'Call', text: 'Text', map: 'Map', out: 'Sign out', push: 'Turn on alerts', on: 'Alerts are on.', denied: 'Alerts are blocked. Allow notifications for this app in your phone settings.', unsupported: 'Alerts need the installed app. On iPhone: Share, then Add to Home Screen, then open it from there.', collect: 'Collect', paid: 'Already paid', deposit: 'deposit paid', fareask: 'Fare: ask the office', incl: 'Fare is on the outbound trip', guests: 'Guests', flight: 'Flight', past: 'Finished', ring: 'New job assigned', ringok: 'Stop sound and open', ringhint: 'Tap the screen for sound.', test: 'Test sound', saved: 'Sent to the office. The office will confirm it.', sure: { decline: 'Decline this job? The office will be told.', no_show: 'Report this guest as a no-show?', completed: 'Mark this trip as completed?' }, mine: 'Assigned to you', refreshed: 'Updated', stale: 'No connection. This list may be out of date.' , name: 'Guest' },
    ja: { login: 'ドライバーログイン', num: 'ドライバー番号', pin: 'PIN(6桁)', go: 'ログイン', jobs: '担当の予約', add: '新規予約', sent: '送信した予約', none: '現在、担当の予約はありません。', nosent: 'この期間に送信した予約はありません。', accept: '引き受ける', decline: '辞退する', on_the_way: '向かっています', arrived: '到着しました', picked_up: 'お客様が乗車', completed: '送迎完了', no_show: 'ノーショーを報告', call: '電話', text: 'SMS', map: '地図', out: 'ログアウト', push: '通知をオンにする', on: '通知はオンです。', denied: '通知がブロックされています。スマホの設定で許可してください。', unsupported: '通知にはアプリの追加が必要です。iPhone:共有 →「ホーム画面に追加」→ そこから開いてください。', collect: '集金額', paid: '支払い済み', deposit: 'デポジット支払い済み', fareask: '料金は事務所に確認', incl: '料金は往路に含まれます', guests: '人数', flight: '便名', past: '終了', ring: '新しい予約が割り当てられました', ringok: '音を止めて開く', ringhint: '画面をタップすると音が鳴ります。', test: '音をテスト', saved: '事務所に送信しました。事務所が確認します。', sure: { decline: 'この予約を辞退しますか?事務所に通知されます。', no_show: 'ノーショーとして報告しますか?', completed: '送迎完了にしますか?' }, mine: 'あなたの担当', refreshed: '更新', stale: '接続がありません。一覧が古い可能性があります。', name: 'お客様' },
    ko: { login: '드라이버 로그인', num: '드라이버 번호', pin: 'PIN 6자리', go: '로그인', jobs: '내 배차', add: '예약 넣기', sent: '내가 넣은 예약', none: '지금 배정된 예약이 없습니다.', nosent: '이 기간에 넣은 예약이 없습니다.', accept: '수락', decline: '거절', on_the_way: '출발했습니다', arrived: '도착했습니다', picked_up: '손님 탑승', completed: '운행 완료', no_show: '노쇼 신고', call: '전화', text: '문자', map: '지도', out: '로그아웃', push: '알림 켜기', on: '알림이 켜져 있습니다.', denied: '알림이 차단되어 있습니다. 휴대폰 설정에서 이 앱의 알림을 허용해 주세요.', unsupported: '알림을 받으려면 앱을 설치해야 합니다. iPhone: 공유 → 홈 화면에 추가 → 홈 화면에서 열기.', collect: '받을 금액', paid: '결제 완료', deposit: '예약금 결제됨', fareask: '요금은 사무실에 확인', incl: '요금은 가는 편에 포함', guests: '인원', flight: '항공편', past: '지난 예약', ring: '새 배차가 왔습니다', ringok: '소리 끄고 열기', ringhint: '화면을 누르면 소리가 납니다.', test: '소리 시험', saved: '관리자에게 보냈습니다. 관리자가 확인 후 확정합니다.', sure: { decline: '이 배차를 거절할까요? 관리자에게 알림이 갑니다.', no_show: '이 손님을 노쇼로 신고할까요?', completed: '운행 완료로 처리할까요?' }, mine: '내 배차', refreshed: '업데이트', stale: '연결이 없습니다. 목록이 최신이 아닐 수 있습니다.', name: '손님' },
  };
  let lang = store.get('kt_dlang'); if (!D[lang]) { lang = (navigator.language || 'en').slice(0, 2); if (!D[lang]) lang = 'en'; }
  let tab = 'jobs', me, meta, data, stale = false, flash = null; const app = $('app');
  const zn = k => { const z = meta.zones.find(x => x.key === k); return z[lang] || z.en; };
  const langs = () => h('select', { class: 'langs', 'aria-label': 'Language', onchange: e => { lang = e.target.value; store.set('kt_dlang', lang); me ? draw() : login(); } }, [['en', 'English'], ['ja', '日本語'], ['ko', '한국어']].map(([v, l]) => h('option', { value: v, selected: v === lang }, l)));
  const top = () => { document.documentElement.lang = lang; return h('header', { class: 'top' }, h('div', { class: 'wrap' }, logo(me ? `Driver ${me.number} · ${me.name}` : 'Driver'), langs())); };
  function login(err) {
    const d = D[lang], n = h('input', { id: 'n', autocapitalize: 'characters', autocomplete: 'username', placeholder: 'CB-0000' }), p = h('input', { id: 'p', type: 'password', inputmode: 'numeric', autocomplete: 'current-password', maxlength: 6 }), m = h('div', { role: 'alert' }, err ? h('div', { class: 'msg' }, err) : null);
    app.replaceChildren(top(), h('main', { class: 'wrap' }, h('h1', {}, d.login), h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); try { await api('POST', '/api/login', { role: 'driver', number: n.value.trim(), pin: p.value.trim() }); await start(); } catch (x) { m.replaceChildren(h('div', { class: 'msg' }, errText(x, lang))); } } }, h('label', { for: 'n' }, d.num), n, h('label', { for: 'p' }, d.pin), p, m, h('button', { class: 'primary big' }, d.go)), h('footer', {}, appLinks('/driver'))));
  }
  async function load() { try { data = await api('GET', '/api/driver/jobs'); stale = false; } catch (e) { if (e.status === 401) { me = null; login(); throw e; } stale = true; } }
  async function act(b, a) {
    const d = D[lang]; if (d.sure[a] && !confirm(d.sure[a])) return;
    try { await api('POST', '/api/driver/jobs/' + b.id, { action: a }); flash = null; } catch (e) { flash = errText(e, lang); }
    await load(); draw();
  }
  const NEXT = { confirmed: ['accept', 'decline'], accepted: ['on_the_way', 'decline'], on_the_way: ['arrived'], arrived: ['picked_up', 'no_show'], picked_up: ['completed'] };
  function fareLine(b) { const d = D[lang]; if (b.price_reason === 'on_outbound') return d.incl; if (b.price_cents === null) return d.fareask; if (b.paid) return `${money(b.price_cents)} · ${d.paid}`; const dep = b.deposit_paid ? b.deposit_cents : 0; return `${d.collect}: ${money(Math.max(0, b.price_cents - dep))}${dep ? ` (${money(dep)} ${d.deposit})` : ''}`; }
  function job(b) {
    const d = D[lang], t = T[lang], maps = x => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(x + ', Oahu, HI'), active = NEXT[b.status];
    return h('article', { class: 'panel' }, h('div', { class: 'head' }, h('div', { class: 'when' }, showDate(b.pickup_date, lang), ' ', showTime(b.pickup_time, lang)), h('span', { class: 'st ' + b.status }, t.st[b.status])), h('div', { class: 'mute small' }, `${b.code} · ${t[b.tier]}`),
      h('dl', { class: 'route' }, h('dt', {}, d.name), h('dd', {}, b.name), h('dt', {}, t.from), h('dd', {}, h('a', { href: maps(b.from_text), target: '_blank', rel: 'noopener' }, b.from_text), h('div', { class: 'mute small' }, zn(b.from_zone))), h('dt', {}, t.to), h('dd', {}, h('a', { href: maps(b.to_text), target: '_blank', rel: 'noopener' }, b.to_text), h('div', { class: 'mute small' }, zn(b.to_zone))),
        b.flight ? [h('dt', {}, d.flight), h('dd', {}, [b.airline, b.flight].filter(Boolean).join(' '))] : null, h('dt', {}, d.guests), h('dd', {}, `${b.passengers} · ${t.bags} ${b.bags}`, b.infant ? ` · ${t.infant} ${b.infant}` : '', b.booster ? ` · ${t.booster} ${b.booster}` : ''), b.notes ? [h('dt', {}, t.notes), h('dd', {}, b.notes)] : null),
      h('strong', { class: 'gold' }, fareLine(b)),
      active ? h('div', { class: 'acts' }, h('a', { class: 'btn', href: 'tel:' + b.phone }, d.call), h('a', { class: 'btn', href: 'sms:' + b.phone }, d.text)) : null,
      active ? h('div', { class: 'acts' }, active.map((a, i) => h('button', { class: i ? 'danger' : 'primary', onclick: async e => { const x = e.currentTarget; x.disabled = true; try { await act(b, a); } catch { } finally { x.disabled = false; } } }, d[a]))) : null);
  }
  function draw() {
    const d = D[lang], t = T[lang], main = h('main', { class: 'wrap' });
    app.replaceChildren(top(), main);
    main.append(h('div', { class: 'seg' }, [['jobs', d.jobs], ['add', d.add], ['sent', d.sent]].map(([v, l]) => h('button', { 'aria-pressed': String(tab === v), onclick: () => { tab = v; flash = null; draw(); } }, l))));
    if (flash) main.append(h('div', { class: 'msg', role: 'alert' }, flash)); if (stale) main.append(h('div', { class: 'msg' }, d.stale));
    if (!data) return;
    if (tab === 'jobs') {
      const now = data.jobs.filter(b => NEXT[b.status]), old = data.jobs.filter(b => !NEXT[b.status]).reverse(), pm = h('p', { class: 'small', role: 'status' });
      const pb = h('button', { onclick: async () => { try { const r = await enablePush('driver'); pm.textContent = d[r]; if (r === 'on') pb.hidden = true; } catch (e) { pm.textContent = errText(e, lang); } } }, d.push);
      pushSub('driver').then(s => { if (s && Notification.permission === 'granted') pb.hidden = true; });
      main.append(h('div', { class: 'acts' }, pb, h('button', { onclick: () => alarm.ring(d.ring, d.ringok, d.ringhint) }, d.test)), pm, ...(now.length ? now.map(job) : [h('p', { class: 'mute' }, d.none)]));
      if (old.length) main.append(h('details', {}, h('summary', {}, `${d.past} (${old.length})`), old.map(job)));
    } else if (tab === 'add') main.append(h('div', { class: 'panel' }, bookingForm({ meta, lang, role: 'driver', path: '/api/driver/bookings', onDone: async r => { await load(); tab = 'sent'; draw(); app.querySelector('main').children[0].after(h('div', { class: 'msg good', role: 'status' }, `${r.code}: ${d.saved}`)); scrollTo(0, 0); } })));
    else main.append(...(data.sent.length ? [...data.sent].reverse().map(b => h('article', { class: 'panel' }, h('div', { class: 'head' }, h('div', { class: 'when' }, showDate(b.pickup_date, lang), ' ', showTime(b.pickup_time, lang)), h('span', { class: 'st ' + b.status }, t.st[b.status])), h('div', { class: 'mute small' }, b.code, b.mine ? ` · ${d.mine}` : ''), h('p', {}, b.name), h('p', {}, `${b.from_text} → ${b.to_text}`), h('strong', { class: 'gold' }, b.price_reason === 'on_outbound' ? d.incl : b.price_cents === null ? d.fareask : money(b.price_cents)))) : [h('p', { class: 'mute' }, d.nosent)]));
    main.append(h('footer', {}, h('p', {}, h('a', { href: 'tel:' + OFFICE_TEL }, OFFICE)), h('button', { onclick: () => logout('driver') }, d.out), appLinks('/driver')));
  }
  // Rings once for every newly assigned job, also when it arrived while the app was closed.
  function check() {
    const d = D[lang], key = 'kt_jobs_' + me.id, ids = data.jobs.filter(b => b.status === 'confirmed').map(b => b.id); let seen = []; try { seen = JSON.parse(store.get(key)) || []; } catch { }
    if (ids.some(i => !seen.includes(i))) alarm.ring(d.ring, d.ringok, d.ringhint, () => { tab = 'jobs'; draw(); });
    store.set(key, JSON.stringify(ids));
  }
  async function start() { me = await api('GET', '/api/driver/me'); await load(); draw(); if (data) check(); }
  const tick = async () => { if (!me || document.hidden) return; const before = JSON.stringify([data, stale]); try { await load(); } catch { return; } if (me && data) check(); if (me && tab !== 'add' && JSON.stringify([{ ...data, now: 0 }, stale]) !== JSON.stringify([{ ...JSON.parse(before)[0], now: 0 }, JSON.parse(before)[1]])) draw(); };
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', tick);
  setInterval(tick, 20000); document.addEventListener('visibilitychange', tick);
  try { meta = await api('GET', '/api/meta'); await start(); } catch (e) { if (e.status === 401) login(); else app.replaceChildren(top(), h('main', { class: 'wrap' }, h('div', { class: 'msg' }, errText(e, lang)))); }
})();
