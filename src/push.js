// Web push without a payload: the notification carries no customer data, it only tells the phone to open the app.
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function allowedEndpoint(u) {
  if (typeof u !== 'string' || u.length > 1000) return false;
  let x; try { x = new URL(u); } catch { return false; }
  if (x.protocol !== 'https:' || x.port || x.username) return false;
  return x.hostname === 'fcm.googleapis.com' || x.hostname === 'updates.push.services.mozilla.com' || x.hostname.endsWith('.push.apple.com') || x.hostname.endsWith('.notify.windows.com');
}
export async function vapidHeader(env, endpoint) {
  const e = s => b64u(new TextEncoder().encode(JSON.stringify(s)));
  const input = `${e({ typ: 'JWT', alg: 'ES256' })}.${e({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: env.VAPID_SUBJECT || 'https://andyskingdom.com' })}`;
  const k = await crypto.subtle.importKey('jwk', JSON.parse(env.VAPID_PRIVATE), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, new TextEncoder().encode(input));
  return `vapid t=${input}.${b64u(sig)}, k=${env.VAPID_PUBLIC}`;
}
export async function sendPush(env, endpoint) {
  if (!env.VAPID_PRIVATE || !allowedEndpoint(endpoint)) return 'skip';
  const r = await fetch(endpoint, { method: 'POST', headers: { authorization: await vapidHeader(env, endpoint), ttl: '3600', urgency: 'high', 'content-length': '0' } });
  if (r.status === 404 || r.status === 410) return 'gone';
  if (!r.ok) throw new Error(`push ${r.status}`);
  return 'ok';
}
