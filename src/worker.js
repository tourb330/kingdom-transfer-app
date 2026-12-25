import zones from '../data/zones.json';
import places from '../data/places.json';
import review from '../data/review.json';
import indexHtml from '../web/index.html';
import driverHtml from '../web/driver.html';
import adminHtml from '../web/admin.html';
import css from '../web/app.css';
import commonJs from '../web/common.js?raw';
import voiceJs from '../web/voice.js?raw';
import indexJs from '../web/index.js?raw';
import driverJs from '../web/driver.js?raw';
import adminJs from '../web/admin.js?raw';
import swJs from '../web/sw.js?raw';
import icon192 from '../web/icon-192.png';
import icon512 from '../web/icon-512.png';
import logo from '../web/logo.webp';
import driver192 from '../web/driver-192.png';
import driver512 from '../web/driver-512.png';
import admin192 from '../web/admin-192.png';
import admin512 from '../web/admin-512.png';
import { hawaiiNowMin, toMin, validDate, validTime, quote, SERVICES } from './rules.js';
import { sendPush, allowedEndpoint } from './push.js';

const ZONE = new Set(zones.map(z => z.key));
const PLACE = new Map(places.map(p => [p[0].toLowerCase(), p]));
const LANGS = ['en', 'ko', 'ja', 'zh', 'es'];
const OPEN = ['pending', 'confirmed', 'accepted', 'on_the_way', 'arrived', 'picked_up'];
const STATUSES = [...OPEN, 'completed', 'cancelled', 'no_show'];
const DEFAULTS = { lead_hours: 2, block_from: '01:00', block_to: '03:50', infant_cents: 1000, booster_cents: 500, late_cents: 1000 };
const DAY = 86400000;

class Bad extends Error { constructor(code, status = 400, extra) { super(code); this.status = status; this.extra = extra; } }
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const rnd = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
async function mac(env, s) {
  if (!env.PEPPER || env.PEPPER.length < 32) throw new Bad('server_not_configured', 500);
  const k = await crypto.subtle.importKey('raw', enc.encode(env.PEPPER), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(s)));
}
function same(a, b) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }

const SEC = {
  'x-content-type-options': 'nosniff', 'referrer-policy': 'same-origin', 'x-frame-options': 'DENY',
  'strict-transport-security': 'max-age=31536000',
  'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; media-src blob:; manifest-src 'self'; worker-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
};
const json = (o, status = 200, h = {}) => new Response(JSON.stringify(o), { status, headers: { 'x-kt-build': BUILD, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...SEC, ...h } });
const file = (body, type, cache = 'no-cache') => new Response(body, { headers: { 'content-type': type, 'cache-control': cache, ...SEC } });

const text = (v, max, req, code) => {
  if (v === undefined || v === null) v = '';
  if (typeof v !== 'string') throw new Bad(code || 'invalid_text');
  v = v.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, ' ').trim();
  if (req && !v) throw new Bad(code || 'missing_field');
  if (v.length > max) throw new Bad(code || 'too_long');
  return v;
};
const int = (v, lo, hi, code) => { if (!Number.isInteger(v) || v < lo || v > hi) throw new Bad(code); return v; };
const cents = v => { if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > 10000) throw new Bad('invalid_price'); return Math.round(v * 100); };

async function limit(env, k, max, ms) {
  const now = Date.now();
  const r = await env.DB.prepare('INSERT INTO rate(k,n,reset) VALUES(?1,1,?2) ON CONFLICT(k) DO UPDATE SET n=CASE WHEN reset<?3 THEN 1 ELSE n+1 END, reset=CASE WHEN reset<?3 THEN ?2 ELSE reset END RETURNING n').bind(k, now + ms, now).first();
  if (r.n > max) throw new Bad('too_many_attempts', 429);
}
const clearLimit = (env, k) => env.DB.prepare('DELETE FROM rate WHERE k=?').bind(k).run();

async function settings(env) {
  const { results } = await env.DB.prepare('SELECT k,v FROM settings').all();
  const s = { ...DEFAULTS };
  for (const r of results) if (r.k in s) s[r.k] = typeof DEFAULTS[r.k] === 'number' ? Number(r.v) : r.v;
  return s;
}
const cookieName = role => `__Host-kt_${role}`;
async function session(req, env, role) {
  const m = (req.headers.get('cookie') || '').match(new RegExp(`(?:^|; )${cookieName(role)}=([0-9a-f]{64})`));
  if (!m) throw new Bad('login_required', 401);
  const s = await env.DB.prepare('SELECT * FROM sessions WHERE token_hash=? AND role=? AND expires>?').bind(await sha(m[1]), role, Date.now()).first();
  if (!s) throw new Bad('login_required', 401);
  if (role === 'driver') {
    const d = await env.DB.prepare('SELECT id,number,name FROM drivers WHERE id=? AND active=1').bind(s.driver_id).first();
    if (!d) throw new Bad('login_required', 401);
    return { role, driver: d, actor: `driver ${d.number}`, hash: s.token_hash };
  }
  return { role, actor: 'admin', hash: s.token_hash };
}
async function startSession(env, role, driverId, body) {
  const t = rnd(32), days = role === 'driver' ? 30 : 14;
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE expires<?').bind(Date.now()),
    env.DB.prepare('DELETE FROM rate WHERE reset<?').bind(Date.now()),
    env.DB.prepare('INSERT INTO sessions VALUES(?,?,?,?)').bind(await sha(t), role, driverId, Date.now() + days * DAY)]);
  return json(body, 200, { 'set-cookie': `${cookieName(role)}=${t}; Path=/; Max-Age=${days * 86400}; HttpOnly; Secure; SameSite=Lax` });
}
const event = (env, id, actor, action, detail = '') => env.DB.prepare('INSERT INTO events(booking_id,at,actor,action,detail) VALUES(?,?,?,?,?)').bind(id, Date.now(), actor, action, detail);
function notify(env, ctx, role, driverId) {
  ctx.waitUntil((async () => {
    const q = role === 'admin' ? env.DB.prepare("SELECT endpoint FROM push_subs WHERE role='admin'") : env.DB.prepare("SELECT endpoint FROM push_subs WHERE role='driver' AND driver_id=?").bind(driverId);
    for (const { endpoint } of (await q.all()).results.slice(0, 20)) {
      try { if (await sendPush(env, endpoint) === 'gone') await env.DB.prepare('DELETE FROM push_subs WHERE endpoint=?').bind(endpoint).run(); } catch (e) { console.error('push failed', e.message); }
    }
  })());
}

function place(o, side) {
  const zone = o[`${side}_zone`];
  if (!ZONE.has(zone)) throw new Bad(`${side}_area_required`);
  const t = text(o[`${side}_text`], 200, true, `${side}_place_required`);
  const p = PLACE.get(t.toLowerCase());
  if (p && p[1] !== zone) throw new Bad(`${side}_area_mismatch`);
  return { zone, text: t, clash: p ? p[2] : [] };
}
function party(o) {
  return {
    vehicles: int(o.vehicles, 1, 4, 'invalid_vehicles'), passengers: int(o.passengers, 1, 24, 'invalid_passengers'),
    bags: int(o.bags, 0, 40, 'invalid_bags'), infant: int(o.infant, 0, 6, 'invalid_seats'), booster: int(o.booster, 0, 6, 'invalid_seats'),
  };
}
async function priceFor(env, o) {
  const from = place(o, 'from'), to = place(o, 'to');
  if (!['economy', 'premium', 'vip'].includes(o.tier)) throw new Bad('invalid_service');
  if (!['one_way', 'round_trip'].includes(o.trip)) throw new Bad('invalid_trip');
  if (!validTime(o.pickup_time)) throw new Bad('invalid_time');
  if (o.trip === 'round_trip' && !validTime(o.return_time)) throw new Bad('invalid_return_time');
  const pt = party(o);
  if (pt.infant + pt.booster > pt.passengers) throw new Bad('too_many_seats');
  const [a, b] = [from.zone, to.zone].sort();
  const f = await env.DB.prepare('SELECT cents,confirmed FROM fares WHERE a=? AND b=? AND service=?').bind(a, b, `${o.tier}_${o.trip}`).first();
  const s = await settings(env);
  // A fare the office saved itself outranks the old per-place price list.
  const clash = !(f && f.confirmed) && (from.clash.includes(to.zone) || to.clash.includes(from.zone));
  return { from, to, pt, q: quote({ base: f ? f.cents : null, clash, ...pt, fees: { infant: s.infant_cents, booster: s.booster_cents, late: s.late_cents }, times: [o.pickup_time, ...(o.trip === 'round_trip' ? [o.return_time] : [])] }) };
}

async function createBooking(req, env, ctx, o, who) {
  const isPublic = who.role === 'customer';
  if (typeof o.idem !== 'string' || !/^[0-9a-f-]{16,64}$/.test(o.idem)) throw new Bad('invalid_request');
  const idem = `${who.actor}:${o.idem}`;
  const dup = await env.DB.prepare('SELECT code,price_cents,status FROM bookings WHERE idem=?').bind(idem).first();
  if (dup) return json({ code: dup.code, price_cents: dup.price_cents, status: dup.status });
  const name = text(o.name, 100, true, 'name_required');
  const phone = text(o.phone, 20, true, 'phone_required').replace(/[\s().-]/g, '');
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) throw new Bad('invalid_phone');
  const email = text(o.email, 200, isPublic, 'email_required');
  if (email && !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(email)) throw new Bad('invalid_email');
  const { from, to, pt, q } = await priceFor(env, o);
  if (from.zone === to.zone && from.text.toLowerCase() === to.text.toLowerCase()) throw new Bad('same_place');
  if (!validDate(o.pickup_date)) throw new Bad('invalid_date');
  const rt = o.trip === 'round_trip', airline = text(o.airline, 60), flight = text(o.flight, 12).toUpperCase().replace(/\s/g, '');
  if (from.zone === 'airport' && !flight && isPublic) throw new Bad('flight_required');
  if (flight && !/^[A-Z0-9]{2,3}\d{1,4}[A-Z]?$/.test(flight)) throw new Bad('invalid_flight');
  const rflight = text(o.return_flight, 12).toUpperCase().replace(/\s/g, '');
  if (rflight && !/^[A-Z0-9]{2,3}\d{1,4}[A-Z]?$/.test(rflight)) throw new Bad('invalid_flight');
  const m1 = toMin(o.pickup_date, o.pickup_time), now = hawaiiNowMin();
  let m2 = null;
  if (rt) {
    if (!validDate(o.return_date)) throw new Bad('invalid_return_date');
    m2 = toMin(o.return_date, o.return_time);
    if (m2 <= m1) throw new Bad('return_before_pickup');
  }
  if (m1 > now + 366 * 1440 || (m2 && m2 > now + 366 * 1440)) throw new Bad('too_far_ahead');
  if (who.role !== 'admin' && m1 <= now) throw new Bad('time_passed');
  if (isPublic) {
    const s = await settings(env);
    if (m1 < now + s.lead_hours * 60) throw new Bad('too_soon');
    for (const t of [o.pickup_time, ...(rt ? [o.return_time] : [])]) if (s.block_from && t >= s.block_from && t <= s.block_to) throw new Bad('time_blocked');
    const ip = req.headers.get('cf-connecting-ip') || 'local';
    await limit(env, `book:${await sha(ip + env.PEPPER)}`, 8, 3600000);
  }
  const lang = LANGS.includes(o.lang) ? o.lang : 'en', notes = text(o.notes, 1000), t = Date.now();
  const code = 'KT' + [...crypto.getRandomValues(new Uint8Array(6))].map(x => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[x % 31]).join('');
  const cols = 'code,idem,parent,created_at,updated_at,source,created_by,name,phone,email,lang,tier,trip,from_zone,from_text,to_zone,to_text,airline,flight,pickup_date,pickup_time,pickup_min,vehicles,passengers,bags,infant,booster,notes,price_cents,price_reason';
  const ins = env.DB.prepare(`INSERT INTO bookings(${cols}) VALUES(${cols.split(',').map(() => '?').join(',')})`);
  const row = (c, i, parent, f, tt, al, fl, d, tm, m, p, r) => ins.bind(c, i, parent, t, t, who.role, who.driver?.id ?? null, name, phone, email, lang, o.tier, o.trip, f.zone, f.text, tt.zone, tt.text, al, fl, d, tm, m, pt.vehicles, pt.passengers, pt.bags, pt.infant, pt.booster, notes, p, r);
  const stm = [row(code, idem, null, from, to, airline, flight, o.pickup_date, o.pickup_time, m1, q.cents, q.reason)];
  // A round trip is two jobs, so each leg can have its own driver and status. The full fare sits on the outbound leg.
  if (rt) stm.push(row(code + '-R', idem + ':R', code, to, from, '', rflight, o.return_date, o.return_time, m2, 0, 'on_outbound'));
  stm.push(env.DB.prepare("INSERT INTO events(booking_id,at,actor,action) SELECT id,?,?,'created' FROM bookings WHERE code IN (?,?)").bind(t, who.actor, code, code + '-R'));
  try { await env.DB.batch(stm); } catch (e) {
    const d = await env.DB.prepare('SELECT code,price_cents,status FROM bookings WHERE idem=?').bind(idem).first();
    if (d) return json({ code: d.code, price_cents: d.price_cents, status: d.status });
    throw e;
  }
  if (who.role !== 'admin') notify(env, ctx, 'admin');
  return json({ code, price_cents: q.cents, price_reason: q.reason, status: 'pending' }, 201);
}

async function busy(env, driverId, min, exceptId) {
  return (await env.DB.prepare(`SELECT code,pickup_date,pickup_time,name FROM bookings WHERE deleted=0 AND driver_id=? AND id<>? AND status IN (${OPEN.map(() => '?').join(',')}) AND pickup_min BETWEEN ? AND ?`).bind(driverId, exceptId, ...OPEN, min - 89, min + 89).all()).results;
}

async function patchBooking(env, ctx, id, o, who) {
  const b = await env.DB.prepare('SELECT * FROM bookings WHERE id=? AND deleted=0').bind(id).first();
  if (!b) throw new Bad('not_found', 404);
  if (o.version !== b.version) throw new Bad('changed_elsewhere', 409);
  const n = { ...b };
  if ('price' in o) { n.price_cents = o.price === null ? null : cents(o.price); n.price_reason = o.price === null ? 'office' : (b.parent && n.price_cents === 0 ? 'on_outbound' : ''); }
  if ('deposit' in o) n.deposit_cents = cents(o.deposit);
  for (const k of ['deposit_paid', 'paid']) if (k in o) n[k] = o[k] ? 1 : 0;
  for (const [k, mx, rq] of [['name', 100, 1], ['from_text', 200, 1], ['to_text', 200, 1], ['airline', 60, 0], ['notes', 1000, 0], ['office_notes', 1000, 0]]) if (k in o) n[k] = text(o[k], mx, rq);
  if ('flight' in o) { n.flight = text(o.flight, 12).toUpperCase().replace(/\s/g, ''); if (n.flight && !/^[A-Z0-9]{2,3}\d{1,4}[A-Z]?$/.test(n.flight)) throw new Bad('invalid_flight'); }
  if ('phone' in o) { n.phone = text(o.phone, 20, true).replace(/[\s().-]/g, ''); if (!/^\+[1-9]\d{7,14}$/.test(n.phone)) throw new Bad('invalid_phone'); }
  if ('pickup_date' in o) { if (!validDate(o.pickup_date)) throw new Bad('invalid_date'); n.pickup_date = o.pickup_date; }
  if ('pickup_time' in o) { if (!validTime(o.pickup_time)) throw new Bad('invalid_time'); n.pickup_time = o.pickup_time; }
  n.pickup_min = toMin(n.pickup_date, n.pickup_time);
  if ('status' in o) { if (!STATUSES.includes(o.status)) throw new Bad('invalid_status'); n.status = o.status; }
  if ('driver_id' in o && o.driver_id !== b.driver_id) {
    if (o.driver_id !== null) {
      if (!Number.isInteger(o.driver_id) || !await env.DB.prepare('SELECT 1 FROM drivers WHERE id=? AND active=1').bind(o.driver_id).first()) throw new Bad('driver_not_found');
    }
    n.driver_id = o.driver_id;
    if (OPEN.includes(n.status) && !('status' in o)) n.status = o.driver_id ? 'confirmed' : (b.status === 'pending' ? 'pending' : 'confirmed');
  }
  if (['accepted', 'on_the_way', 'arrived', 'picked_up'].includes(n.status) && !n.driver_id) throw new Bad('driver_required');
  if (n.price_cents === null && !['pending', 'cancelled', 'no_show'].includes(n.status)) throw new Bad('price_required');
  const moved = n.driver_id !== b.driver_id || n.pickup_min !== b.pickup_min || (OPEN.includes(n.status) && !OPEN.includes(b.status));
  if (n.driver_id && OPEN.includes(n.status) && moved && !o.force) {
    const c = await busy(env, n.driver_id, n.pickup_min, id);
    if (c.length) throw new Bad('driver_busy', 409, { conflicts: c });
  }
  const keys = ['name', 'phone', 'from_text', 'to_text', 'airline', 'flight', 'notes', 'office_notes', 'pickup_date', 'pickup_time', 'pickup_min', 'price_cents', 'price_reason', 'deposit_cents', 'deposit_paid', 'paid', 'driver_id', 'status'];
  const diff = keys.filter(k => n[k] !== b[k]);
  if (!diff.length) return json({ ok: true, version: b.version });
  const detail = diff.filter(k => k !== 'pickup_min' && k !== 'price_reason').map(k => `${k}: ${b[k] ?? '-'} → ${n[k] ?? '-'}`).join(' | ').slice(0, 1500);
  const r = await env.DB.prepare(`UPDATE bookings SET ${diff.map(k => k + '=?').join(',')},version=version+1,updated_at=? WHERE id=? AND version=? AND deleted=0`).bind(...diff.map(k => n[k]), Date.now(), id, b.version).run();
  if (!r.meta.changes) throw new Bad('changed_elsewhere', 409);
  await event(env, id, who.actor, 'updated', detail).run();
  const visible = diff.some(k => !['office_notes', 'price_reason', 'pickup_min'].includes(k));
  if (visible && n.driver_id) notify(env, ctx, 'driver', n.driver_id);
  if (b.driver_id && b.driver_id !== n.driver_id) notify(env, ctx, 'driver', b.driver_id);
  return json({ ok: true, version: b.version + 1 });
}

const FLOW = { accept: [['confirmed'], 'accepted'], decline: [['confirmed', 'accepted'], 'confirmed'], on_the_way: [['accepted'], 'on_the_way'], arrived: [['on_the_way'], 'arrived'], picked_up: [['arrived'], 'picked_up'], completed: [['picked_up'], 'completed'], no_show: [['arrived'], 'no_show'] };
async function driverAction(env, ctx, id, o, who) {
  const f = Object.hasOwn(FLOW, o.action) ? FLOW[o.action] : null;
  if (!f) throw new Bad('invalid_action');
  const b = await env.DB.prepare('SELECT * FROM bookings WHERE id=? AND driver_id=? AND deleted=0').bind(id, who.driver.id).first();
  if (!b) throw new Bad('not_found', 404);
  if (!f[0].includes(b.status)) throw new Bad('changed_elsewhere', 409);
  if (o.action === 'no_show' && hawaiiNowMin() < b.pickup_min + 10) throw new Bad('wait_10_minutes');
  const r = await env.DB.prepare('UPDATE bookings SET status=?,driver_id=?,version=version+1,updated_at=? WHERE id=? AND version=? AND driver_id=? AND deleted=0').bind(f[1], o.action === 'decline' ? null : who.driver.id, Date.now(), id, b.version, who.driver.id).run();
  if (!r.meta.changes) throw new Bad('changed_elsewhere', 409);
  await event(env, id, who.actor, o.action).run();
  if (['decline', 'no_show', 'accept'].includes(o.action)) notify(env, ctx, 'admin');
  return json({ ok: true });
}

async function driverInput(env, o, cur) {
  const d = {
    number: text(o.number ?? cur?.number, 20, true, 'driver_number_required').toUpperCase(), name: text(o.name ?? cur?.name, 80, true, 'name_required'),
    phone: text(o.phone ?? cur?.phone, 20).replace(/[\s().-]/g, ''), vehicle: text(o.vehicle ?? cur?.vehicle, 80), plate: text(o.plate ?? cur?.plate, 20).toUpperCase(),
  };
  if (!/^[A-Z0-9-]{2,20}$/.test(d.number)) throw new Bad('invalid_driver_number');
  if (d.phone && !/^\+[1-9]\d{7,14}$/.test(d.phone)) throw new Bad('invalid_phone');
  if (await env.DB.prepare('SELECT 1 FROM drivers WHERE number=? AND id<>?').bind(d.number, cur?.id ?? 0).first()) throw new Bad('driver_number_taken');
  return d;
}
function newPin() { let p; do { p = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0'); } while (/^(\d)\1+$/.test(p) || '0123456789 9876543210'.includes(p)); return p; }

const PUBLIC_B = 'b.code,b.name,b.status,b.tier,b.trip,b.from_zone,b.from_text,b.to_zone,b.to_text,b.pickup_date,b.pickup_time,b.pickup_min,b.flight,b.price_cents,b.price_reason';
const csvCell = v => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };

// Place names help the recogniser spell them. The model may repeat this text when it hears nothing, so an echo is dropped.
const HINT = {
  en: 'Oahu airport transfer booking: HNL airport, Waikiki, Ko Olina, Ala Moana, Hyatt Regency Waikiki, Sheraton Waikiki, Hilton Hawaiian Village, Aulani, Halekulani, Hotel Renew, Turtle Bay, Kualoa Ranch, flight HA 456, 2:30 PM, bags, infant seat, booster seat.',
  ja: 'ホノルルの空港送迎の予約です。空港、ワイキキ、コオリナ、アラモアナ、ハイアットリージェンシー、シェラトン・ワイキキ、ヒルトン・ハワイアン・ビレッジ、アウラニ、ハレクラニ、ハワイアン航空456便、午後2時半、荷物、ベビーシート。',
  ko: '호놀룰루 공항 송영 예약입니다. 공항, 와이키키, 코올리나, 알라모아나, 하얏트 리젠시, 쉐라톤 와이키키, 힐튼 하와이안 빌리지, 아울라니, 할레쿨라니, 호텔 리뉴, 터틀베이 리조트, 하와이안항공 456편, 오후 2시 30분, 가방, 유아 카시트.',
};
// The recording arrives as plain base64 text and is passed on untouched, to stay well inside the free plan's CPU limit.
async function transcribe(env, ip, lang, wav) {
  if (!Object.hasOwn(HINT, lang) || !wav.startsWith('UklGR')) throw new Bad('invalid_request');
  await limit(env, `v:${ip}`, 30, 600000); await limit(env, 'v:all', 700, DAY);
  let r;
  try { r = await env.AI.run('@cf/openai/whisper-large-v3-turbo', { audio: wav, language: lang, initial_prompt: HINT[lang], vad_filter: true, condition_on_previous_text: false }); } catch (e) { console.error('voice failed', e.message); throw new Bad('voice_unavailable', 503); }
  const t = String((r && r.text) || '').replace(/\s+/g, ' ').trim().slice(0, 600), bare = x => x.replace(/[\s.,、。]/g, '');
  return json({ text: bare(HINT[lang]).includes(bare(t)) && bare(t).length > 12 ? '' : t });
}

async function api(req, env, ctx, url) {
  const p = url.pathname, m = req.method;
  let o = {};
  if (m !== 'GET') {
    if (req.headers.get('origin') !== url.origin) throw new Bad('bad_origin', 403);
    if (p === '/api/transcribe' && m === 'POST') {
      if (Number(req.headers.get('content-length')) > 700000) throw new Bad('too_long', 413);
      const wav = await req.text(); if (wav.length > 700000) throw new Bad('too_long', 413);
      return transcribe(env, await sha((req.headers.get('cf-connecting-ip') || 'local') + (env.PEPPER || '')), url.searchParams.get('lang') || '', wav);
    }
    if (!(req.headers.get('content-type') || '').startsWith('application/json')) throw new Bad('invalid_request', 415);
    const raw = await req.text();
    if (raw.length > 20000) throw new Bad('too_long', 413);
    try { o = JSON.parse(raw); } catch { throw new Bad('invalid_request'); }
    if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Bad('invalid_request');
  }
  const ip = await sha((req.headers.get('cf-connecting-ip') || 'local') + (env.PEPPER || ''));
  const R = `${m} ${p}`;

  if (R === 'GET /api/version') return json({ build: BUILD });
  if (R === 'GET /api/meta') return json({ zones, places: places.map(x => [x[0], x[1]]), settings: await settings(env), today: new Date(hawaiiNowMin() * 60000).toISOString().slice(0, 10) });
  if (R === 'POST /api/quote') { const { q } = await priceFor(env, o); return json(q); }
  if (R === 'POST /api/bookings') { if (o.website) throw new Bad('invalid_request'); return createBooking(req, env, ctx, o, { role: 'customer', actor: 'customer' }); }
  if (R === 'POST /api/lookup') {
    await limit(env, `look:${ip}`, 20, 900000);
    const code = text(o.code, 12, true).toUpperCase(), last = text(o.last4, 4, true);
    const { results } = await env.DB.prepare(`SELECT ${PUBLIC_B},b.phone,d.name AS dn,d.phone AS dp,d.vehicle AS dv,d.plate AS dl FROM bookings b LEFT JOIN drivers d ON d.id=b.driver_id WHERE b.deleted=0 AND (b.code=?1 OR b.parent=?1) ORDER BY b.pickup_min`).bind(code).all();
    if (!results.length || !results[0].phone.endsWith(last) || last.length !== 4) throw new Bad('not_found', 404);
    const now = hawaiiNowMin();
    return json({ bookings: results.map(({ phone, dn, dp, dv, dl, pickup_min, ...b }) => ({ ...b, driver: dn && ['confirmed', 'accepted', 'on_the_way', 'arrived', 'picked_up'].includes(b.status) && (now >= pickup_min - 60 || ['on_the_way', 'arrived'].includes(b.status)) ? { name: dn, phone: dp, vehicle: dv, plate: dl } : null })) });
  }
  if (R === 'POST /api/voice-problem') { await limit(env, `vp:${ip}`, 20, 600000); console.log('voice problem', JSON.stringify({ code: text(o.code, 40), why: text(o.why, 120), lang: text(o.lang, 5), app: !!o.app, ua: (req.headers.get('user-agent') || '').slice(0, 200) })); return json({ ok: true }); }
  if (R === 'GET /api/setup') return json({ needed: !await env.DB.prepare('SELECT 1 FROM admin').first() });
  if (R === 'POST /api/setup') {
    await limit(env, `setup:${ip}`, 10, 900000);
    if (await env.DB.prepare('SELECT 1 FROM admin').first()) throw new Bad('already_set_up', 409);
    if (!env.SETUP_CODE || !same(await sha(text(o.setup_code, 100, true)), await sha(env.SETUP_CODE))) throw new Bad('wrong_login', 401);
    if (typeof o.password !== 'string' || o.password.length < 10 || o.password.length > 200) throw new Bad('password_too_short');
    const salt = rnd(16);
    const r = await env.DB.prepare('INSERT OR IGNORE INTO admin VALUES(1,?,?)').bind(await mac(env, salt + o.password), salt).run();
    if (!r.meta.changes) throw new Bad('already_set_up', 409);
    return startSession(env, 'admin', null, { ok: true });
  }
  if (R === 'POST /api/login') {
    if (o.role === 'admin') {
      await limit(env, `la:${ip}`, 8, 900000); await limit(env, 'la:all', 60, 900000);
      const a = await env.DB.prepare('SELECT * FROM admin').first();
      const h = await mac(env, (a?.salt || 'x') + String(o.password ?? '').slice(0, 200));
      if (!a || !same(h, a.hash)) throw new Bad('wrong_login', 401);
      await clearLimit(env, `la:${ip}`);
      return startSession(env, 'admin', null, { ok: true });
    }
    const num = text(o.number, 20, true, 'wrong_login').toUpperCase();
    await limit(env, `ld:${num}:${ip}`, 6, 900000); await limit(env, `ld:${num}`, 30, 900000); await limit(env, `ldi:${ip}`, 40, 900000);
    const d = await env.DB.prepare('SELECT * FROM drivers WHERE number=? AND active=1').bind(num).first();
    const h = await mac(env, (d?.salt || 'x') + String(o.pin ?? '').slice(0, 20));
    if (!d || !same(h, d.pin_hash)) throw new Bad('wrong_login', 401);
    await clearLimit(env, `ld:${num}:${ip}`);
    return startSession(env, 'driver', d.id, { ok: true });
  }
  if (R === 'POST /api/logout') {
    const role = o.role === 'admin' ? 'admin' : 'driver';
    try { const s = await session(req, env, role); await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(s.hash).run(); } catch (e) { if (!(e instanceof Bad)) throw e; }
    if (typeof o.endpoint === 'string') await env.DB.prepare('DELETE FROM push_subs WHERE endpoint=? AND role=?').bind(o.endpoint, role).run();
    return json({ ok: true }, 200, { 'set-cookie': `${cookieName(role)}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax` });
  }
  if (R === 'GET /api/push/key') return json({ key: env.VAPID_PUBLIC || null });
  if (R === 'POST /api/push/subscribe') {
    const s = await session(req, env, o.role === 'admin' ? 'admin' : 'driver');
    if (!allowedEndpoint(o.endpoint)) throw new Bad('invalid_request');
    await env.DB.prepare('INSERT INTO push_subs VALUES(?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET role=excluded.role,driver_id=excluded.driver_id').bind(o.endpoint, s.role, s.driver?.id ?? null, Date.now()).run();
    return json({ ok: true });
  }

  if (p.startsWith('/api/driver/')) {
    const who = await session(req, env, 'driver');
    if (R === 'GET /api/driver/me') return json(who.driver);
    if (R === 'POST /api/driver/bookings') return createBooking(req, env, ctx, o, who);
    if (R === 'GET /api/driver/jobs') {
      const now = hawaiiNowMin(), since = now - 7 * 1440;
      const jobs = (await env.DB.prepare(`SELECT b.id,${PUBLIC_B},b.phone,b.lang,b.airline,b.vehicles,b.passengers,b.bags,b.infant,b.booster,b.notes,b.paid,b.deposit_cents,b.deposit_paid FROM bookings b WHERE b.deleted=0 AND b.driver_id=? AND b.pickup_min>? AND b.status<>'pending' ORDER BY b.pickup_min LIMIT 200`).bind(who.driver.id, since).all()).results;
      const sent = (await env.DB.prepare(`SELECT ${PUBLIC_B},b.phone,b.driver_id=?1 AS mine FROM bookings b WHERE b.deleted=0 AND b.created_by=?1 AND b.pickup_min>?2 ORDER BY b.pickup_min LIMIT 200`).bind(who.driver.id, since).all()).results;
      return json({ jobs, sent, now });
    }
    const a = p.match(/^\/api\/driver\/jobs\/(\d+)$/);
    if (a && m === 'POST') return driverAction(env, ctx, Number(a[1]), o, who);
  }

  if (p.startsWith('/api/admin/')) {
    const who = await session(req, env, 'admin');
    if (R === 'GET /api/admin/bookings' || R === 'GET /api/admin/export.csv') {
      const from = url.searchParams.get('from'), to = url.searchParams.get('to');
      if (!validDate(from) || !validDate(to)) throw new Bad('invalid_date');
      const csv = p.endsWith('csv'), trash = !csv && url.searchParams.get('trash') === '1';
      const { results } = await env.DB.prepare(`SELECT b.*,d.number AS driver_number,d.name AS driver_name,d.phone AS driver_phone,d.vehicle AS driver_vehicle,d.plate AS driver_plate,c.number AS by_number,c.name AS by_name FROM bookings b LEFT JOIN drivers d ON d.id=b.driver_id LEFT JOIN drivers c ON c.id=b.created_by WHERE b.deleted=${trash ? 1 : 0} AND b.pickup_min>=? AND b.pickup_min<? ORDER BY b.pickup_min LIMIT ${csv ? 5000 : 500}`).bind(toMin(from, '00:00'), toMin(to, '00:00') + 1440).all();
      for (const b of results) for (const k of ['driver_number', 'by_number']) if (b[k]) b[k] = b[k].replace(/~\d+$/, '');
      if (!csv) {
        const w = await env.DB.prepare("SELECT COUNT(*) n, MAX(id) latest FROM bookings WHERE deleted=0 AND status='pending'").first();
        const late = await env.DB.prepare("SELECT COUNT(*) n FROM bookings WHERE deleted=0 AND status='pending' AND (pickup_min<? OR pickup_min>=?)").bind(toMin(from, '00:00'), toMin(to, '00:00') + 1440).first();
        return json({ bookings: results.map(({ idem, ...b }) => b), waiting: w.n, waiting_elsewhere: late.n, latest: w.latest || 0, truncated: results.length === 500 });
      }
      const head = ['code', 'status', 'pickup_date', 'pickup_time', 'name', 'phone', 'email', 'tier', 'trip', 'from_text', 'to_text', 'flight', 'passengers', 'bags', 'infant', 'booster', 'price', 'paid', 'deposit', 'deposit_paid', 'driver_number', 'driver_name', 'source', 'by_number', 'notes', 'office_notes'];
      const body = [head.join(','), ...results.map(b => head.map(k => csvCell(k === 'price' ? (b.price_cents === null ? '' : b.price_cents / 100) : k === 'deposit' ? b.deposit_cents / 100 : b[k])).join(','))].join('\r\n');
      return new Response('\ufeff' + body, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="kingdom-bookings-${from}-${to}.csv"`, 'cache-control': 'no-store', ...SEC } });
    }
    if (R === 'POST /api/admin/bookings') return createBooking(req, env, ctx, o, who);
    let a = p.match(/^\/api\/admin\/bookings\/(\d+)(\/events)?$/);
    if (a && a[2] && m === 'GET') return json({ events: (await env.DB.prepare('SELECT at,actor,action,detail FROM events WHERE booking_id=? ORDER BY id DESC LIMIT 100').bind(Number(a[1])).all()).results });
    if (a && !a[2] && m === 'PATCH') return patchBooking(env, ctx, Number(a[1]), o, who);
    a = p.match(/^\/api\/admin\/bookings\/(\d+)\/(delete|restore|erase)$/);
    if (a && m === 'POST') {
      const id = Number(a[1]), op = a[2];
      const b = await env.DB.prepare('SELECT id,code,parent,driver_id FROM bookings WHERE id=? AND deleted=?').bind(id, op === 'delete' ? 0 : 1).first();
      if (!b) throw new Bad('changed_elsewhere', 409);
      const root = b.parent || b.code, W = `(code=?1 OR parent=?1) AND deleted=${op === 'delete' ? 0 : 1}`, t = Date.now();
      const legs = (await env.DB.prepare(`SELECT driver_id FROM bookings WHERE ${W}`).bind(root).all()).results;
      const st = [env.DB.prepare(`INSERT INTO events(booking_id,at,actor,action) SELECT id,?2,?3,?4 FROM bookings WHERE ${W}`).bind(root, t, who.actor, op)];
      if (op === 'delete') st.push(env.DB.prepare(`UPDATE bookings SET deleted=1,version=version+1,updated_at=?2 WHERE ${W}`).bind(root, t));
      // A restored booking goes back to the office without a driver, who may have taken other work since.
      if (op === 'restore') st.push(env.DB.prepare(`UPDATE bookings SET deleted=0,version=version+1,updated_at=?2,driver_id=CASE WHEN status IN ('completed','cancelled','no_show') THEN driver_id END,status=CASE WHEN status IN ('completed','cancelled','no_show') THEN status ELSE 'pending' END WHERE ${W}`).bind(root, t));
      if (op === 'erase') st.push(env.DB.prepare(`DELETE FROM events WHERE action='updated' AND booking_id IN (SELECT id FROM bookings WHERE ${W})`).bind(root), env.DB.prepare(`UPDATE bookings SET deleted=2,version=version+1,updated_at=?2,name='-',phone='-',email='',from_text='-',to_text='-',notes='',office_notes='',airline='',flight='' WHERE ${W}`).bind(root, t));
      await env.DB.batch(st);
      if (op === 'delete') for (const d of new Set(legs.map(l => l.driver_id).filter(Boolean))) notify(env, ctx, 'driver', d);
      return json({ ok: true });
    }
    if (R === 'GET /api/admin/drivers') return json({ drivers: (await env.DB.prepare('SELECT id,number,name,phone,vehicle,plate,active FROM drivers WHERE deleted=0 ORDER BY active DESC,number').all()).results });
    if (R === 'POST /api/admin/drivers') {
      const d = await driverInput(env, o), pin = newPin(), salt = rnd(16);
      const r = await env.DB.prepare('INSERT INTO drivers(number,name,phone,vehicle,plate,pin_hash,salt,created_at) VALUES(?,?,?,?,?,?,?,?)').bind(d.number, d.name, d.phone, d.vehicle, d.plate, await mac(env, salt + pin), salt, Date.now()).run();
      return json({ id: r.meta.last_row_id, pin }, 201);
    }
    a = p.match(/^\/api\/admin\/drivers\/(\d+)(\/pin|\/delete)?$/);
    if (a) {
      const cur = await env.DB.prepare('SELECT * FROM drivers WHERE id=? AND deleted=0').bind(Number(a[1])).first();
      if (!cur) throw new Bad('not_found', 404);
      if (a[2] === '/delete' && m === 'POST') {
        const c = await env.DB.prepare(`SELECT COUNT(*) n FROM bookings WHERE deleted=0 AND driver_id=? AND status IN (${OPEN.map(() => '?').join(',')})`).bind(cur.id, ...OPEN).first();
        if (c.n) throw new Bad('driver_has_jobs', 409);
        // The row stays, without contact details or a PIN, so finished bookings keep the driver's name. The number becomes free again.
        await env.DB.batch([env.DB.prepare("UPDATE drivers SET deleted=1,active=0,number=number||'~'||id,phone='',vehicle='',plate='',pin_hash='-',salt='-' WHERE id=?").bind(cur.id), env.DB.prepare('DELETE FROM sessions WHERE driver_id=?').bind(cur.id), env.DB.prepare('DELETE FROM push_subs WHERE driver_id=?').bind(cur.id)]);
        return json({ ok: true });
      }
      if (a[2] === '/pin' && m === 'POST') {
        const pin = newPin(), salt = rnd(16);
        await env.DB.batch([env.DB.prepare('UPDATE drivers SET pin_hash=?,salt=? WHERE id=?').bind(await mac(env, salt + pin), salt, cur.id), env.DB.prepare('DELETE FROM sessions WHERE driver_id=?').bind(cur.id), env.DB.prepare('DELETE FROM push_subs WHERE driver_id=?').bind(cur.id), env.DB.prepare('DELETE FROM rate WHERE k=? OR k LIKE ?').bind(`ld:${cur.number}`, `ld:${cur.number}:%`)]);
        return json({ pin });
      }
      if (!a[2] && m === 'PATCH') {
        const d = await driverInput(env, o, cur), active = 'active' in o ? (o.active ? 1 : 0) : cur.active;
        if (cur.active && !active) {
          const c = await env.DB.prepare(`SELECT COUNT(*) n FROM bookings WHERE deleted=0 AND driver_id=? AND status IN (${OPEN.map(() => '?').join(',')})`).bind(cur.id, ...OPEN).first();
          if (c.n) throw new Bad('driver_has_jobs', 409);
        }
        const st = [env.DB.prepare('UPDATE drivers SET number=?,name=?,phone=?,vehicle=?,plate=?,active=? WHERE id=?').bind(d.number, d.name, d.phone, d.vehicle, d.plate, active, cur.id)];
        if (!active) st.push(env.DB.prepare('DELETE FROM sessions WHERE driver_id=?').bind(cur.id), env.DB.prepare('DELETE FROM push_subs WHERE driver_id=?').bind(cur.id));
        await env.DB.batch(st);
        return json({ ok: true });
      }
    }
    if (R === 'GET /api/admin/fares') return json({ review, fares: (await env.DB.prepare('SELECT a,b,service,cents FROM fares ORDER BY a,b,service').all()).results });
    if (R === 'PUT /api/admin/fares') {
      if (!ZONE.has(o.a) || !ZONE.has(o.b) || !SERVICES.includes(o.service)) throw new Bad('invalid_request');
      const [x, y] = [o.a, o.b].sort();
      if (o.price === null) await env.DB.prepare('DELETE FROM fares WHERE a=? AND b=? AND service=?').bind(x, y, o.service).run();
      else { const c = cents(o.price); if (c < 100) throw new Bad('invalid_price'); await env.DB.prepare('INSERT INTO fares(a,b,service,cents,confirmed) VALUES(?,?,?,?,1) ON CONFLICT(a,b,service) DO UPDATE SET cents=excluded.cents,confirmed=1').bind(x, y, o.service, c).run(); }
      return json({ ok: true });
    }
    if (R === 'PUT /api/admin/settings') {
      const lh = int(o.lead_hours, 0, 72, 'invalid_request'), bf = o.block_from || '', bt = o.block_to || '';
      if ((bf || bt) && (!validTime(bf) || !validTime(bt) || bf > bt)) throw new Bad('invalid_time');
      const s = env.DB.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v');
      const fees = ['infant', 'booster', 'late'].map(k => s.bind(`${k}_cents`, String(cents(o[k]))));
      await env.DB.batch([s.bind('lead_hours', String(lh)), s.bind('block_from', bf), s.bind('block_to', bt), ...fees]);
      return json({ ok: true });
    }
    if (R === 'POST /api/admin/password') {
      await limit(env, `pw:${ip}`, 8, 900000);
      const cur = await env.DB.prepare('SELECT * FROM admin').first();
      if (!same(await mac(env, cur.salt + String(o.current ?? '')), cur.hash)) throw new Bad('wrong_login', 403);
      if (typeof o.password !== 'string' || o.password.length < 10 || o.password.length > 200) throw new Bad('password_too_short');
      const salt = rnd(16);
      await env.DB.batch([env.DB.prepare('UPDATE admin SET hash=?,salt=?').bind(await mac(env, salt + o.password), salt), env.DB.prepare("DELETE FROM sessions WHERE role='admin' AND token_hash<>?").bind(who.hash)]);
      return json({ ok: true });
    }
  }
  throw new Bad('not_found', 404);
}

const manifest = (name, short, start, icon) => JSON.stringify({ name, short_name: short, id: start, start_url: start, scope: start, display: 'standalone', background_color: '#0b0b0d', theme_color: '#0b0b0d', icons: [{ src: `/${icon}-192.png?v=2`, sizes: '192x192', type: 'image/png' }, { src: `/${icon}-512.png?v=2`, sizes: '512x512', type: 'image/png', purpose: 'any' }] });
const HTML = 'text/html; charset=utf-8', JS = 'text/javascript; charset=utf-8';
const STATIC = {
  '/': () => file(indexHtml, HTML), '/driver': () => file(driverHtml, HTML), '/admin': () => file(adminHtml, HTML),
  '/app.css': () => file(css, 'text/css; charset=utf-8'), '/common.js': () => file(commonJs.replace('__BUILD__', BUILD), JS), '/voice.js': () => file(voiceJs, JS), '/index.js': () => file(indexJs, JS), '/driver.js': () => file(driverJs, JS), '/admin.js': () => file(adminJs, JS), '/sw.js': () => file(swJs, JS),
  '/icon-192.png': () => file(icon192, 'image/png', 'public, max-age=86400'), '/icon-512.png': () => file(icon512, 'image/png', 'public, max-age=86400'),
  '/logo.webp': () => file(logo, 'image/webp', 'public, max-age=86400'),
  '/driver-192.png': () => file(driver192, 'image/png', 'public, max-age=86400'), '/driver-512.png': () => file(driver512, 'image/png', 'public, max-age=86400'), '/admin-192.png': () => file(admin192, 'image/png', 'public, max-age=86400'), '/admin-512.png': () => file(admin512, 'image/png', 'public, max-age=86400'),
  '/customer.webmanifest': () => file(manifest('Kingdom Transfer Honolulu', 'Kingdom', '/', 'icon'), 'application/manifest+json'),
  '/driver.webmanifest': () => file(manifest('Kingdom Driver', 'KT Driver', '/driver', 'driver'), 'application/manifest+json'),
  '/admin.webmanifest': () => file(manifest('Kingdom 관리자', 'KT 관리자', '/admin', 'admin'), 'application/manifest+json'),
};
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/')) {
      try { return await api(req, env, ctx, url); } catch (e) {
        if (e instanceof Bad) return json({ error: e.message, ...e.extra }, e.status);
        console.error(e.stack || e);
        return json({ error: 'server_error' }, 500);
      }
    }
    const f = Object.hasOwn(STATIC, url.pathname) && STATIC[url.pathname];
    if (!f || (req.method !== 'GET' && req.method !== 'HEAD')) return new Response('Not found', { status: 404, headers: SEC });
    return f();
  },
};
