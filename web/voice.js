'use strict';
// Turns one spoken or typed sentence (English, Japanese, Korean) into booking fields.
// Rule: anything unclear stays empty and is reported, never guessed.
function parseSpeech(raw, { today, zones, places }) {
  const out = {}, ask = [];
  let s = raw.normalize('NFKC').replace(/[ʻ’‘`]/g, "'").replace(/\s+/g, ' ').trim();
  const take = re => { const m = s.match(re); if (m) s = s.slice(0, m.index) + ' '.repeat(m[0].length) + s.slice(m.index + m[0].length); return m; };
  const pad = n => String(n).padStart(2, '0'), plus = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const KN = { 하나: 1, 한: 1, 둘: 2, 두: 2, 셋: 3, 세: 3, 넷: 4, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10, 열한: 11, 열두: 12 };
  const EN = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
  const JN = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10, 十一: 11, 十二: 12, ひと: 1, ふた: 2, みっ: 3, よっ: 4 };
  const num = x => { const k = (x || '').trim().toLowerCase(); return /^\d+$/.test(k) ? +k : KN[k] ?? EN[k] ?? JN[k] ?? null; };
  const kn = '(\\d{1,2}|열한|열두|하나|한|둘|두|셋|세|넷|네|다섯|여섯|일곱|여덟|아홉|열)', en = '(\\d{1,2}|an?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)', jn = '(\\d{1,2}|十[一二]?|[一二三四五六七八九])';

  // Someone who corrects himself has said two values. Fill nothing and ask for one clean sentence.
  if (/아니[,\s]+(?=\S)|말고\s|(?:^|[、。,\s])いや[、,]?|じゃなくて|ではなくて|\b(?:no,? wait|i mean|sorry|actually|scratch that)\b/i.test(s)) return { ask: ['again'] };

  // Name, then phone and flight first, so their digits are never read as anything else.
  let m = take(/(?:이름은|성함은|손님은|예약자는?)\s*([가-힣]{2,5}?|[A-Za-z][A-Za-z' -]{1,40}?)\s*(?:님)?\s*(?:이고|이에요|예요|입니다|이며|[,.]|$)/) || take(/(?:お?名前は|お客様は)\s*(.{1,20}?)\s*(?:様|さん)?\s*(?:です|で、|、|。|$)/) || take(/\b(?:my name is|the name is|name is|under the name(?: of)?)\s+([A-Z][\w'-]*(?:\s+[A-Z][\w'-]*){0,2})/);
  if (m) out.name = m[1].trim();
  m = take(/\+\d[\d\s().-]{7,18}\d/) || take(/(?:\b|\()\d{3}\)?[\s.-]?\d{3,4}[\s.-]?\d{4}\b/);
  if (m) { const d = m[0].replace(/\D/g, ''); if (m[0][0] === '+') out.phone = ['', '+' + d]; else if (/^01\d{8,9}$/.test(d)) out.phone = ['+82', d]; else if (/^0[789]0\d{8}$/.test(d)) out.phone = ['+81', d]; else if (d.length === 10 && d[0] !== '0') out.phone = ['+1', d]; else ask.push('phone'); }
  const AIR = [['HA', '하와이안 ?항공|하와이안|hawaiian airlines|hawaiian air|hawaiian flight|ハワイアン航空|ハワイアン'], ['KE', '대한항공|korean air|大韓航空'], ['OZ', '아시아나(?: ?항공)?|asiana(?: airlines)?|アシアナ航空'], ['YP', '에어 ?프레미아|air premia|エアプレミア'], ['JL', '일본항공|japan airlines|日本航空|jal'], ['NH', '전일본공수|all nippon|全日空|ana'], ['DL', '델타(?: ?항공)?|delta(?: airlines| air lines)?|デルタ航空|デルタ'], ['UA', '유나이티드(?: ?항공)?|united(?: airlines)?|ユナイテッド航空|ユナイテッド'], ['AA', '아메리칸(?: ?항공)?|american(?: airlines)?|アメリカン航空'], ['AS', '알래스카(?: ?항공)?|alaska(?: airlines)?|アラスカ航空'], ['WN', '사우스웨스트(?: ?항공)?|southwest(?: airlines)?|サウスウエスト航空'], ['ZG', '집에어|zipair|zip air|ジップエア']];
  m = take(/(?:^|[^A-Za-z])(H ?A|K ?E|O ?Z|Y ?P|J ?L|N ?H|D ?L|U ?A|A ?A|A ?S|W ?N|Z ?G|W ?S|A ?C|Q ?F|N ?Z|C ?I|B ?R|P ?R|J ?Q)[ -]?(\d{1,4})(?!\d)(?:\s*(?:편|便))?/);
  if (m) out.flight = m[1].replace(' ', '') + m[2];
  else for (const [c, names] of AIR) { m = take(new RegExp(`(?:^|[^A-Za-z])(?:${names})\\s*(?:flight|편명|便名)?\\s*(?:number|번호)?\\s*(\\d{1,4})(?!\\d)(?:\\s*(?:편|便))?`, 'i')); if (m) { out.flight = c + m[1]; break; } }

  if (take(/왕복|往復|round[- ]?trip|\band back\b|갔다가 ?(?:다시 ?)?(?:돌아|오)/i)) out.trip = 'round_trip'; else if (take(/편도|片道|one[- ]?way/i)) out.trip = 'one_way';
  if (take(/프리미엄|プレミアム|premium/i)) out.tier = 'premium'; else if (take(/브이아이피|\bvip\b|ブイアイピー/i)) out.tier = 'vip'; else if (take(/이코노미|エコノミー|economy/i)) out.tier = 'economy';

  // Child seats. A plain "car seat" does not say which kind, so it is asked.
  const neg = /^[^,.。、]{0,8}(?:필요 ?없|없|빼|안 ?필요|不要|いりません|なし|要りません)/, count = (i, l) => { const a = s.slice(i + l), b = s.slice(0, i); const x = a.match(new RegExp(`^\\s*(?:을|를|は|を|が)?\\s*${kn}\\s*개|^\\s*(?:は|を|が)?\\s*(?:${jn}\\s*(?:台|つ|個)|(ひと|ふた)つ)`)), y = b.match(new RegExp(`\\b(${en.slice(1, -1)})\\s*$`, 'i')); return neg.test(a) || /\b(?:no|without(?: an?)?)\s*$/i.test(b) ? 0 : x ? num(x[1] || x[2] || x[3]) : y ? num(y[1]) : 1; };
  const seat = (re, key) => { const f = s.match(re); if (!f) return; out[key] = count(f.index, f[0].length); const a = s.slice(f.index + f[0].length).match(/^\s*(?:을|를|は|を|が)?\s*(?:\d+|[가-힣]{1,2}|[一-十])\s*(?:개|台|つ|個)/); const b = s.slice(0, f.index).match(new RegExp(`\\b(?:${en.slice(1, -1)})\\s*$`, 'i')); const i = f.index - (b ? b[0].length : 0), j = f.index + f[0].length + (a ? a[0].length : 0); s = s.slice(0, i) + ' '.repeat(j - i) + s.slice(j); };
  seat(/부스터(?: ?시트| ?카시트)?|ブースター(?:シート)?|booster(?: seats?)?/i, 'booster');
  seat(/(?:유아|아기|영아)(?:용)? ?카시트|(?:乳児用|ベビー)シート|(?:infant|baby)(?: car)? seats?/i, 'infant');
  if (/카시트|チャイルドシート|(?:car|child) seats?/i.test(s)) { const f = take(/카시트|チャイルドシート|(?:car|child) seats?/i); if (!neg.test(s.slice(f.index + f[0].length)) && !/\b(?:no|without(?: an?)?)\s*$/i.test(s.slice(0, f.index))) ask.push('seat'); }

  // Bags and people
  m = take(new RegExp(`(?:가방|짐|캐리어|수하물)(?:은|는|이|을|를)?\\s*${kn}\\s*(?:개)?`)) || take(new RegExp(`${kn}\\s*개의?\\s*(?:가방|짐|캐리어)`)) || take(new RegExp(`(?:荷物|スーツケース|バッグ|かばん)(?:は|が|を)?\\s*(?:${jn}\\s*(?:つ|個)?|(ひと|ふた|みっ|よっ)つ)`)) || take(new RegExp(`${jn}\\s*(?:つ|個)の(?:荷物|スーツケース|バッグ)`)) || take(new RegExp(`\\b${en}\\s*(?:large |small |big )?(?:bags?|suitcases?|pieces? of luggage)\\b`, 'i'));
  if (m) out.bags = num(m[1] || m[2]); else if (take(/(?:가방|짐)(?:은|이)? ?없|荷物(?:は)?(?:なし|ありません)|\bno (?:bags|luggage)\b/i)) out.bags = 0;
  const total = take(new RegExp(`(?:총|전부|모두 합쳐|합쳐서)\\s*${kn}\\s*(?:명|사람|분)`)) || take(new RegExp(`(?:合計|全部で|全員で)\\s*${jn}\\s*(?:人|名)`)) || take(new RegExp(`\\b(?:family|group|party) of ${en}\\b`, 'i'));
  const kinds = [], plainN = [], all = (re, list) => { let x; while ((x = take(re))) list.push(num(x[1])); };
  all(new RegExp(`(?:어른|성인|아이|아기|어린이|유아)(?:이|은|는)?\\s*${kn}(?:\\s*(?:명|분|사람))?`), kinds); all(new RegExp(`(?:大人|子供|子ども|こども|赤ちゃん|幼児)(?:が|は)?\\s*${jn}\\s*(?:人|名)`), kinds); all(/(?:大人|子供|子ども|こども|赤ちゃん|幼児)(?:が|は)?\s*(ひと|ふた)り/, kinds); all(new RegExp(`\\b${en}\\s*(?:adults?|kids?|child(?:ren)?|infants?|toddlers?|bab(?:y|ies))\\b`, 'i'), kinds);
  all(new RegExp(`${kn}\\s*(?:명|사람)`), plainN); all(/(한|두|세|네|다섯|여섯)\s*분(?!\s*(?:후|뒤|전))/, plainN); all(new RegExp(`${jn}\\s*(?:人|名)(?!前)`), plainN); all(/(ひと|ふた)り/, plainN); all(new RegExp(`\\b${en}\\s*(?:people|persons?|passengers?|guests?|of us)\\b`, 'i'), plainN);
  const sum = kinds.reduce((a, b) => a + b, 0), one = [...new Set(plainN)];
  if (total) out.passengers = num(total[1]); else if (one.length > 1 || (one.length && kinds.length && one[0] !== sum)) ask.push('people'); else if (one.length || kinds.length) out.passengers = one[0] || sum;
  m = take(new RegExp(`(?:차량?|차는)\\s*${kn}\\s*대`)) || take(new RegExp(`車(?:は|を)?\\s*${jn}\\s*台`)) || take(new RegExp(`\\b${en}\\s*(?:cars|vans|vehicles)\\b`, 'i')); if (m) out.vehicles = num(m[1]);

  // Dates
  const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 }, MRE = '(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?', WD = ['일', '월', '화', '수', '목', '금', '토'], WJ = ['日', '月', '火', '水', '木', '金', '土'], WE = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const dates = [], add = (i, d) => dates.push([i, d]), ty = +today.slice(0, 4), wd0 = new Date(today + 'T00:00:00Z').getUTCDay();
  const md = (mo, d) => { for (const y of [ty, ty + 1]) { const v = `${y}-${pad(mo)}-${pad(d)}`, t = new Date(v + 'T00:00:00Z'); if (!isNaN(t) && t.toISOString().slice(0, 10) === v && v >= today) return v; } return null; };
  const dom = d => { for (let k = 0; k < 3; k++) { const b = new Date(Date.UTC(ty, +today.slice(5, 7) - 1 + k, d)); const v = b.toISOString().slice(0, 10); if (b.getUTCDate() === d && v >= today) return v; } return null; };
  const near = w => plus(today, (w - wd0 + 7) % 7 || 7), week = w => plus(today, 7 - (wd0 + 6) % 7 + (w + 6) % 7), hit = (m, v) => v ? add(m.index, v) : ask.push('date');
  while ((m = take(/(\d{1,2})\s*(?:월|月)\s*(\d{1,2})\s*(?:일|日)/))) hit(m, md(+m[1], +m[2]));
  while ((m = take(new RegExp(`\\b${MRE}\\s+(?:the\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\b`, 'i')))) hit(m, md(MON[m[1].toLowerCase()], +m[2]));
  while ((m = take(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?${MRE}\\b`, 'i')))) hit(m, md(MON[m[2].toLowerCase()], +m[1]));
  while ((m = take(/\bthe (\d{1,2})(?:st|nd|rd|th)\b/i))) hit(m, dom(+m[1]));
  while ((m = take(/\b(\d{1,2})\/(\d{1,2})\b/))) hit(m, md(+m[1], +m[2]));
  for (const [re, n] of [[/내일모레|모레|明後日|あさって|(?:the )?day after tomorrow/i, 2], [/내일|明日|あした|\btomorrow\b/i, 1], [/오늘|今日|本日|\btoday\b|\btonight\b/i, 0]]) while ((m = take(re))) add(m.index, plus(today, n));
  if ((m = take(/\bnext (?:sun|mon|tues|wednes|thurs|fri|satur)day\b/i))) ask.push('date'); // means different days to different people
  while ((m = take(/다음 ?주 ?([일월화수목금토])요일/))) add(m.index, week(WD.indexOf(m[1])));
  while ((m = take(/来週の?([日月火水木金土])曜日?/))) add(m.index, week(WJ.indexOf(m[1])));
  while ((m = take(/(?:이번 ?주 ?)?([일월화수목금토])요일/))) add(m.index, near(WD.indexOf(m[1])));
  while ((m = take(/(?:今週の?)?([日月火水木金土])曜日?/))) add(m.index, near(WJ.indexOf(m[1])));
  while ((m = take(/\b(?:this |on )?(sun|mon|tues|wednes|thurs|fri|satur)day\b/i))) add(m.index, near(WE.indexOf(m[1].slice(0, 3).toLowerCase())));
  while ((m = take(/(\d{1,2})\s*(?:일|日)(?!\s*(?:간|間))/))) hit(m, dom(+m[1]));
  dates.sort((a, b) => a[0] - b[0]);

  // Times. Without morning/afternoon the hour is asked, not assumed.
  const times = [], part = w => !w ? '' : /오전|午前|아침|朝|새벽|早朝/.test(w) ? 'am' : /오후|午後|낮|昼|夕方/.test(w) ? 'pm' : 'night';
  const time = (i, p, h, mi) => {
    if (h > 24 || mi > 59) return ask.push('time');
    if (p === 'am') h = h === 12 ? 0 : h; else if (p === 'pm') h = h < 12 ? h + 12 : h; else if (p === 'night') { if (h >= 5 && h <= 11) h += 12; else if (h < 13) return ask.push('time'); } else if (h < 13) return ask.push('time');
    if (h > 23) return ask.push('time'); if (mi % 10) return ask.push('time10'); times.push([i, `${pad(h)}:${pad(mi)}`]);
  };
  const sino = x => { if (!x) return 0; if (/^\d+$/.test(x)) return +x; const D = { 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9, ...JN }, q = x.split(/십|十/); return q.length === 2 ? (q[0] ? D[q[0]] : 1) * 10 + (q[1] ? D[q[1]] : 0) : D[x] || 99; };
  // "In 30 minutes", "10 to three" and "half past two" are asked again rather than misread. "Three hours" is a length, not a time.
  if (take(/\d{1,2}\s*(?:분|시간)\s*(?:뒤|후)|(?:한|두|세)\s*시간\s*(?:뒤|후)|\d{1,2}\s*(?:分|時間)後|\bin (?:\d{1,2}|an?|half an) (?:minutes?|hours?)\b/i)) ask.push('time');
  if (take(new RegExp(`\\b(?:half past|quarter (?:past|to)|\\w+ (?:to|past)) ${en}(?:\\s*[ap]\\.?m)?\\b`, 'i')) || take(/(?:오전|오후|아침|새벽|저녁|밤)?\s*[가-힣\d]{1,3}\s*시\s*[가-힣\d]{1,3}\s*분\s*전/) || take(/(?:午前|午後|朝|夜|夕方)?\s*[\d一二三四五六七八九十]{1,3}\s*時\s*(?:[\d一二三四五十]{1,3}\s*分)?\s*前/)) ask.push('time');
  while (take(new RegExp(`${kn}\\s*시간|${jn}\\s*時間|\\b${en}[- ]hours?\\b`, 'i')));
  while ((m = take(new RegExp(`(?:(오전|오후|아침|새벽|저녁|밤|낮)\\s*|(?<![가-힣]))${kn}\\s*시\\s*(?:(반)|(\\d{1,2}|[일이삼사오육칠팔구십]{1,3})\\s*분)?`)))) time(m.index, part(m[1]), num(m[2]), m[3] ? 30 : sino(m[4]));
  while ((m = take(/(午前|午後|早朝|朝|昼|夕方|夜)?の?\s*(\d{1,2}|十[一二]?|[一二三四五六七八九])\s*時\s*(?:(半)|(\d{1,2}|[一二三四五六七八九十]{1,3})\s*分)?/))) time(m.index, part(m[1]), num(m[2]), m[3] ? 30 : sino(m[4]));
  while ((m = take(/(오전|오후|아침|새벽|저녁|밤|午前|午後|朝|夕方|夜)?\s*(\d{1,2}):(\d{2})\s*([ap])?\.?\s?m?\.?/i))) time(m.index, m[4] ? m[4].toLowerCase() + 'm' : part(m[1]), +m[2], +m[3]);
  while ((m = take(new RegExp(`\\b${en}(?:[ :.](\\d{2}|thirty|fifteen|ten|twenty|forty[- ]five|forty|fifty))?\\s*([ap])\\.?\\s?m\\b\\.?`, 'i')))) time(m.index, m[3].toLowerCase() + 'm', num(m[1]), m[2] ? (/five/i.test(m[2]) ? 45 : { thirty: 30, fifteen: 15, ten: 10, twenty: 20, forty: 40, fifty: 50 }[m[2].toLowerCase()] ?? +m[2]) : 0);
  while ((m = take(new RegExp(`\\b${en}\\s*(?:o'?clock)?\\s*in the (morning|afternoon|evening)`, 'i')))) time(m.index, /morn/i.test(m[2]) ? 'am' : /after/i.test(m[2]) ? 'pm' : 'night', num(m[1]), 0);
  while ((m = take(/\bnoon\b|정오|正午/i))) times.push([m.index, '12:00']);
  if (take(new RegExp(`\\b${en}\\s*o'?clock`, 'i')) || take(/\bat \d{1,2}(?: \d{2})?\b(?!\s*[A-Za-z]*\s*(?:st|ave|road|rd))/i) || take(/자정|真夜中|midnight/i)) ask.push('time');
  times.sort((a, b) => a[0] - b[0]);
  // A landing or arrival time is not the pickup time.
  if (times.length && /도착|착륙|까지\s*(?:가야|가고|들어가|도착)|着き|着く|到着|着陸|\b(?:land(?:s|ing|ed)?|arriv\w*|be there by|get there by|by the time)\b|\bby \s*$/i.test(raw)) { times.length = 0; ask.push('arrival'); }
  if (dates[0]) out.pickup_date = dates[0][1]; if (times[0]) out.pickup_time = times[0][1];
  if (dates[1] || times[1]) { if (out.trip === 'round_trip') { if (dates[1]) out.return_date = dates[1][1]; if (times[1]) out.return_time = times[1][1]; } else if ((dates[1] && dates[1][1] !== dates[0][1]) || (times[1] && times[1][1] !== times[0][1])) { ask.push('two'); } }

  // Places: longest name first; the word next to it says whether it is the start or the end.
  const plain = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/[ʻ’‘']/g, ''), S = plain(s), rx = x => plain(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[\s・—-]+/g, '[\\s・—-]*');
  const P = n => { const p = places.find(x => plain(x[0]).toLowerCase() === plain(n).toLowerCase()); return p ? [p[0], p[1]] : null; }, HNL = P('Daniel K. Inouye International Airport (HNL)') || ['Honolulu Airport (HNL)', 'airport'];
  const N = [];
  for (const [n, a] of VOICE_NAMES) { const p = P(n); if (p) for (const x of a.split('|')) N.push([x, p, 1]); }
  for (const x of '호놀룰루 국제공항|호놀룰루 공항|다니엘 이노우에 공항|공항|에어포트|ホノルル国際空港|ホノルル空港|ダニエル・K・イノウエ国際空港|空港|Honolulu International Airport|Honolulu Airport|the airport|airport|HNL'.split('|')) N.push([x, HNL, 1]);
  const BROAD = 'waikiki ala_moana kakaako downtown manoa kahala hawaii_kai aiea pearl_city wahiawa ko_olina kapolei ewa_beach kailua waimanalo north_shore sunset waipahu kalihi kalihi_kai kalihi_valley aina_haina kaneohe'.split(' ');
  const more = { ko_olina: '코 올리나|코올리나|Koolina', north_shore: '노스쇼어|노스쇼아', hawaii_kai: '하와이카이', pearl_harbor: '펄하버|진주만|真珠湾', ala_moana: '알라 모아나', ewa_beach: '에바비치|에와비치', waikele: '와이켈레 아웃렛|와이켈레|ワイケレ|Waikele', waikiki: '와이키키 비치' };
  for (const z of zones) if (z.key !== 'airport') for (const x of [z.en, z.ko, z.ja, ...(more[z.key] || '').split('|')]) if (x) N.push([x, [BROAD.includes(z.key) ? '' : z.en, z.key], 0]);
  for (const p of places) { const x = p[0].replace(/\s*\(.*?\)/g, ''); if (x.length >= 6 && !/^Skyline |Wedding/.test(p[0])) N.push([x, [p[0], p[1]], 1]); }
  N.sort((a, b) => plain(b[0]).length - plain(a[0]).length);
  const found = [], used = new Uint8Array(S.length);
  for (const [x, p, exact] of N) { const re = new RegExp(/[A-Za-z]/.test(x) ? `(?<![A-Za-z])${rx(x)}(?![A-Za-z])` : rx(x), 'gi'); let f; while ((f = re.exec(S))) { const a = f.index, b = a + f[0].length; if (!f[0] || used.subarray(a, b).some(Boolean)) { re.lastIndex = a + 1; continue; } used.fill(1, a, b); const no = /ave|street|\bst\b|road|blvd/i.test(x) && S.slice(0, a).match(/(\d{2,5})\s*$/); found.push({ a, b, p: no ? [`${no[1]} ${p[0]}`, p[1]] : p, exact }); } }
  found.sort((x, y) => x.a - y.a);
  // "Waikiki, Hotel Renew" and "Hotel Renew in Waikiki" are one place.
  for (let i = 0; i + 1 < found.length; i++) { const [x, y] = [found[i], found[i + 1]]; if (x.p[1] === y.p[1] && x.exact !== y.exact && /^\s*(?:에 있는|에|의|の|にある|in|at|,|、)?\s*$/i.test(S.slice(x.b, y.a))) { const k = x.exact ? x : y; found.splice(i, 2, { a: x.a, b: y.b, p: k.p, exact: 1 }); i--; } }
  const side = f => { const a = S.slice(f.b, f.b + 14), b = S.slice(Math.max(0, f.a - 22), f.a); return /^\s*(?:호텔|ホテル|hotel)?\s*(?:에서|출발|から|発|を出発)/i.test(a) || /(?:from|pick(?:ed)?(?: me| us)? ?up (?:at|from)|leaving)\s+(?:the\s+)?$/i.test(b) ? 'from' : /^\s*(?:호텔|ホテル|hotel)?\s*(?:까지|으로|로|에 도착|도착|행|가는|가요|まで|へ|に|行き|着)/i.test(a) || /(?:\bto|going to|drop(?:ped)?(?: me| us)? ?off at|staying at)\s+(?:the\s+)?$/i.test(b) ? 'to' : ''; };
  for (const f of found) f.side = side(f);
  for (const f of found) if (f.side && !out[f.side]) out[f.side] = f.p; else if (f.side) { if (out.trip !== 'round_trip') ask.push('place'); }
  for (const f of found) if (!f.side && found.length === 2) { const o = found.find(x => x !== f), k = o.side === 'from' ? 'to' : o.side === 'to' ? 'from' : f === found[0] ? 'from' : 'to'; out[k] ||= f.p; } else if (!f.side) ask.push('place');
  return { ...out, ask: [...new Set(ask)] };
}
const VOICE_NAMES = [
  ['Hilton Hawaiian Village Waikiki Beach Resort', '힐튼 하와이안 빌리지|ヒルトン・ハワイアン・ビレッジ|Hilton Hawaiian Village'], ['Sheraton Waikiki Beach Resort', '쉐라톤 와이키키|셰라톤 와이키키|シェラトン・ワイキキ|Sheraton Waikiki'], ['Sheraton Princess Kaiulani Waikiki Beach', '프린세스 카이울라니|プリンセス・カイウラニ|Princess Kaiulani'], ['The Royal Hawaiian, a Luxury Collection Resort', '로열 하와이안 호텔|로얄 하와이안 호텔|ロイヤル・ハワイアン・ホテル|Royal Hawaiian Hotel'], ['Moana Surfrider, A Westin Resort & Spa', '모아나 서프라이더|モアナ・サーフライダー|Moana Surfrider'], ['Hyatt Regency Waikiki Beach Resort & Spa', '하얏트 리젠시|하얏트 리전시|ハイアット・リージェンシー|Hyatt Regency Waikiki|Hyatt Regency'], ['Hyatt Centric Waikiki Beach', '하얏트 센트릭|ハイアット・セントリック|Hyatt Centric'], ['Hyatt Place Waikiki Beach', '하얏트 플레이스|ハイアット・プレイス|Hyatt Place'], ['Halekulani Hotel', '할레쿨라니|ハレクラニ|Halekulani'], ['Halepuna Waikiki', '할레푸나|ハレプナ|Halepuna'],
  ['Aulani, A Disney Resort & Spa', '아울라니 디즈니 리조트|디즈니 아울라니|아울라니|アウラニ・ディズニー・リゾート|アウラニ|Disney Aulani|Aulani Resort|Aulani'], ['Four Seasons Resort Oʻahu at Ko Olina', '포시즌스|포 시즌스|フォーシーズンズ|Four Seasons Ko Olina|Four Seasons'], ["Marriott's Ko Olina Beach Club", '메리어트 코올리나|マリオット・コオリナ|Marriott Ko Olina|Ko Olina Beach Club'], ['Prince Waikiki', '프린스 와이키키|プリンス・ワイキキ'], ['Ala Moana Hotel', '알라모아나 호텔|アラモアナ・ホテル'], ['Ala Moana Center', '알라모아나 센터|アラモアナ・センター|アラモアナセンター'], ['The Ritz-Carlton Residences, Waikiki Beach', '리츠칼튼 와이키키|리츠 칼튼 와이키키|リッツ・カールトン・ワイキキ|Ritz-Carlton Waikiki|Ritz Carlton Residences'], ['The Ritz-Carlton Oʻahu, Turtle Bay', '터틀베이 리조트|터틀 베이 리조트|리츠칼튼 터틀베이|타틀베이 리조트|タートルベイ・リゾート|リッツ・カールトン・タートルベイ|Turtle Bay Resort|Ritz-Carlton Turtle Bay'],
  ['Outrigger Reef Waikiki Beach Resort', '아웃리거 리프|アウトリガー・リーフ|Outrigger Reef'], ['Outrigger Waikiki Beach Resort', '아웃리거 와이키키 비치|アウトリガー・ワイキキ・ビーチ|Outrigger Waikiki Beach'], ['Waikiki Beachcomber by Outrigger', '비치코머|ビーチコマー|Beachcomber'], ['Waikiki Beach Marriott Resort & Spa', '와이키키 비치 메리어트|와이키키 메리어트|ワイキキ・ビーチ・マリオット|ワイキキ・マリオット|Waikiki Beach Marriott|Waikiki Marriott'], ["'Alohilani Resort Waikiki Beach", '알로힐라니|アロヒラニ|Alohilani Resort|Alohilani'], ['The Laylow Autograph Collection', '레이로우|レイロウ|The Laylow|Laylow'], ['Hotel Renew', '호텔 리뉴|ホテル・リニュー'], ['The Twin Fin Hotel', '트윈핀|ツインフィン|Twin Fin'], ['Hilton Garden Inn Waikiki Beach', '힐튼 가든 인|ヒルトン・ガーデン・イン|Hilton Garden Inn'], ['Embassy Suites by Hilton Waikiki Beach Walk', '엠버시 스위트 와이키키|エンバシー・スイーツ・ワイキキ|Embassy Suites Waikiki'], ['Queen Kapiolani Hotel', '퀸 카피올라니 호텔|퀸 카피올라니|クイーン・カピオラニ|Queen Kapiolani'], ['The Kahala Hotel & Resort', '카할라 호텔|カハラ・ホテル|ザ・カハラ|Kahala Hotel|Kahala Resort'],
  ['Kualoa Ranch', '쿠알로아 랜치|쿠알로아 목장|クアロア・ランチ|クアロア牧場'], ['Polynesian Cultural Center', '폴리네시안 문화 센터|폴리네시안 문화센터|ポリネシア・カルチャー・センター|Polynesian Culture Center'], ['Waikele Premium Outlets', '와이켈레 프리미엄 아울렛|ワイケレ・プレミアム・アウトレット|Waikele Outlets'], ['HNL Terminal 1 - Interisland / Hawaiian Airlines', '공항 터미널 1|공항 1터미널|空港ターミナル1|空港第1ターミナル|airport terminal 1|terminal 1|terminal one|1터미널|터미널 1|ターミナル1|第1ターミナル'], ['HNL Terminal 2 - Overseas & International', '공항 터미널 2|공항 2터미널|空港ターミナル2|空港第2ターミナル|airport terminal 2|terminal 2|terminal two|2터미널|터미널 2|ターミナル2|第2ターミナル'],
];
if (typeof module !== 'undefined') module.exports = { parseSpeech };

const VT = {
  en: { title: 'Book by voice', how: 'Tap Speak, say the trip, then tap Stop. Check every field before you send.', ex: 'Example: "From the airport to Hyatt Regency Waikiki, tomorrow 2:30 PM, 3 people, 4 bags, flight HA 456."', speak: 'Speak', stop: 'Stop', fill: 'Fill in the form', clear: 'Clear', hear: 'Recording. Speak now.', work: 'Turning speech into text…', allow: 'Allow the microphone if your phone asks.', heard: 'What was heard (you can correct it)', kb: 'You can also type here, or use the microphone key on your keyboard, then tap “Fill in the form”.', priv: 'The recording is sent to our server only to turn it into text. We do not store it.', err: { denied: 'The microphone is blocked. Allow the microphone for this site or app in your phone settings, then try again.', nomic: 'No microphone was found.', taken: 'Another app is using the microphone. Close it (a call, a voice chat or a recorder) and try again.', browser: 'This browser cannot record. Open the page in Safari or Chrome, not inside another app.', mic: 'The microphone did not work. Close other apps that use it and try again.', quiet: 'No speech was heard. Hold the phone closer and try again.', too_many_attempts: 'Too many tries. Please wait 10 minutes.', voice_unavailable: 'Speech recognition is busy right now. Please try again.', offline: 'No connection. Check your internet and try again.', other: 'Something went wrong. Please try again.' }, got: 'Filled in', check: 'Please check these fields.', need: 'Still needed', none: 'No booking details were found. Say the places, date, time and number of people.', drive: 'Use this only when the car is stopped.', nohotel: 'hotel or address', ask: { phone: 'phone number', seat: 'type of child seat (infant or booster)', date: 'date', time: 'time (say AM or PM)', time10: 'time in 10-minute steps', two: 'one date and time only (two were heard)', place: 'pickup and drop-off places', people: 'number of people', arrival: 'pickup time (an arrival time was heard)', again: 'You corrected yourself. Clear the box and say it once more in one sentence.' }, lang: 'Voice language' },
  ja: { title: '音声で予約', how: '「話す」を押して内容を話し、「停止」を押してください。送信前にすべての項目をご確認ください。', ex: '例:「明日の午後2時半、空港からハイアットリージェンシーまで、3人、荷物4つ、ハワイアン航空456便」', speak: '話す', stop: '停止', fill: 'フォームに入力', clear: '消す', hear: '録音中です。お話しください。', work: '音声を文字にしています…', allow: '確認が出たら、マイクを許可してください。', heard: '聞き取った内容(修正できます)', kb: '直接入力するか、キーボードのマイクで話してから「フォームに入力」を押すこともできます。', priv: '録音は文字に変換するためだけにサーバーへ送られ、保存されません。', err: { denied: 'マイクがブロックされています。スマホの設定でこのサイトまたはアプリのマイクを許可して、もう一度お試しください。', nomic: 'マイクが見つかりません。', taken: '他のアプリがマイクを使用しています。通話、音声チャット、録音アプリを閉じて、もう一度お試しください。', browser: 'このブラウザでは録音できません。他のアプリ内ではなく、SafariまたはChromeで開いてください。', mic: 'マイクが動作しませんでした。マイクを使用中の他のアプリを閉じて、もう一度お試しください。', quiet: '音声が聞こえませんでした。スマホを近づけて、もう一度お試しください。', too_many_attempts: '回数が多すぎます。10分ほどお待ちください。', voice_unavailable: '音声認識が混み合っています。もう一度お試しください。', offline: '接続がありません。通信状況を確認してください。', other: '問題が発生しました。もう一度お試しください。' }, got: '入力しました', check: '内容をご確認ください。', need: '未入力の項目', none: '予約内容が見つかりませんでした。場所、日付、時間、人数を話してください。', drive: '必ず停車中にご使用ください。', nohotel: 'ホテル名または住所', ask: { phone: '電話番号', seat: 'シートの種類(乳児用またはブースター)', date: '日付', time: '時間(午前か午後もお話しください)', time10: '10分単位の時間', two: '日付と時間は1つだけ(2つ聞こえました)', place: 'お迎え場所と行き先', people: '人数', arrival: 'お迎え時間(到着時間と聞こえました)', again: '言い直しがありました。入力欄を消して、もう一度一文でお話しください。' }, lang: '音声の言語' },
  ko: { title: '말로 예약하기', how: '말하기를 누르고 말한 뒤 멈추기를 누르세요. 보내기 전에 모든 칸을 꼭 확인해 주세요.', ex: '예: "내일 오후 2시 30분 공항에서 하얏트 리젠시까지 3명, 가방 4개, 하와이안항공 456편"', speak: '말하기', stop: '멈추기', fill: '예약 칸 채우기', clear: '지우기', hear: '녹음 중입니다. 말씀하세요.', work: '말을 글로 바꾸는 중…', allow: '휴대폰이 물으면 마이크를 허용해 주세요.', heard: '알아들은 내용 (고칠 수 있습니다)', kb: '글로 적거나 키보드의 마이크로 말한 뒤 "예약 칸 채우기"를 눌러도 됩니다.', priv: '녹음은 글로 바꾸기 위해서만 서버로 보내며 저장하지 않습니다.', err: { denied: '마이크가 차단되어 있습니다. 휴대폰 설정에서 이 사이트나 앱의 마이크를 허용하고 다시 해 주세요.', nomic: '마이크를 찾을 수 없습니다.', taken: '다른 앱이 마이크를 쓰고 있습니다. 통화, 음성 대화, 녹음 앱을 닫고 다시 해 주세요.', browser: '이 브라우저에서는 녹음할 수 없습니다. 카카오톡 같은 앱 안이 아니라 Safari나 Chrome에서 열어 주세요.', mic: '마이크가 작동하지 않았습니다. 마이크를 쓰는 다른 앱을 닫고 다시 해 주세요.', quiet: '말소리가 들리지 않았습니다. 휴대폰을 가까이 대고 다시 말해 주세요.', too_many_attempts: '시도가 너무 많습니다. 10분 뒤에 다시 해 주세요.', voice_unavailable: '음성 인식이 지금 바쁩니다. 다시 시도해 주세요.', offline: '인터넷 연결이 없습니다. 연결을 확인해 주세요.', other: '문제가 생겼습니다. 다시 시도해 주세요.' }, got: '입력한 내용', check: '내용이 맞는지 확인해 주세요.', need: '더 필요한 내용', none: '예약 내용을 찾지 못했습니다. 장소, 날짜, 시간, 인원을 말해 주세요.', drive: '반드시 차를 세운 뒤에 사용하세요.', nohotel: '호텔 이름 또는 주소', ask: { phone: '전화번호', seat: '카시트 종류 (유아용 또는 부스터)', date: '날짜', time: '시간 (오전·오후도 함께 말해 주세요)', time10: '10분 단위 시간', two: '날짜와 시간은 하나만 (두 개로 들렸습니다)', place: '출발지와 도착지', people: '인원', arrival: '픽업 시간 (도착 시간으로 들렸습니다)', again: '고쳐 말한 부분이 있습니다. 글 칸을 지우고 한 문장으로 다시 말해 주세요.' }, lang: '말하는 언어' },
};
// Records in the page itself (works in Safari, Chrome and installed apps) and lets our own server turn it into text.
// 8-bit mu-law halves the upload without hurting recognition.
const ulaw = x => { const s = x < 0 ? 0x80 : 0, m = Math.min(32635, Math.round(Math.abs(x) * 32767)) + 132; let e = 7; for (let b = 0x4000; e > 0 && !(m & b); b >>= 1) e--; return ~(s | e << 4 | m >> e + 3 & 15) & 255; };
const recorder = {
  ok: () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext)),
  // Mono samples at any rate -> base64 WAV, 16 kHz mu-law. Throws { code: 'quiet' } when there is no sound in it.
  wav(chunks, rate) {
    let len = 0; for (const c of chunks) len += c.length; const src = new Float32Array(len); let o = 0; for (const c of chunks) { src.set(c, o); o += c.length; }
    const step = rate / 16000, n = Math.min(Math.floor(len / step), 16000 * 26), v = new DataView(new ArrayBuffer(44 + n + n % 2)), lows = new Float32Array(n); let peak = 0;
    for (let i = 0; i < n; i++) { let x = 0, c = 0; for (let j = Math.floor(i * step), e = Math.max(j + 1, Math.floor((i + 1) * step)); j < e && j < len; j++) { x += src[j]; c++; } lows[i] = c ? x / c : 0; peak = Math.max(peak, Math.abs(lows[i])); }
    if (n < 4800 || peak < 0.002) throw { code: 'quiet', why: `n ${n} peak ${peak.toFixed(4)}` };
    const gain = Math.min(8, 0.8 / peak); for (let i = 0; i < n; i++) v.setUint8(44 + i, ulaw(lows[i] * gain));
    const w = (p, t) => [...t].forEach((c, k) => v.setUint8(p + k, c.charCodeAt(0))); w(0, 'RIFF'); v.setUint32(4, 36 + n + n % 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 7, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 16000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
    const u = new Uint8Array(v.buffer); let b = ''; for (let i = 0; i < u.length; i += 0x8000) b += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(b);
  },
  async start(onLevel) {
    const AC = window.AudioContext || window.webkitAudioContext; let ctx = new AC(), stream; ctx.resume().catch(() => { });
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { ctx.close().catch(() => { }); throw { code: e.name === 'NotAllowedError' || e.name === 'SecurityError' ? 'denied' : e.name === 'NotFoundError' ? 'nomic' : 'mic', why: e.name }; }
    // Opening the microphone can suspend the audio engine on iPhone; wake it, or start a fresh one.
    if (ctx.state !== 'running') { await Promise.race([ctx.resume().catch(() => { }), new Promise(r => setTimeout(r, 600))]); if (ctx.state !== 'running') { ctx.close().catch(() => { }); ctx = new AC(); await Promise.race([ctx.resume().catch(() => { }), new Promise(r => setTimeout(r, 600))]); } }
    const track = stream.getAudioTracks()[0], pcm = [], parts = [], input = ctx.createMediaStreamSource(stream), rate = ctx.sampleRate; let level = 0, node, mr;
    try { node = ctx.createScriptProcessor(4096, 1, 1); node.onaudioprocess = e => { const x = e.inputBuffer.getChannelData(0); pcm.push(new Float32Array(x)); let q = 0; for (let i = 0; i < x.length; i += 4) q += x[i] * x[i]; level = Math.sqrt(q * 4 / x.length); }; const mute = ctx.createGain(); mute.gain.value = 0; input.connect(node); node.connect(mute); mute.connect(ctx.destination); } catch { }
    try { mr = new MediaRecorder(stream); mr.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); }; mr.start(); } catch { mr = null; }
    const t0 = Date.now(); let heard = 0, quiet = 0, ended = false, timer, yes, no; const done = new Promise((a, b) => { yes = a; no = b; }); done.catch(() => { });
    const stop = async () => {
      if (ended) return; ended = true; clearInterval(timer); const muted = track && track.muted;
      const last = mr && mr.state !== 'inactive' ? new Promise(r => { mr.onstop = r; setTimeout(r, 1500); mr.stop(); }) : null;
      if (node) { node.onaudioprocess = null; try { input.disconnect(); node.disconnect(); } catch { } }
      try {
        let bad; try { yes(this.wav(pcm, rate)); return; } catch (e) { bad = e.code ? e : { code: 'mic', why: String(e.message || e) }; }
        await last;
        if (parts.length) try { const buf = await new Blob(parts, { type: mr.mimeType || parts[0].type }).arrayBuffer(), a = await new Promise((y, n) => { const p = ctx.decodeAudioData(buf, y, n); if (p && p.catch) p.catch(n); }); yes(this.wav([a.getChannelData(0)], a.sampleRate)); return; } catch (e) { if (e && e.code) bad = e; }
        no({ code: muted ? 'taken' : bad.code, why: `${bad.why}; ${ctx.state}; ${rate}; parts ${parts.length}${muted ? '; muted' : ''}` });
      } finally { stream.getTracks().forEach(t => t.stop()); ctx.close().catch(() => { }); }
    };
    timer = setInterval(() => {
      const now = Date.now(); if (level > 0.02) { heard = heard || now; quiet = now; }
      onLevel(Math.min(1, level * 8), Math.floor((now - t0) / 1000));
      if ((heard && now - t0 > 2500 && now - quiet > 2500) || now - t0 > 25000) stop();
    }, 100);
    return { stop, done };
  },
};
// apply(result) fills the form and returns [labels and values filled in, labels still missing].
function voiceBox({ lang, meta, role, apply }) {
  let vl = VT[lang] ? lang : 'en', live = null, run = 0;
  const box = h('details', { class: 'voice' }), draw = () => {
    const t = VT[vl], ta = h('textarea', { 'aria-label': t.title, maxlength: 600, rows: 3 }), msg = h('div', { role: 'status' }), mic = h('button', { type: 'button', class: 'primary big', 'data-mic': '' }, '🎤 ' + t.speak);
    const fill = () => {
      let r; try { r = parseSpeech(ta.value, meta); } catch { r = { ask: [] }; }
      const keys = Object.keys(r).filter(k => k !== 'ask'); if (!keys.length && !r.ask.length) return msg.replaceChildren(h('div', { class: 'msg' }, t.none));
      if (r.ask.includes('again')) return msg.replaceChildren(h('div', { class: 'msg' }, t.ask.again));
      const [got, need] = apply(r, t), more = [...need, ...r.ask.map(a => t.ask[a])];
      msg.replaceChildren(h('div', { class: 'msg good' }, h('strong', {}, `${t.got}. ${t.check}`), h('ul', { class: 'plain' }, got.map(([a, b]) => h('li', {}, `${a}: ${b}`)))), more.length ? h('div', { class: 'note' }, h('strong', {}, t.need), h('ul', { class: 'plain' }, [...new Set(more)].map(x => h('li', {}, x)))) : '');
    };
    const idle = () => { mic.disabled = false; mic.textContent = '🎤 ' + t.speak; };
    const failed = e => {
      const c = t.err[e.code] ? e.code : 'other'; idle();
      msg.replaceChildren(h('div', { class: 'msg' }, h('p', {}, t.err[c]), h('p', { class: 'small' }, t.kb), h('p', { class: 'small' }, `(${c}${e.why ? ': ' + e.why : ''})`)));
      api('POST', '/api/voice-problem', { code: c, why: String(e.why || '').slice(0, 120), lang: vl, app: matchMedia('(display-mode: standalone)').matches }).catch(() => { });
    };
    mic.addEventListener('click', async () => {
      if (live) return live.stop();
      const my = ++run; msg.replaceChildren(h('p', {}, t.allow)); mic.disabled = true;
      try {
        if (!recorder.ok()) throw { code: 'browser', why: navigator.mediaDevices ? 'AudioContext' : 'mediaDevices' };
        const bar = h('meter', { min: 0, max: 1, value: 0, 'aria-label': t.hear }), sec = h('strong', {}, '0:00');
        live = await recorder.start((lv, s) => { bar.value = lv; sec.textContent = '0:' + String(s).padStart(2, '0'); });
        mic.disabled = false; mic.textContent = '■ ' + t.stop; msg.replaceChildren(h('div', { class: 'note', 'data-rec': '' }, h('p', {}, '🔴 ', t.hear, ' ', sec), bar));
        const wav = await live.done; live = null; if (my !== run) return idle();
        mic.disabled = true; mic.textContent = t.work; msg.replaceChildren(h('p', {}, t.work));
        const r = await api('POST', '/api/transcribe?lang=' + vl, wav); if (my !== run) return;
        if (!r.text) throw { code: 'quiet', why: 'no words' };
        ta.value = [ta.value.trim(), r.text].filter(Boolean).join(', '); idle(); fill();
      } catch (e) { live = null; if (my === run) failed(e.code ? e : { code: 'other', why: String(e.message || e) }); }
    });
    box.replaceChildren(h('summary', {}, '🎤 ' + t.title), h('p', { class: 'small' }, t.how), role === 'driver' ? h('p', { class: 'small gold' }, t.drive) : '',
      h('div', { class: 'seg', role: 'group', 'aria-label': t.lang }, [['en', 'English'], ['ja', '日本語'], ['ko', '한국어']].map(([k, l]) => h('button', { type: 'button', 'aria-pressed': String(vl === k), onclick: () => { run++; if (live) { live.stop(); live = null; } vl = k; draw(); } }, l))),
      h('p', { class: 'mute small ex' }, t.ex), mic, msg, h('label', {}, t.heard, ta), h('div', { class: 'acts' }, h('button', { type: 'button', onclick: fill }, t.fill), h('button', { type: 'button', onclick: () => { ta.value = ''; msg.replaceChildren(); } }, t.clear)), h('p', { class: 'mute small' }, t.priv));
  };
  draw(); return box;
}
