'use strict';
(async () => {
  let lang = store.get('kt_lang') || ((navigator.language || 'en').slice(0, 2)); if (!T[lang]) lang = 'en';
  let tab = 'book', meta;
  const app = $('app');
  function head() {
    return h('header', { class: 'top' }, h('div', { class: 'wrap' }, h('div', { class: 'brand' }, 'Kingdom Transfer Honolulu'),
      h('select', { class: 'langs', 'aria-label': 'Language', onchange: e => { lang = e.target.value; store.set('kt_lang', lang); draw(); } }, [['en', 'English'], ['ko', '한국어'], ['ja', '日本語'], ['zh', '中文'], ['es', 'Español']].map(([v, l]) => h('option', { value: v, selected: v === lang }, l)))));
  }
  const contact = () => { const t = T[lang]; return h('footer', {}, h('p', {}, t.change, ': ', h('a', { href: 'tel:' + OFFICE_TEL }, OFFICE)), h('p', {}, 'PUC License #1247-C'), h('p', {}, h('a', { href: '/driver' }, 'Driver'))); };
  function draw() {
    const t = T[lang]; document.documentElement.lang = lang;
    const body = h('main', { class: 'wrap' });
    app.replaceChildren(head(), body);
    body.append(h('h1', {}, t.tagline), h('p', { class: 'mute' }, t.sub),
      h('div', { class: 'seg' }, [['book', t.book], ['find', t.find]].map(([v, l]) => h('button', { 'aria-pressed': String(tab === v), onclick: () => { tab = v; draw(); } }, l))));
    if (tab === 'book') {
      body.append(h('div', { class: 'panel' }, bookingForm({ meta, lang, role: 'customer', path: '/api/bookings', onDone: done })), h('h2', {}, t.policy), h('ul', { class: 'plain' }, t.rules.map(r => h('li', {}, r))));
    } else body.append(finder());
    body.append(contact());
  }
  function done(r) {
    const t = T[lang], b = h('main', { class: 'wrap' }, h('h1', { tabindex: -1 }, t.done), h('p', {}, t.donetext),
      h('div', { class: 'panel' }, h('div', { class: 'mute' }, t.yourcode), h('div', { class: 'code' }, r.code), h('p', {}, t.total, ': ', h('strong', { class: 'gold' }, r.price_cents === null ? t.confirmfare : money(r.price_cents))), h('p', { class: 'small' }, t.keep)),
      h('button', { onclick: () => { tab = 'book'; draw(); } }, t.another), contact());
    app.replaceChildren(head(), b); b.querySelector('h1').focus(); scrollTo(0, 0);
  }
  function finder() {
    const t = T[lang], code = h('input', { id: 'fcode', autocapitalize: 'characters', autocomplete: 'off', maxlength: 12 }), last = h('input', { id: 'flast', inputmode: 'numeric', maxlength: 4, autocomplete: 'off' }), out = h('div', { 'aria-live': 'polite' });
    return h('div', {}, h('form', { class: 'panel', onsubmit: async e => {
      e.preventDefault();
      try {
        const { bookings } = await api('POST', '/api/lookup', { code: code.value.trim(), last4: last.value.trim() });
        const zn = k => { const z = meta.zones.find(x => x.key === k); return z[lang] || z.en; };
        out.replaceChildren(...bookings.map(b => h('div', { class: 'panel' }, h('div', { class: 'head' }, h('div', { class: 'when' }, showDate(b.pickup_date, lang), ' ', showTime(b.pickup_time, lang)), h('span', { class: 'st ' + b.status }, t.st[b.status])),
          h('dl', { class: 'route' }, h('dt', {}, t.from), h('dd', {}, b.from_text, h('div', { class: 'mute small' }, zn(b.from_zone))), h('dt', {}, t.to), h('dd', {}, b.to_text, h('div', { class: 'mute small' }, zn(b.to_zone))), h('dt', {}, t.total), h('dd', {}, b.price_reason === 'on_outbound' ? t.inbound : b.price_cents === null ? t.confirmfare : money(b.price_cents))),
          b.driver ? h('div', { class: 'note' }, h('strong', {}, t.driver, ': ', b.driver.name), h('div', {}, [b.driver.vehicle, b.driver.plate].filter(Boolean).join(' · ')), b.driver.phone ? h('div', { class: 'acts' }, h('a', { class: 'btn primary', href: 'tel:' + b.driver.phone }, t.call)) : null) : ['pending', 'confirmed', 'accepted'].includes(b.status) ? h('p', { class: 'mute small' }, t.driverlater) : null)));
      } catch (x) { out.replaceChildren(h('div', { class: 'msg' }, errText(x, lang))); }
    } }, h('label', { for: 'fcode' }, t.code), code, h('label', { for: 'flast' }, t.last4), last, h('button', { class: 'primary big' }, t.look)), out);
  }
  try { meta = await api('GET', '/api/meta'); draw(); } catch (e) { app.replaceChildren(h('main', { class: 'wrap' }, h('h1', {}, 'Kingdom Transfer Honolulu'), h('div', { class: 'msg' }, errText(e, lang)), h('a', { class: 'btn primary', href: 'tel:' + OFFICE_TEL }, OFFICE))); }
})();
