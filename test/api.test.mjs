import test from 'node:test'; import assert from 'node:assert/strict';
import { quote, validDate, hawaiiNowMin, toMin } from '../src/rules.js'; import { allowedEndpoint, vapidHeader } from '../src/push.js'; import { readFileSync } from 'fs'; import { createPublicKey, verify } from 'crypto';
const B = process.env.BASE || 'http://localhost:8787';
const jar = { admin: '', d1: '', d2: '', d9: '' };
async function call(m, p, body, who, h = {}) {
  const r = await fetch(B + p, { method: m, headers: { ...(m === 'GET' ? {} : { 'content-type': 'application/json', origin: B }), ...(who && jar[who] ? { cookie: jar[who] } : {}), ...h }, body: m === 'GET' ? undefined : JSON.stringify(body ?? {}) });
  const sc = r.headers.get('set-cookie'); if (sc && who) jar[who] = sc.split(';')[0];
  const t = await r.text(); let d; try { d = JSON.parse(t); } catch { d = t; } return { s: r.status, d, r };
}
const day = n => new Date((hawaiiNowMin() + n * 1440) * 60000).toISOString().slice(0, 10);
let n = 0; const id = () => (Date.now().toString(16) + (++n).toString(16)).padStart(16, 'a');
const bk = o => ({ idem: id(), tier: 'economy', trip: 'one_way', from_zone: 'airport', from_text: 'HNL Terminal 2', to_zone: 'waikiki', to_text: 'Hotel Renew', pickup_date: day(5), pickup_time: '14:00', flight: 'HA456', vehicles: 1, passengers: 2, bags: 2, infant: 0, booster: 0, name: 'Test Guest', phone: '+18085550123', email: 'guest@example.com', lang: 'en', ...o });
const pub = o => call('POST', '/api/bookings', bk(o), null, { 'cf-connecting-ip': `10.0.${n >> 3}.${n & 7}` });
const adm = async (from = day(-3), to = day(300)) => (await call('GET', `/api/admin/bookings?from=${from}&to=${to}`, null, 'admin')).d;
const find = async code => (await adm()).bookings.find(b => b.code === code);
const patch = async (code, o) => { const b = await find(code); return call('PATCH', '/api/admin/bookings/' + b.id, { version: b.version, ...o }, 'admin'); };

test('rules', () => {
  const q = o => quote({ base: 3500, clash: false, vehicles: 1, passengers: 5, bags: 5, infant: 0, booster: 0, times: ['12:00'], fees: { infant: 1000, booster: 500, late: 1000 }, ...o });
  assert.equal(q().cents, 3500); assert.equal(q({ infant: 1, booster: 2 }).cents, 5500);
  assert.equal(q({ times: ['23:00'] }).cents, 4500); assert.equal(q({ times: ['22:59'] }).cents, 3500); assert.equal(q({ times: ['03:59'] }).cents, 4500); assert.equal(q({ times: ['04:00'] }).cents, 3500); assert.equal(q({ times: ['23:30', '02:00'] }).cents, 4500);
  assert.equal(q({ vehicles: 2, passengers: 10 }).cents, 7000); assert.equal(q({ passengers: 6 }).cents, null); assert.equal(q({ bags: 6 }).cents, null); assert.equal(q({ base: null }).cents, null); assert.equal(q({ clash: true }).cents, null);
  assert.ok(!validDate('2027-02-29')); assert.ok(validDate('2028-02-29')); assert.equal(hawaiiNowMin(Date.parse('2026-12-25T09:59:00Z')), toMin('2026-12-24', '23:59'));
  for (const u of ['http://fcm.googleapis.com/x', 'https://evil.com/', 'https://fcm.googleapis.com.evil.com/', 'https://fcm.googleapis.com:8443/', 'https://a@fcm.googleapis.com/x', 'https://xpush.apple.com/']) assert.ok(!allowedEndpoint(u), u);
  assert.ok(allowedEndpoint('https://web.push.apple.com/abc'));
});
test('push signature verifies', async () => {
  const v = Object.fromEntries(readFileSync('.dev.vars', 'utf8').trim().split('\n').map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).replace(/^'|'$/g, '')]));
  const a = await vapidHeader(v, 'https://web.push.apple.com/abc'), [, t, k] = a.match(/^vapid t=(.+), k=(.+)$/), [x, y, z] = t.split('.'); assert.equal(k, v.VAPID_PUBLIC);
  const { d, ...pj } = JSON.parse(v.VAPID_PRIVATE); assert.ok(verify('sha256', Buffer.from(x + '.' + y), { key: createPublicKey({ key: pj, format: 'jwk' }), dsaEncoding: 'ieee-p1363' }, Buffer.from(z, 'base64url')));
  assert.equal(JSON.parse(Buffer.from(y, 'base64url')).aud, 'https://web.push.apple.com');
});
test('setup once', async () => {
  assert.equal((await call('POST', '/api/setup', { setup_code: 'nope', password: 'long-enough-pw' })).s, 401);
  assert.equal((await call('POST', '/api/setup', { setup_code: 'test-setup', password: 'short' })).d.error, 'password_too_short');
  assert.equal((await call('POST', '/api/setup', { setup_code: 'test-setup', password: 'long-enough-pw' }, 'admin')).s, 200);
  assert.equal((await call('POST', '/api/setup', { setup_code: 'test-setup', password: 'another-long-pw' })).s, 409);
  assert.equal((await call('POST', '/api/login', { role: 'admin', password: 'wrong' })).s, 401);
});
let D1, D2;
test('drivers', async () => {
  const a = await call('POST', '/api/admin/drivers', { number: 'cb-0001', name: 'Alpha', phone: '+18085550001', vehicle: 'Sienna', plate: 'abc123' }, 'admin'); assert.equal(a.s, 201); assert.match(a.d.pin, /^\d{6}$/);
  const b = await call('POST', '/api/admin/drivers', { number: 'CB-0002', name: 'Bravo' }, 'admin'); D1 = a.d; D2 = b.d;
  assert.equal((await call('POST', '/api/admin/drivers', { number: 'CB-0001', name: 'X' }, 'admin')).d.error, 'driver_number_taken');
  assert.equal((await call('POST', '/api/login', { role: 'driver', number: 'cb-0001', pin: D1.pin }, 'd1')).s, 200);
  assert.equal((await call('POST', '/api/login', { role: 'driver', number: 'CB-0002', pin: D2.pin }, 'd2')).s, 200);
  assert.match(jar.d1, /^__Host-kt_driver=/);
  const l = await call('GET', '/api/admin/drivers', null, 'admin'); assert.ok(!JSON.stringify(l.d).match(/pin|salt/));
});
test('access is separated', async () => {
  for (const p of ['/api/admin/bookings?from=2026-01-01&to=2027-01-01', '/api/admin/drivers', '/api/admin/fares', '/api/admin/export.csv?from=2026-01-01&to=2027-01-01']) { assert.equal((await call('GET', p)).s, 401); assert.equal((await call('GET', p, null, 'd1')).s, 401); }
  assert.equal((await call('GET', '/api/admin/drivers', null, null, { cookie: jar.d1.replace('_driver', '_admin') })).s, 401);
  assert.equal((await call('GET', '/api/driver/jobs')).s, 401);
  assert.equal((await call('POST', '/api/bookings', bk(), null, { origin: 'https://evil.com' })).s, 403);
  assert.equal((await call('POST', '/api/bookings', bk(), null, { 'content-type': 'text/plain' })).s, 415);
});
test('customer booking, price and duplicates', async () => {
  const o = bk(), a = await call('POST', '/api/bookings', o); assert.equal(a.s, 201); assert.equal(a.d.price_cents, 3500);
  const b = await call('POST', '/api/bookings', o); assert.equal(b.d.code, a.d.code);
  const o2 = bk(), [x, y] = await Promise.all([call('POST', '/api/bookings', o2), call('POST', '/api/bookings', o2)]); assert.equal(x.d.code, y.d.code); 
  const c = await pub({ price_cents: 1, status: 'confirmed', driver_id: 1, source: 'admin' }); const r = await find(c.d.code); assert.equal(r.price_cents, 3500); assert.equal(r.status, 'pending'); assert.equal(r.driver_id, null); assert.equal(r.source, 'customer');
});
test('validation', async () => {
  const e = async (o, x) => assert.equal((await pub(o)).d.error, x, x);
  await e({ flight: '' }, 'flight_required'); await e({ flight: '!!' }, 'invalid_flight'); await e({ phone: '01012345678' }, 'invalid_phone'); await e({ email: 'x' }, 'invalid_email'); await e({ pickup_date: '2027-02-30' }, 'invalid_date'); await e({ pickup_time: '24:00' }, 'invalid_time');
  await e({ pickup_date: day(-1) }, 'time_passed'); { const x = new Date((hawaiiNowMin() + 60) * 60000).toISOString(); await e({ pickup_date: x.slice(0, 10), pickup_time: x.slice(11, 16) }, 'too_soon'); } await e({ pickup_time: '01:00' }, 'time_blocked'); await e({ pickup_time: '03:50' }, 'time_blocked'); await e({ pickup_date: day(400) }, 'too_far_ahead'); await e({ to_zone: 'mars' }, 'to_area_required'); await e({ to_zone: 'kahala' }, 'to_area_mismatch'); await e({ passengers: 1.5 }, 'invalid_passengers'); await e({ infant: 2, booster: 1 }, 'too_many_seats'); await e({ name: ' ' }, 'name_required'); await e({ website: 'x' }, 'invalid_request');
  await e({ trip: 'round_trip', return_date: day(4), return_time: '10:00' }, 'return_before_pickup');
});
test('fares never guessed', async () => {
  const q = async o => (await call('POST', '/api/quote', bk(o))).d;
  assert.equal((await q({ from_zone: 'waikiki', to_zone: 'haleiwa_town', from_text: 'x', to_text: 'y' })).reason, 'no_fare');
  assert.equal((await q({ to_zone: 'ko_olina', to_text: 'Aulani' })).cents, 7000);
  assert.equal((await q({ from_zone: 'ko_olina', from_text: 'Aulani', to_zone: 'airport', to_text: 'HNL' })).cents, 7000);
  assert.equal((await q({ to_zone: 'north_shore', to_text: 'Turtle Bay Golf Course (Palmer Course)' })).reason, 'check_fare');
  assert.equal((await q({ to_zone: 'ko_olina', to_text: 'Aulani', trip: 'round_trip', return_time: '10:00' })).cents, null);
  assert.equal((await q({ from_zone: 'waikiki', from_text: 'a', to_zone: 'ko_olina', to_text: 'b', trip: 'round_trip', return_time: '10:00' })).cents, 16000);
});
test('round trip makes two linked jobs', async () => {
  const a = await pub({ from_zone: 'waikiki', from_text: 'a', to_zone: 'ko_olina', to_text: 'b', trip: 'round_trip', return_date: day(7), return_time: '10:00' }); assert.equal(a.d.price_cents, 16000);
  const r = await find(a.d.code + '-R'); assert.equal(r.from_zone, 'ko_olina'); assert.equal(r.price_cents, 0); assert.equal(r.price_reason, 'on_outbound'); assert.equal(r.pickup_date, day(7));
  assert.equal((await call('POST', '/api/lookup', { code: a.d.code, last4: '0123' })).d.bookings.length, 2);
});
test('driver books, office assigns, driver works the job', async () => {
  const a = await call('POST', '/api/driver/bookings', bk({ email: '', flight: '', pickup_date: day(9) }), 'd1'); assert.equal(a.s, 201);
  let b = await find(a.d.code); assert.equal(b.source, 'driver'); assert.equal(b.by_number, 'CB-0001');
  assert.equal((await call('GET', '/api/driver/jobs', null, 'd1')).d.sent.length, 1); assert.equal((await call('GET', '/api/driver/jobs', null, 'd2')).d.sent.length, 0);
  assert.equal((await patch(a.d.code, { driver_id: D2.id })).s, 200); b = await find(a.d.code); assert.equal(b.status, 'confirmed');
  const act = (w, x) => call('POST', '/api/driver/jobs/' + b.id, { action: x }, w);
  assert.equal((await act('d1', 'accept')).s, 404); assert.equal((await act('d2', 'completed')).s, 409); assert.equal((await act('d2', 'constructor')).d.error, 'invalid_action');
  assert.equal((await act('d2', 'accept')).s, 200); assert.equal((await act('d2', 'on_the_way')).s, 200); assert.equal((await act('d2', 'arrived')).s, 200); assert.equal((await act('d2', 'no_show')).d.error, 'wait_10_minutes');
  const lk = (await call('POST', '/api/lookup', { code: a.d.code, last4: '0123' })).d.bookings[0]; assert.equal(lk.driver.name, 'Bravo'); assert.ok(!('phone' in lk));
  assert.equal((await act('d2', 'picked_up')).s, 200); assert.equal((await act('d2', 'completed')).s, 200); assert.equal((await find(a.d.code)).status, 'completed');
  assert.ok((await call('GET', `/api/admin/bookings/${b.id}/events`, null, 'admin')).d.events.length >= 7);
});
test('no-show after 10 minutes, decline returns the job', async () => {
  const past = new Date((hawaiiNowMin() - 11) * 60000).toISOString(), a = await call('POST', '/api/admin/bookings', bk({ pickup_date: past.slice(0, 10), pickup_time: past.slice(11, 16) }), 'admin');
  await patch(a.d.code, { driver_id: D1.id }); const b = await find(a.d.code), act = x => call('POST', '/api/driver/jobs/' + b.id, { action: x }, 'd1');
  await act('accept'); await act('on_the_way'); await act('arrived'); assert.equal((await act('no_show')).s, 200);
  const c = await pub({ pickup_date: day(20) }); await patch(c.d.code, { driver_id: D1.id }); const e = await find(c.d.code);
  assert.equal((await call('POST', '/api/driver/jobs/' + e.id, { action: 'decline' }, 'd1')).s, 200); assert.equal((await find(c.d.code)).driver_id, null);
});
test('office guards', async () => {
  const a = await pub({ from_zone: 'waikiki', to_zone: 'haleiwa_town', from_text: 'x', to_text: 'y', pickup_date: day(30) }); assert.equal(a.d.price_cents, null);
  assert.equal((await patch(a.d.code, { driver_id: D1.id })).d.error, 'price_required'); assert.equal((await patch(a.d.code, { status: 'confirmed' })).d.error, 'price_required');
  assert.equal((await patch(a.d.code, { price: 140, driver_id: D1.id })).s, 200);
  const c = await pub({ pickup_date: day(30), pickup_time: '15:20' }); const bz = await patch(c.d.code, { driver_id: D1.id }); assert.equal(bz.s, 409); assert.equal(bz.d.conflicts[0].code, a.d.code); assert.equal((await patch(c.d.code, { driver_id: D1.id, force: true })).s, 200);
  const b = await find(c.d.code); assert.equal((await call('PATCH', '/api/admin/bookings/' + b.id, { version: b.version - 1, price: 1 }, 'admin')).d.error, 'changed_elsewhere');
  assert.equal((await patch(c.d.code, { price: -5 })).d.error, 'invalid_price'); assert.equal((await patch(c.d.code, { status: 'hacked' })).d.error, 'invalid_status');
  assert.equal((await call('PATCH', '/api/admin/drivers/' + D1.id, { active: false }, 'admin')).d.error, 'driver_has_jobs');
});
test('delete, restore, erase', async () => {
  const a = await pub({ from_zone: 'waikiki', from_text: 'a', to_zone: 'ko_olina', to_text: 'b', trip: 'round_trip', pickup_date: day(50), return_date: day(52), return_time: '10:00' }), c = a.d.code;
  await patch(c, { driver_id: D1.id }); const b = await find(c), op = (x, w = 'admin') => call('POST', `/api/admin/bookings/${b.id}/${x}`, {}, w);
  assert.equal((await op('delete', 'd1')).s, 401); assert.equal((await op('restore')).s, 409); assert.equal((await op('erase')).s, 409);
  const w0 = (await adm()).waiting; assert.equal((await op('delete')).s, 200); assert.equal((await op('delete')).s, 409); assert.equal((await adm()).waiting, w0 - 1);
  assert.equal(await find(c), undefined); assert.equal(await find(c + '-R'), undefined); assert.equal((await call('POST', '/api/lookup', { code: c, last4: '0123' }, null, { 'cf-connecting-ip': '9.9.9.9' })).s, 404);
  assert.ok(!(await call('GET', '/api/driver/jobs', null, 'd1')).d.jobs.some(j => j.code === c)); assert.equal((await call('POST', '/api/driver/jobs/' + b.id, { action: 'accept' }, 'd1')).s, 404);
  assert.equal((await call('PATCH', '/api/admin/bookings/' + b.id, { version: b.version + 1, price: 1 }, 'admin')).s, 404);
  const tr = async () => (await call('GET', '/api/admin/bookings?from=2020-01-01&to=2099-12-31&trash=1', null, 'admin')).d.bookings; assert.equal((await tr()).length, 2);
  assert.equal((await op('restore')).s, 200); const x = await find(c); assert.equal(x.status, 'pending'); assert.equal(x.driver_id, null); assert.ok(await find(c + '-R'));
  await op('delete'); assert.equal((await op('erase')).s, 200); assert.equal((await tr()).length, 0); assert.equal((await op('restore')).s, 409);
  const n1 = await pub({ pickup_date: day(60) }); assert.ok((await find(n1.d.code)).id > b.id);
});
test('delete a driver', async () => {
  const mk = () => call('POST', '/api/admin/drivers', { number: 'CB-0099', name: 'Gone', phone: '+18085550009' }, 'admin'); const d = (await mk()).d; await call('POST', '/api/login', { number: 'CB-0099', pin: d.pin }, 'd9');
  const b = await pub({ pickup_date: day(70) }); await patch(b.d.code, { driver_id: d.id }); assert.equal((await call('POST', `/api/admin/drivers/${d.id}/delete`, {}, 'admin')).d.error, 'driver_has_jobs');
  await patch(b.d.code, { status: 'completed' }); assert.equal((await call('POST', `/api/admin/drivers/${d.id}/delete`, {}, 'admin')).s, 200);
  assert.equal((await call('GET', '/api/driver/me', null, 'd9')).s, 401); assert.equal((await call('POST', '/api/login', { number: 'CB-0099', pin: d.pin })).s, 401); assert.equal((await call('POST', '/api/login', { number: `CB-0099~${d.id}`, pin: d.pin })).s, 401);
  const x = await find(b.d.code); assert.equal(x.driver_number, 'CB-0099'); assert.equal(x.driver_phone, ''); assert.equal((await mk()).s, 201);
  assert.equal((await patch(b.d.code, { status: 'confirmed' })).s, 200);
});
test('voice endpoint', async () => {
  const wav = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(420000)]).toString('base64'), v = async (o = {}, h = {}) => { const r = await fetch(`${B}/api/transcribe?lang=${o.lang || 'ko'}`, { method: 'POST', headers: { origin: B, 'content-type': 'text/plain', ...h }, body: o.wav || wav }); return { s: r.status, d: await r.json() }; };
  const a = await v(); assert.equal(a.s, 200, JSON.stringify(a.d)); assert.match(a.d.text, /공항에서/); assert.equal((await v({ lang: 'ja' })).d.text, ''); assert.equal((await v({ lang: 'en' })).d.error, 'voice_unavailable');
  assert.equal((await v({ lang: 'constructor' })).s, 400); assert.equal((await v({ wav: 'AAAA' })).s, 400); assert.equal((await v({}, { origin: 'https://evil.com' })).s, 403); assert.equal((await v({ wav: 'UklGR' + 'A'.repeat(700001) })).s, 413);
  assert.equal((await call('POST', '/api/voice-problem', { code: 'denied', why: 'NotAllowedError', lang: 'ko', app: true })).s, 200);
  let s; for (let i = 0; i < 32; i++) s = (await v({}, { 'cf-connecting-ip': '7.7.7.7' })).s; assert.equal(s, 429);
});
test('csv is safe', async () => { await call('POST', '/api/admin/bookings', bk({ name: '=HYPERLINK("x")' }), 'admin'); const c = (await call('GET', `/api/admin/export.csv?from=${day(-3)}&to=${day(60)}`, null, 'admin')).d; assert.ok(c.includes(`"'=HYPERLINK(""x"")"`)); assert.ok(c.includes(`"'+1808`)); });
test('fares and settings', async () => {
  const p = v => call('PUT', '/api/admin/fares', { a: 'waikiki', b: 'haleiwa_town', service: 'economy_one_way', price: v }, 'admin'); assert.equal((await p(140)).s, 200);
  assert.equal((await call('POST', '/api/quote', bk({ from_zone: 'haleiwa_town', from_text: 'q', to_text: 'z' }))).d.cents, 14000); assert.equal((await p(0)).d.error, 'invalid_price'); assert.equal((await p(null)).s, 200);
  assert.equal((await call('PUT', '/api/admin/settings', { lead_hours: 3, block_from: '', block_to: '', infant: 12, booster: 6.5, late: 15 }, 'admin')).s, 200); assert.equal((await call('GET', '/api/meta')).d.settings.lead_hours, 3);
  assert.equal((await call('POST', '/api/quote', bk({ infant: 1, booster: 1, pickup_time: '23:00' }))).d.cents, 3500 + 1200 + 650 + 1500);
  assert.equal((await call('PUT', '/api/admin/settings', { lead_hours: 2, block_from: '', block_to: '', infant: -1, booster: 5, late: 10 }, 'admin')).d.error, 'invalid_price');
  assert.equal((await call('PUT', '/api/admin/settings', { lead_hours: 2, block_from: '01:00', block_to: '03:50', infant: 10, booster: 5, late: 10 }, 'admin')).s, 200);
  const tb = bk({ to_zone: 'north_shore', to_text: 'Turtle Bay Golf Course (Palmer Course)' }); assert.equal((await call('POST', '/api/quote', tb)).d.reason, 'check_fare');
  const before = (await call('POST', '/api/admin/bookings', bk({ to_zone: 'north_shore', to_text: 'x' }), 'admin')).d; assert.equal(before.price_cents, 14000);
  assert.equal((await call('PUT', '/api/admin/fares', { a: 'north_shore', b: 'airport', service: 'economy_one_way', price: 150 }, 'admin')).s, 200); assert.equal((await call('POST', '/api/quote', tb)).d.cents, 15000); assert.equal((await find(before.code)).price_cents, 14000);
  assert.equal((await call('PUT', '/api/admin/fares', { a: 'north_shore', b: 'airport', service: 'economy_one_way', price: 1 }, 'd1')).s, 401); assert.equal((await call('GET', '/api/admin/fares', null, 'admin')).d.review.length, 15);
});
test('PIN reset ends sessions; lockout; rate limits', async () => {
  const r = await call('POST', `/api/admin/drivers/${D2.id}/pin`, {}, 'admin'); assert.equal((await call('GET', '/api/driver/me', null, 'd2')).s, 401); assert.equal((await call('POST', '/api/login', { number: 'CB-0002', pin: D2.pin })).s, 401); assert.equal((await call('POST', '/api/login', { number: 'CB-0002', pin: r.d.pin }, 'd2')).s, 200);
  let s; for (let i = 0; i < 8; i++) s = (await call('POST', '/api/login', { number: 'CB-0002', pin: '000000' })).s; assert.equal(s, 429);
  const old = jar.d2; await call('POST', '/api/logout', { role: 'driver' }, 'd2'); assert.equal((await call('GET', '/api/driver/me', null, null, { cookie: old })).s, 401);
  for (let i = 0; i < 25; i++) s = (await call('POST', '/api/lookup', { code: 'KTAAAAAA', last4: '1111' })).s; assert.equal(s, 429);
});
test('pages and headers', async () => { for (const p of ['/', '/driver', '/admin', '/app.css', '/common.js', '/voice.js', '/sw.js', '/icon-512.png', '/logo.webp', '/driver-192.png', '/admin-512.png', '/admin.webmanifest', '/driver.webmanifest']) { const r = await fetch(B + p); assert.equal(r.status, 200, p); assert.match(r.headers.get('content-security-policy'), /script-src 'self'/); } assert.equal((await fetch(B + '/constructor')).status, 404); });
