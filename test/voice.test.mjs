import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'fs';
const m = { exports: {} }; new Function('module', readFileSync('web/voice.js', 'utf8'))(m);
const zones = JSON.parse(readFileSync('data/zones.json')), places = JSON.parse(readFileSync('data/places.json')).map(p => [p[0], p[1]]);
const today = '2026-12-24'; // a Thursday
const HNL = 'Daniel K. Inouye International Airport (HNL)', HY = 'Hyatt Regency Waikiki Beach Resort & Spa', AU = 'Aulani, A Disney Resort & Spa';
const c = (text, want) => test(text, () => { const r = m.exports.parseSpeech(text, { today, zones, places }); for (const [k, v] of Object.entries({ ask: [], ...want })) assert.deepEqual(k === 'from' || k === 'to' ? r[k]?.[0] || r[k]?.[1] : r[k], v, `${k} in ${JSON.stringify(r)}`); });
// Korean
c('내일 오후 2시 30분 공항에서 하얏트 리젠시까지 3명, 가방 4개, 하와이안항공 456편', { from: HNL, to: HY, pickup_date: '2026-12-25', pickup_time: '14:30', passengers: 3, bags: 4, flight: 'HA456' });
c('12월 28일 오전 9시 아울라니에서 공항까지 두 명이고 가방 두 개예요', { from: AU, to: HNL, pickup_date: '2026-12-28', pickup_time: '09:00', passengers: 2, bags: 2 });
c('공항에서 와이키키까지 모레 오후 3시', { from: HNL, to: 'waikiki', pickup_date: '2026-12-26', pickup_time: '15:00' });
c('와이키키 하얏트 리젠시에서 코올리나 아울라니로 금요일 저녁 7시 반 어른 2명 아이 1명', { from: HY, to: AU, pickup_date: '2026-12-25', pickup_time: '19:30', passengers: 3 });
c('1월 3일 3시 공항에서 와이키키', { pickup_date: '2027-01-03', pickup_time: undefined, from: HNL, to: 'waikiki', ask: ['time'] });
c('공항에서 호텔 리뉴로 28일 오후 2시 15분 대한항공 053편 카시트 하나', { to: 'Hotel Renew', pickup_date: '2026-12-28', pickup_time: undefined, flight: 'KE053', ask: ['seat', 'time10'] });
c('유아 카시트 1개 부스터 2개 총 5명 어른 2명 아이 3명', { infant: 1, booster: 2, passengers: 5 });
c('이름은 김하나이고 전화번호는 010-1234-5678', { name: '김하나', phone: ['+82', '010-1234-5678'.replace(/\D/g, '')] });
c('왕복으로 와이키키에서 쿠알로아 랜치까지 내일 오전 8시 돌아오는 건 내일 오후 5시', { trip: 'round_trip', to: 'Kualoa Ranch', from: 'waikiki', pickup_time: '08:00', return_time: '17:00', return_date: '2026-12-25' });
c('밤 11시 공항에서 셰라톤 와이키키까지 세 분', { pickup_time: '23:00', passengers: 3, to: 'Sheraton Waikiki Beach Resort' });
c('카시트 필요 없어요 공항에서 와이키키', { infant: undefined, from: HNL });
c('다음 주 월요일 정오', { pickup_date: '2026-12-28', pickup_time: '12:00' });
c('프리미엄으로 공항에서 터틀베이 리조트까지', { tier: 'premium', to: 'The Ritz-Carlton Oʻahu, Turtle Bay' });
// English
c('From the airport to Hyatt Regency Waikiki, tomorrow 2:30 PM, 3 people, 4 bags, flight HA 456.', { from: HNL, to: HY, pickup_date: '2026-12-25', pickup_time: '14:30', passengers: 3, bags: 4, flight: 'HA456' });
c("Pick up at Aulani going to the airport on December 28th at 9 a.m. for two adults and one child with three suitcases", { from: AU, to: HNL, pickup_date: '2026-12-28', pickup_time: '09:00', passengers: 3, bags: 3 });
c('airport to Waikiki Saturday at 5 30 pm two passengers no luggage', { from: HNL, to: 'waikiki', pickup_date: '2026-12-26', pickup_time: '17:30', passengers: 2, bags: 0 });
c('I need a ride to the airport from Hotel Renew at 6 o\'clock in the morning tomorrow', { from: 'Hotel Renew', to: HNL, pickup_time: '06:00' });
c('from Waikiki to the airport tomorrow at 7', { pickup_time: undefined, ask: ['time'] });
c('next Friday noon from Waikiki to Pearl Harbor', { pickup_date: undefined, pickup_time: '12:00', to: 'Pearl Harbor', ask: ['date'] });
c('two booster seats and an infant seat, 4 people, my name is John Smith, 808-555-0123', { booster: 2, infant: 1, passengers: 4, name: 'John Smith', phone: ['+1', '8085550123'] });
c('United 1175 from terminal 2 to Hilton Hawaiian Village', { flight: 'UA1175', from: 'HNL Terminal 2 - Overseas & International', to: 'Hilton Hawaiian Village Waikiki Beach Resort' });
c('no car seat, round trip Waikiki to Polynesian Cultural Center', { trip: 'round_trip', to: 'Polynesian Cultural Center' });
// Japanese
c('明日の午後2時半、空港からハイアットリージェンシーまで、3人、荷物4つ、ハワイアン航空456便', { from: HNL, to: HY, pickup_date: '2026-12-25', pickup_time: '14:30', passengers: 3, bags: 4, flight: 'HA456' });
c('12月28日午前9時にアウラニから空港まで大人2人子供1人スーツケース3つ', { from: AU, to: HNL, pickup_date: '2026-12-28', pickup_time: '09:00', passengers: 3, bags: 3 });
c('明後日の3時に空港からワイキキまで', { pickup_date: '2026-12-26', pickup_time: undefined, to: 'waikiki', ask: ['time'] });
c('来週の月曜日の夜7時、ワイキキからホノルル空港へ二人', { pickup_date: '2026-12-28', pickup_time: '19:00', from: 'waikiki', to: HNL, passengers: 2 });
c('名前は田中太郎です。電話は090-1234-5678。ベビーシート1台', { name: '田中太郎', phone: ['+81', '09012345678'], infant: 1 });
c('チャイルドシートも必要です。JAL784便で空港からシェラトンワイキキ', { flight: 'JL784', from: HNL, to: 'Sheraton Waikiki Beach Resort', ask: ['seat'] });
// Found while testing with fresh sentences: each of these was misread once
c('유나이티드 1175편 내일 오후 다섯시 삼십분', { pickup_time: '17:30', flight: 'UA1175' }); c('내일 오후 다섯시 삼십오분', { pickup_time: undefined, ask: ['time10'] });
c('공항에 내일 오후 3시까지 가야 해요 와이키키에서', { pickup_time: undefined, pickup_date: '2026-12-25', from: 'waikiki', to: HNL, ask: ['arrival'] });
c("I'm landing at 2:10 PM tomorrow on Delta 837 and staying at the Hyatt Regency Waikiki", { pickup_time: undefined, to: HY, flight: 'DL837', ask: ['arrival'] });
c('午後3時に空港に着きます', { pickup_time: undefined, ask: ['arrival'] });
c('저희는 어른 둘 아이 둘이고 짐은 네 개예요', { passengers: 4, bags: 4 }); c('family of four, 5 suitcases', { passengers: 4, bags: 5 });
c('3명, 아니 4명 공항에서 와이키키', { passengers: undefined, from: undefined, ask: ['again'] }); c('3 people, sorry 4 people', { passengers: undefined, ask: ['again'] }); c('3人、いや4人です', { passengers: undefined, ask: ['again'] });
c('3명이고 아이 1명', { passengers: undefined, ask: ['people'] }); c('세 시간 투어', { pickup_time: undefined }); c('30분 뒤에 공항에서 와이키키', { pickup_time: undefined, ask: ['time'] });
c('half past two pm tomorrow', { pickup_time: undefined, ask: ['time'] }); c('내일 오후 3시 10분 전', { pickup_time: undefined, ask: ['time'] });
c('airport to 2500 Kalakaua Avenue Waikiki tomorrow 1 PM', { to: '2500 Kalakaua Avenue', pickup_time: '13:00' }); c('two cars on May 5 at 10 am from Waikiki to Kualoa Ranch', { vehicles: 2, pickup_date: '2027-05-05' });
c('午後二時三十分 空港からワイキキ', { pickup_time: '14:30' }); c('大人二人と子供一人', { passengers: 3 });
c('와이키키 비치 메리어트에서 폴리네시안 문화 센터 왕복 토요일 오전 11시 저녁 9시 6명', { trip: 'round_trip', to: 'Polynesian Cultural Center', pickup_time: '11:00', return_time: '21:00', passengers: 6 });
c('폴리네시안 문화 센터', { pickup_time: undefined, ask: ['place'] }); c('내일오후네시 공항에서 와이키키', { pickup_time: '16:00' }); c('내일 오후네시반', { pickup_time: '16:30' });
c('Halekulani to the airport on the 27th at 8 PM three of us', { pickup_date: '2026-12-27', pickup_time: '20:00', passengers: 3 }); c('Tuesday 10 AM Aulani to Waikele outlets and back', { trip: 'round_trip', to: 'Waikele Premium Outlets' });
// Exactly what the recogniser returned for the spoken test files
c('From the airport to Hyatt Regency Waikiki, tomorrow at 2.30 PM, 3 people, 4 bags, flight HA 456.', { from: HNL, to: HY, pickup_date: '2026-12-25', pickup_time: '14:30', passengers: 3, bags: 4, flight: 'HA456' });
c('Pick up a Aulani going to the airport on December 28th at 9 AM, two adults and one child.', { from: AU, to: HNL, pickup_date: '2026-12-28', pickup_time: '09:00', passengers: 3 });
c('明日の午後2時半、空港からハイアットリージェンシーまで、3人、荷物4つ、ハワイアン航空456便。', { from: HNL, to: HY, pickup_time: '14:30', flight: 'HA456' });
c('12月28日の午前9時に、アウラニから空港まで、大人2人、子供1人です。', { from: AU, to: HNL, pickup_date: '2026-12-28', pickup_time: '09:00', passengers: 3 });
// Nothing to find, and awkward input
c('안녕하세요', {}); c('hello, how are you', {}); c('', {});
test('odd input never throws', () => { for (const x of ['((((', '+++', '99월 99일 99시 99분', '2/30 at 25:99', '\\d+', 'from from to to', '시시시', '1'.repeat(600), '🎤🎤']) m.exports.parseSpeech(x, { today, zones, places }); });
for (const D of ['EN', 'JA']) test('every office phrase exists in ' + D, () => {
  const s = readFileSync('web/admin.js', 'utf8'), at = s.indexOf(`const ${D} = `) + 11, EN = new Function('return ' + s.slice(at, s.indexOf('\n  };', at) + 4))(), keys = [...s.matchAll(/tr\('((?:[^'\\]|\\.)*)'\)/g)].map(m => new Function(`return '${m[1]}'`)());
  assert.ok(keys.length > 150); for (const k of keys) assert.ok(EN[k], k);
  for (const [k, v] of Object.entries(EN)) { assert.ok(!/[가-힣]/.test(v), v); assert.equal(k.split('{}').length, v.split('{}').length, k); }
});
