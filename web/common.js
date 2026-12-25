'use strict';
const OFFICE = '808-600-4207', OFFICE_TEL = '+18086004207';
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v === null || v === undefined) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'value') e.value = v; else if (k === 'checked') e.checked = v; else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(9)) if (c !== null && c !== undefined && c !== false) e.append(c.nodeType ? c : String(c));
  return e;
}
const $ = id => document.getElementById(id);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { } } };
// Installed apps can keep an old page open for days. Every answer carries the server's version; when it differs, the page
// reloads itself as soon as nothing would be lost, and otherwise offers a button.
const MY_BUILD = '__BUILD__';
let dirty = false; addEventListener('input', () => { dirty = true; }, true);
const updater = {
  want: '',
  seen(b) { if (b && !MY_BUILD.startsWith('__') && b !== MY_BUILD && b !== this.want) { this.want = b; this.go(); } },
  busy: () => dirty || !!document.querySelector('dialog[open], .msg.good .code, [data-rec]'),
  go(force) {
    if (!this.want) return; let last = {}; try { last = JSON.parse(sessionStorage.getItem('kt_upd')) || {}; } catch { }
    const again = last.b === this.want && Date.now() - last.t < 60000; // a new version takes a minute to reach every server
    if (force || (!this.busy() && !again)) { try { sessionStorage.setItem('kt_upd', JSON.stringify({ b: this.want, t: Date.now() })); } catch { } return location.reload(); }
    if (!$('upd')) document.body.prepend(h('div', { id: 'upd', role: 'status' }, h('span', {}, { ko: '새 버전이 있습니다.', ja: '新しいバージョンがあります。', zh: '有新版本。', es: 'Hay una versión nueva.' }[document.documentElement.lang] || 'A new version is ready.'), h('button', { onclick: () => this.go(true) }, { ko: '업데이트', ja: '更新', zh: '更新', es: 'Actualizar' }[document.documentElement.lang] || 'Update')));
  },
  check() { if (document.hidden) return; if (updater.want) updater.go(); else fetch('/api/version', { cache: 'no-store' }).then(r => updater.seen(r.headers.get('x-kt-build'))).catch(() => { }); },
};
document.addEventListener('visibilitychange', updater.check); addEventListener('pageshow', e => { if (e.persisted) updater.check(); }); setInterval(updater.check, 120000);
async function api(method, path, body) {
  let r;
  try { r = await fetch(path, { method, credentials: 'same-origin', headers: method === 'GET' ? {} : { 'content-type': typeof body === 'string' ? 'text/plain' : 'application/json' }, body: method === 'GET' ? undefined : typeof body === 'string' ? body : JSON.stringify(body || {}) }); } catch { throw Object.assign(new Error('offline'), { code: 'offline' }); }
  updater.seen(r.headers.get('x-kt-build'));
  const d = await r.json().catch(() => ({ error: 'server_error' }));
  if (!r.ok) throw Object.assign(new Error(d.error), { code: d.error, data: d, status: r.status });
  return d;
}
const money = c => '$' + (c % 100 ? (c / 100).toFixed(2) : c / 100);
const uuid = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
const LOC = { en: 'en-US', ko: 'ko-KR', ja: 'ja-JP', zh: 'zh-CN', es: 'es-US' };
const showDate = (d, l) => new Intl.DateTimeFormat(LOC[l] || 'en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z'));
const showTime = (t, l) => new Intl.DateTimeFormat(LOC[l] || 'en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date('2026-01-01T' + t + ':00Z'));
const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const CC = [['+1', '+1 US / Canada'], ['+82', '+82 한국 Korea'], ['+81', '+81 日本 Japan'], ['+86', '+86 中国 China'], ['+44', '+44 UK'], ['+49', '+49 Germany'], ['+61', '+61 Australia'], ['+64', '+64 New Zealand'], ['+852', '+852 Hong Kong'], ['+886', '+886 Taiwan'], ['+34', '+34 Spain'], ['+52', '+52 Mexico'], ['+33', '+33 France'], ['+63', '+63 Philippines'], ['+65', '+65 Singapore'], ['', 'Other (+…)']];
function fullPhone(cc, n) {
  n = n.trim(); if (n.startsWith('+')) return '+' + n.replace(/\D/g, '');
  let d = n.replace(/\D/g, ''); if (!cc) return d;
  if (cc === '+1') { if (d.length === 11 && d[0] === '1') d = d.slice(1); if (d.length !== 10) return ''; } else d = d.replace(/^0/, '');
  return cc + d;
}
const T = {
  en: { tagline: 'Private airport and hotel transfers on Oahu', sub: 'Fixed fares with tax included. No payment is taken on this page.', book: 'Book', find: 'My booking', oneway: 'One way', round: 'Round trip', from: 'Pickup', to: 'Drop-off', place: 'Hotel, address or place', area: 'Area', choose: 'Choose an area', swap: 'Swap pickup and drop-off', service: 'Service', economy: 'Economy', premium: 'Premium', vip: 'VIP', date: 'Pickup date', time: 'Pickup time', rdate: 'Return date', rtime: 'Return time', ctime: 'Choose a time', airline: 'Airline', flight: 'Flight number', rflight: 'Return flight number (optional)', pax: 'Passengers', bags: 'Bags', cars: 'Vehicles', infant: 'Infant seats', booster: 'Booster seats', name: 'Full name', cc: 'Country code', phone: 'Mobile number', email: 'Email', optional: 'optional', notes: 'Requests', total: 'Total fare', confirmfare: 'We will confirm the fare', confirmwhy: 'This trip has no fixed online fare. The office will send you the fare before you agree to anything.', fillfare: 'Choose both areas and a time to see the fare.', includes: 'Includes', seats: 'seats', late: 'late-night fee', send: 'Request booking', sending: 'Sending…', done: 'Request received', donetext: 'Your ride is not confirmed yet. We will check it and message you to confirm.', yourcode: 'Your booking code', keep: 'Keep this code. You can check your booking with it and the last 4 digits of your phone.', another: 'Make another booking', look: 'Find booking', last4: 'Last 4 digits of your phone', code: 'Booking code', driver: 'Your driver', driverlater: 'Driver details appear here from 1 hour before pickup.', call: 'Call', change: 'To change or cancel, call or text', policy: 'Before you book', inbound: 'Return fare is included in the outbound fare.', hawaii: 'All times are Hawaii time.',
    rules: ['Cancel 48 hours or more before pickup for a full refund. Later cancellations are not refunded, except for weather, flight delays or emergencies.', 'If we cannot reach you within 10 minutes after the pickup time, the booking is treated as a no-show.', 'Hotel pickup: please wait in front of the lobby 5 minutes early.', 'Airport pickup without phone service or roaming: tell us in advance and set the pickup time at least 1 hour 10 minutes after landing.', 'New customers with an Economy airport pickup may be asked for a $10 card deposit. We send the payment link separately.'],
    st: { pending: 'Waiting for confirmation', confirmed: 'Confirmed', accepted: 'Confirmed', on_the_way: 'Driver on the way', arrived: 'Driver has arrived', picked_up: 'On your trip', completed: 'Completed', cancelled: 'Cancelled', no_show: 'No-show' } },
  ko: { tagline: '오아후 공항·호텔 프라이빗 송영', sub: '세금이 포함된 정액 요금입니다. 이 페이지에서는 결제하지 않습니다.', book: '예약하기', find: '내 예약 확인', oneway: '편도', round: '왕복', from: '출발지', to: '도착지', place: '호텔, 주소 또는 장소', area: '지역', choose: '지역을 선택하세요', swap: '출발지와 도착지 바꾸기', service: '서비스', economy: '이코노미', premium: '프리미엄', vip: 'VIP', date: '픽업 날짜', time: '픽업 시간', rdate: '돌아오는 날짜', rtime: '돌아오는 시간', ctime: '시간을 선택하세요', airline: '항공사', flight: '항공편 번호', rflight: '돌아가는 항공편 번호 (선택)', pax: '인원', bags: '가방', cars: '차량 수', infant: '유아 카시트', booster: '부스터 시트', name: '성함', cc: '국가 번호', phone: '휴대전화 번호', email: '이메일', optional: '선택', notes: '요청 사항', total: '총 요금', confirmfare: '요금 확인 후 안내', confirmwhy: '이 구간은 온라인 정액 요금이 없습니다. 사무실에서 먼저 요금을 안내해 드리며, 동의하신 뒤에 예약이 확정됩니다.', fillfare: '출발·도착 지역과 시간을 선택하면 요금이 표시됩니다.', includes: '포함', seats: '카시트', late: '심야 요금', send: '예약 요청하기', sending: '전송 중…', done: '예약 요청을 받았습니다', donetext: '아직 확정된 예약이 아닙니다. 확인 후 메시지로 확정해 드립니다.', yourcode: '예약 번호', keep: '이 번호를 보관해 주세요. 전화번호 마지막 4자리와 함께 입력하면 예약을 확인할 수 있습니다.', another: '다른 예약 하기', look: '예약 찾기', last4: '전화번호 마지막 4자리', code: '예약 번호', driver: '담당 드라이버', driverlater: '드라이버 정보는 픽업 1시간 전부터 여기에 표시됩니다.', call: '전화', change: '변경이나 취소는 전화 또는 문자로 연락해 주세요', policy: '예약 전 확인 사항', inbound: '돌아오는 편 요금은 가는 편 요금에 포함되어 있습니다.', hawaii: '모든 시간은 하와이 시간입니다.',
    rules: ['픽업 48시간 전까지 취소하면 전액 환불됩니다. 이후에는 환불되지 않습니다. 단, 날씨, 항공편 지연, 응급 상황은 환불됩니다.', '픽업 시간 후 10분 안에 연락이 되지 않으면 노쇼로 처리됩니다.', '호텔 픽업: 5분 전에 로비 앞에서 기다려 주세요.', '공항 픽업인데 전화나 로밍을 사용하실 수 없다면 미리 알려 주시고, 픽업 시간을 착륙 후 최소 1시간 10분으로 정해 주세요.', '이코노미 공항 픽업을 처음 이용하시는 분께는 카드 예약금 $10을 요청할 수 있습니다. 결제 링크는 따로 보내 드립니다.'],
    st: { pending: '확정 대기', confirmed: '확정', accepted: '확정', on_the_way: '드라이버 이동 중', arrived: '드라이버 도착', picked_up: '이동 중', completed: '완료', cancelled: '취소', no_show: '노쇼' } },
  ja: { tagline: 'オアフ島の空港・ホテル専用送迎', sub: '税込みの定額料金です。このページでお支払いはありません。', book: '予約する', find: '予約の確認', oneway: '片道', round: '往復', from: 'お迎え場所', to: '行き先', place: 'ホテル、住所、施設名', area: 'エリア', choose: 'エリアを選択', swap: 'お迎え場所と行き先を入れ替える', service: 'サービス', economy: 'エコノミー', premium: 'プレミアム', vip: 'VIP', date: 'お迎え日', time: 'お迎え時間', rdate: '復路の日付', rtime: '復路の時間', ctime: '時間を選択', airline: '航空会社', flight: '便名', rflight: '復路の便名(任意)', pax: '人数', bags: '荷物', cars: '車の台数', infant: '乳児用シート', booster: 'ブースターシート', name: 'お名前', cc: '国番号', phone: '携帯電話番号', email: 'メールアドレス', optional: '任意', notes: 'ご要望', total: '合計料金', confirmfare: '料金を確認してご連絡します', confirmwhy: 'この区間にはオンラインの定額料金がありません。先に料金をご案内し、ご了承いただいてから予約を確定します。', fillfare: 'エリアと時間を選ぶと料金が表示されます。', includes: '内訳', seats: 'シート', late: '深夜料金', send: '予約をリクエスト', sending: '送信中…', done: 'リクエストを受け付けました', donetext: '予約はまだ確定していません。確認後、メッセージで確定のご連絡をします。', yourcode: '予約番号', keep: 'この番号を保管してください。電話番号の下4桁と合わせて予約を確認できます。', another: '別の予約をする', look: '予約を検索', last4: '電話番号の下4桁', code: '予約番号', driver: '担当ドライバー', driverlater: 'ドライバー情報はお迎えの1時間前からここに表示されます。', call: '電話', change: '変更・キャンセルは電話またはSMSでご連絡ください', policy: 'ご予約の前に', inbound: '復路の料金は往路の料金に含まれています。', hawaii: '時間はすべてハワイ時間です。',
    rules: ['お迎えの48時間前までのキャンセルは全額返金します。それ以降は返金できません。ただし、天候、フライトの遅延、緊急の場合は返金します。', 'お迎え時間から10分以内にご連絡が取れない場合は、ノーショーとして扱います。', 'ホテルでのお迎え:5分前にロビー前でお待ちください。', '空港でのお迎えで電話やローミングを使えない場合は、事前にお知らせのうえ、お迎え時間を着陸から1時間10分以上後に設定してください。', 'エコノミーの空港お迎えを初めてご利用の方には、カードで$10のデポジットをお願いすることがあります。支払いリンクは別途お送りします。'],
    st: { pending: '確認待ち', confirmed: '確定', accepted: '確定', on_the_way: 'ドライバー移動中', arrived: 'ドライバー到着', picked_up: '乗車中', completed: '完了', cancelled: 'キャンセル', no_show: 'ノーショー' } },
  zh: { tagline: '瓦胡岛机场与酒店专车接送', sub: '含税固定价格。本页面不收取任何费用。', book: '预订', find: '我的预订', oneway: '单程', round: '往返', from: '上车地点', to: '下车地点', place: '酒店、地址或地点', area: '区域', choose: '请选择区域', swap: '交换上车和下车地点', service: '服务', economy: '经济型', premium: '高级型', vip: 'VIP', date: '接车日期', time: '接车时间', rdate: '返程日期', rtime: '返程时间', ctime: '请选择时间', airline: '航空公司', flight: '航班号', rflight: '返程航班号(选填)', pax: '乘客人数', bags: '行李', cars: '车辆数', infant: '婴儿座椅', booster: '增高座椅', name: '姓名', cc: '国家代码', phone: '手机号码', email: '电子邮箱', optional: '选填', notes: '特殊要求', total: '总价', confirmfare: '价格需确认', confirmwhy: '此路线没有在线固定价格。我们会先告知价格,您同意后才会确认预订。', fillfare: '选择区域和时间后即可查看价格。', includes: '包含', seats: '座椅', late: '深夜附加费', send: '提交预订', sending: '提交中…', done: '已收到您的请求', donetext: '预订尚未确认。我们核实后会发消息确认。', yourcode: '预订编号', keep: '请保存此编号。凭编号和手机号后4位可查询预订。', another: '再预订一次', look: '查询预订', last4: '手机号后4位', code: '预订编号', driver: '您的司机', driverlater: '司机信息将在接车前1小时显示在这里。', call: '电话', change: '如需更改或取消,请致电或发短信', policy: '预订须知', inbound: '返程费用已包含在去程价格中。', hawaii: '所有时间均为夏威夷时间。',
    rules: ['接车前48小时或更早取消可全额退款。之后取消不予退款,但天气、航班延误或紧急情况除外。', '接车时间后10分钟内无法联系到您,将视为未到。', '酒店接车:请提前5分钟在大堂门前等候。', '机场接车且无法使用电话或漫游时,请提前告知,并将接车时间设为降落后至少1小时10分钟。', '首次使用经济型机场接车的客人可能需要用银行卡支付$10订金。付款链接会另行发送。'],
    st: { pending: '等待确认', confirmed: '已确认', accepted: '已确认', on_the_way: '司机正在途中', arrived: '司机已到达', picked_up: '行程中', completed: '已完成', cancelled: '已取消', no_show: '未到' } },
  es: { tagline: 'Traslados privados al aeropuerto y hoteles en Oahu', sub: 'Tarifas fijas con impuestos incluidos. En esta página no se cobra nada.', book: 'Reservar', find: 'Mi reserva', oneway: 'Solo ida', round: 'Ida y vuelta', from: 'Recogida', to: 'Destino', place: 'Hotel, dirección o lugar', area: 'Zona', choose: 'Elija una zona', swap: 'Intercambiar recogida y destino', service: 'Servicio', economy: 'Económico', premium: 'Premium', vip: 'VIP', date: 'Fecha de recogida', time: 'Hora de recogida', rdate: 'Fecha de vuelta', rtime: 'Hora de vuelta', ctime: 'Elija una hora', airline: 'Aerolínea', flight: 'Número de vuelo', rflight: 'Vuelo de vuelta (opcional)', pax: 'Pasajeros', bags: 'Maletas', cars: 'Vehículos', infant: 'Sillas de bebé', booster: 'Asientos elevadores', name: 'Nombre completo', cc: 'Código de país', phone: 'Número de móvil', email: 'Correo electrónico', optional: 'opcional', notes: 'Peticiones', total: 'Tarifa total', confirmfare: 'Le confirmaremos la tarifa', confirmwhy: 'Este trayecto no tiene tarifa fija en línea. Le enviaremos el precio antes de confirmar la reserva.', fillfare: 'Elija las zonas y la hora para ver la tarifa.', includes: 'Incluye', seats: 'sillas', late: 'recargo nocturno', send: 'Solicitar reserva', sending: 'Enviando…', done: 'Solicitud recibida', donetext: 'Su reserva aún no está confirmada. La revisaremos y le enviaremos un mensaje.', yourcode: 'Código de reserva', keep: 'Guarde este código. Con él y los últimos 4 dígitos de su teléfono puede consultar la reserva.', another: 'Hacer otra reserva', look: 'Buscar reserva', last4: 'Últimos 4 dígitos del teléfono', code: 'Código de reserva', driver: 'Su conductor', driverlater: 'Los datos del conductor aparecen aquí 1 hora antes de la recogida.', call: 'Llamar', change: 'Para cambiar o cancelar, llame o envíe un SMS', policy: 'Antes de reservar', inbound: 'La vuelta está incluida en la tarifa de ida.', hawaii: 'Todas las horas son de Hawái.',
    rules: ['Cancelación 48 horas o más antes de la recogida: reembolso completo. Después no hay reembolso, salvo por clima, retraso de vuelo o emergencia.', 'Si no logramos contactarle en los 10 minutos posteriores a la hora de recogida, se considera ausencia.', 'Recogida en hotel: espere frente al vestíbulo 5 minutos antes.', 'Recogida en el aeropuerto sin teléfono o roaming: avísenos con antelación y fije la recogida al menos 1 hora y 10 minutos después del aterrizaje.', 'A los clientes nuevos con recogida Económica en el aeropuerto se les puede pedir un depósito de $10 con tarjeta. El enlace de pago se envía aparte.'],
    st: { pending: 'Pendiente de confirmar', confirmed: 'Confirmada', accepted: 'Confirmada', on_the_way: 'Conductor en camino', arrived: 'El conductor ha llegado', picked_up: 'En viaje', completed: 'Completada', cancelled: 'Cancelada', no_show: 'Ausencia' } },
};
const ERR = {
  en: { offline: 'No connection. Nothing was sent. Check your internet and try again.', from_area_required: 'Choose the pickup area.', to_area_required: 'Choose the drop-off area.', from_place_required: 'Enter the pickup hotel, address or place.', to_place_required: 'Enter the drop-off hotel, address or place.', from_area_mismatch: 'The pickup place is in a different area. Choose it from the list again.', to_area_mismatch: 'The drop-off place is in a different area. Choose it from the list again.', name_required: 'Enter the full name.', phone_required: 'Enter the mobile number.', invalid_phone: 'Check the mobile number and country code.', email_required: 'Enter the email address.', invalid_email: 'Check the email address.', invalid_date: 'Choose the pickup date.', invalid_time: 'Choose the pickup time.', invalid_return_date: 'Choose the return date.', invalid_return_time: 'Choose the return time.', return_before_pickup: 'The return must be after the pickup.', flight_required: 'Enter the flight number for an airport pickup.', invalid_flight: 'Check the flight number (example: HA456).', time_passed: 'That time has already passed.', too_soon: 'That pickup is too soon to book online. Please call ' + OFFICE + '.', time_blocked: 'Online booking is closed for that time. Please call ' + OFFICE + '.', too_far_ahead: 'Choose a date within one year.', same_place: 'Pickup and drop-off are the same.', too_many_seats: 'There are more child seats than passengers.', too_many_attempts: 'Too many tries. Please wait and try again, or call ' + OFFICE + '.', not_found: 'No match. Check the details and try again.', wrong_login: 'That number or PIN is not correct.', changed_elsewhere: 'This job has changed. The list was refreshed.', wait_10_minutes: 'No-show can be reported 10 minutes after the pickup time.', other: 'Something went wrong and nothing was saved. Try again or call ' + OFFICE + '.' },
  ko: { offline: '인터넷 연결이 없어 전송되지 않았습니다. 연결을 확인하고 다시 시도해 주세요.', from_area_required: '출발 지역을 선택해 주세요.', to_area_required: '도착 지역을 선택해 주세요.', from_place_required: '출발 호텔, 주소 또는 장소를 입력해 주세요.', to_place_required: '도착 호텔, 주소 또는 장소를 입력해 주세요.', from_area_mismatch: '출발 장소와 지역이 다릅니다. 목록에서 다시 선택해 주세요.', to_area_mismatch: '도착 장소와 지역이 다릅니다. 목록에서 다시 선택해 주세요.', name_required: '성함을 입력해 주세요.', phone_required: '휴대전화 번호를 입력해 주세요.', invalid_phone: '전화번호와 국가 번호를 확인해 주세요.', email_required: '이메일을 입력해 주세요.', invalid_email: '이메일 주소를 확인해 주세요.', invalid_date: '픽업 날짜를 선택해 주세요.', invalid_time: '픽업 시간을 선택해 주세요.', invalid_return_date: '돌아오는 날짜를 선택해 주세요.', invalid_return_time: '돌아오는 시간을 선택해 주세요.', return_before_pickup: '돌아오는 시간은 픽업 이후여야 합니다.', flight_required: '공항 픽업은 항공편 번호가 필요합니다.', invalid_flight: '항공편 번호를 확인해 주세요 (예: HA456).', time_passed: '이미 지난 시간입니다.', too_soon: '픽업 시간이 너무 가까워 온라인으로 예약할 수 없습니다. ' + OFFICE + '로 전화해 주세요.', time_blocked: '이 시간은 온라인 예약을 받지 않습니다. ' + OFFICE + '로 전화해 주세요.', too_far_ahead: '1년 이내의 날짜를 선택해 주세요.', same_place: '출발지와 도착지가 같습니다.', too_many_seats: '카시트 수가 인원보다 많습니다.', too_many_attempts: '시도가 너무 많습니다. 잠시 후 다시 하시거나 ' + OFFICE + '로 전화해 주세요.', not_found: '일치하는 내용이 없습니다. 다시 확인해 주세요.', wrong_login: '번호 또는 PIN이 맞지 않습니다.', changed_elsewhere: '예약 내용이 바뀌어 목록을 새로 불러왔습니다.', wait_10_minutes: '노쇼는 픽업 시간 10분 후부터 신고할 수 있습니다.', other: '문제가 생겨 저장되지 않았습니다. 다시 시도하거나 ' + OFFICE + '로 전화해 주세요.' },
  ja: { offline: '接続がないため送信されていません。通信状況を確認して、もう一度お試しください。', from_area_required: 'お迎えエリアを選んでください。', to_area_required: '行き先のエリアを選んでください。', from_place_required: 'お迎えのホテル、住所、施設名を入力してください。', to_place_required: '行き先のホテル、住所、施設名を入力してください。', from_area_mismatch: 'お迎え場所とエリアが一致しません。一覧から選び直してください。', to_area_mismatch: '行き先とエリアが一致しません。一覧から選び直してください。', name_required: 'お名前を入力してください。', phone_required: '携帯電話番号を入力してください。', invalid_phone: '電話番号と国番号をご確認ください。', email_required: 'メールアドレスを入力してください。', invalid_email: 'メールアドレスをご確認ください。', invalid_date: 'お迎え日を選んでください。', invalid_time: 'お迎え時間を選んでください。', invalid_return_date: '復路の日付を選んでください。', invalid_return_time: '復路の時間を選んでください。', return_before_pickup: '復路はお迎えより後にしてください。', flight_required: '空港でのお迎えには便名が必要です。', invalid_flight: '便名をご確認ください(例:HA456)。', time_passed: 'すでに過ぎた時間です。', too_soon: 'お迎え時間が近いため、オンラインでは予約できません。' + OFFICE + ' へお電話ください。', time_blocked: 'この時間はオンラインで予約できません。' + OFFICE + ' へお電話ください。', too_far_ahead: '1年以内の日付を選んでください。', same_place: 'お迎え場所と行き先が同じです。', too_many_seats: 'シートの数が人数を超えています。', too_many_attempts: '試行回数が多すぎます。しばらく待つか ' + OFFICE + ' へお電話ください。', not_found: '一致する情報がありません。入力内容をご確認ください。', wrong_login: '番号またはPINが正しくありません。', changed_elsewhere: '内容が変更されたため、一覧を更新しました。', wait_10_minutes: 'ノーショーはお迎え時間の10分後から報告できます。', other: '問題が発生し、保存されませんでした。もう一度試すか ' + OFFICE + ' へお電話ください。' },
  zh: { offline: '网络未连接,未提交。请检查网络后重试。', from_area_required: '请选择上车区域。', to_area_required: '请选择下车区域。', from_place_required: '请输入上车的酒店、地址或地点。', to_place_required: '请输入下车的酒店、地址或地点。', from_area_mismatch: '上车地点与区域不符,请从列表中重新选择。', to_area_mismatch: '下车地点与区域不符,请从列表中重新选择。', name_required: '请输入姓名。', phone_required: '请输入手机号码。', invalid_phone: '请检查手机号码和国家代码。', email_required: '请输入电子邮箱。', invalid_email: '请检查电子邮箱。', invalid_date: '请选择接车日期。', invalid_time: '请选择接车时间。', invalid_return_date: '请选择返程日期。', invalid_return_time: '请选择返程时间。', return_before_pickup: '返程时间必须晚于接车时间。', flight_required: '机场接车需要填写航班号。', invalid_flight: '请检查航班号(例如 HA456)。', time_passed: '该时间已过。', too_soon: '接车时间太近,无法在线预订。请致电 ' + OFFICE + '。', time_blocked: '该时段不接受在线预订。请致电 ' + OFFICE + '。', too_far_ahead: '请选择一年以内的日期。', same_place: '上车和下车地点相同。', too_many_seats: '儿童座椅数量超过乘客人数。', too_many_attempts: '尝试次数过多。请稍后再试或致电 ' + OFFICE + '。', not_found: '未找到匹配信息,请核对后重试。', other: '出现问题,未保存。请重试或致电 ' + OFFICE + '。' },
  es: { offline: 'Sin conexión. No se envió nada. Revise su internet e inténtelo de nuevo.', from_area_required: 'Elija la zona de recogida.', to_area_required: 'Elija la zona de destino.', from_place_required: 'Escriba el hotel, dirección o lugar de recogida.', to_place_required: 'Escriba el hotel, dirección o lugar de destino.', from_area_mismatch: 'El lugar de recogida está en otra zona. Elíjalo de nuevo en la lista.', to_area_mismatch: 'El destino está en otra zona. Elíjalo de nuevo en la lista.', name_required: 'Escriba el nombre completo.', phone_required: 'Escriba el número de móvil.', invalid_phone: 'Revise el número y el código de país.', email_required: 'Escriba el correo electrónico.', invalid_email: 'Revise el correo electrónico.', invalid_date: 'Elija la fecha de recogida.', invalid_time: 'Elija la hora de recogida.', invalid_return_date: 'Elija la fecha de vuelta.', invalid_return_time: 'Elija la hora de vuelta.', return_before_pickup: 'La vuelta debe ser posterior a la recogida.', flight_required: 'Escriba el número de vuelo para la recogida en el aeropuerto.', invalid_flight: 'Revise el número de vuelo (ejemplo: HA456).', time_passed: 'Esa hora ya pasó.', too_soon: 'Falta muy poco para la recogida y no se puede reservar en línea. Llame al ' + OFFICE + '.', time_blocked: 'No se aceptan reservas en línea a esa hora. Llame al ' + OFFICE + '.', too_far_ahead: 'Elija una fecha dentro de un año.', same_place: 'La recogida y el destino son iguales.', too_many_seats: 'Hay más sillas infantiles que pasajeros.', too_many_attempts: 'Demasiados intentos. Espere o llame al ' + OFFICE + '.', not_found: 'No hay coincidencias. Revise los datos.', other: 'Hubo un problema y no se guardó nada. Inténtelo de nuevo o llame al ' + OFFICE + '.' },
};
const errText = (e, l) => (ERR[l] || ERR.en)[e.code] || (ERR[l] || ERR.en).other;

// Booking form shared by the customer, driver and office screens.
function bookingForm({ meta, lang, role, path, onDone, preset }) {
  const t = T[lang], zn = k => { const z = meta.zones.find(x => x.key === k); return z ? z[lang] || z.en : k; };
  const s = Object.assign({ tier: 'economy', trip: 'one_way', idem: uuid() }, preset);
  const field = (id, label, input, opt) => { input.id = id; return h('div', {}, h('label', { for: id }, label, opt ? h('span', { class: 'mute small' }, ` (${t.optional})`) : null), input); };
  const num = (a, b, v) => h('select', { onchange: refresh }, Array.from({ length: b - a + 1 }, (_, i) => h('option', { value: a + i, selected: a + i === v }, a + i)));
  const times = () => h('select', { onchange: refresh }, h('option', { value: '' }, t.ctime), Array.from({ length: 144 }, (_, i) => { const v = String(Math.floor(i / 6)).padStart(2, '0') + ':' + (i % 6) + '0'; const off = role === 'customer' && meta.settings.block_from && v >= meta.settings.block_from && v <= meta.settings.block_to; return h('option', { value: v, disabled: off }, showTime(v, lang)); }));
  const zoneSel = () => h('select', { onchange: refresh }, h('option', { value: '' }, t.choose), meta.zones.map(z => h('option', { value: z.key }, zn(z.key))));
  const zones = { from: zoneSel(), to: zoneSel() }, texts = {};
  function placeBox(side) {
    const inp = h('input', { autocomplete: 'off', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': `${side}-list`, maxlength: 200 }), ul = h('ul', { role: 'listbox', id: `${side}-list`, hidden: true });
    let list = [], at = -1;
    const close = () => { ul.hidden = true; at = -1; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); };
    const pick = i => { inp.value = list[i][0]; zones[side].value = list[i][1]; close(); refresh(); };
    const norm = x => x.normalize('NFD').replace(/[\u0300-\u036f'’‘ʻ]/g, '').toLowerCase();
    const open = () => {
      const q = norm(inp.value.trim()); if (q.length < 2) return close();
      const zs = meta.zones.filter(z => norm(`${z.en}|${z[lang] || ''}`).includes(q)).map(z => [zn(z.key), z.key, true]);
      const ps = meta.places.filter(p => norm(p[0]).includes(q)).sort((a, b) => /^Daniel K\. Inouye/.test(b[0]) - /^Daniel K\. Inouye/.test(a[0]) || norm(b[0]).startsWith(q) - norm(a[0]).startsWith(q));
      list = [...zs.slice(0, 3), ...ps].slice(0, 9); at = -1;
      ul.replaceChildren(...list.map((p, i) => h('li', { role: 'option', id: `${side}-o${i}`, onmousedown: e => { e.preventDefault(); pick(i); } }, p[0], p[2] ? null : h('small', {}, zn(p[1])))));
      ul.hidden = !list.length; inp.setAttribute('aria-expanded', String(!ul.hidden));
    };
    inp.addEventListener('input', () => { open(); const m = meta.places.find(p => p[0].toLowerCase() === inp.value.trim().toLowerCase()); if (m) zones[side].value = m[1]; refresh(); });
    inp.addEventListener('blur', close);
    inp.addEventListener('keydown', e => {
      if (ul.hidden) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length; [...ul.children].forEach((c, i) => c.setAttribute('aria-selected', String(i === at))); ul.children[at].scrollIntoView({ block: 'nearest' }); inp.setAttribute('aria-activedescendant', `${side}-o${at}`); } else if (e.key === 'Enter' && at >= 0) { e.preventDefault(); pick(at); } else if (e.key === 'Escape') close();
    });
    texts[side] = inp;
    return h('div', { class: 'sug' }, h('label', { for: side + '_text' }, t[side]), Object.assign(inp, { id: side + '_text', placeholder: t.place }), ul);
  }
  const seg = (key, opts) => { const g = h('div', { class: 'seg', role: 'group' }, opts.map(([v, l]) => h('button', { type: 'button', 'aria-pressed': String(s[key] === v), onclick: e => { s[key] = v; [...g.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); refresh(); } }, l))); return g; };
  const today = meta.today, maxd = addDays(today, 365), min = role === 'admin' ? null : today;
  const f = { date: h('input', { type: 'date', min, max: maxd, onchange: refresh }), time: times(), rdate: h('input', { type: 'date', min, max: maxd, onchange: refresh }), rtime: times(), airline: h('input', { maxlength: 60, autocomplete: 'off' }), flight: h('input', { maxlength: 12, autocomplete: 'off', autocapitalize: 'characters', placeholder: 'HA456' }), rflight: h('input', { maxlength: 12, autocomplete: 'off', autocapitalize: 'characters' }), vehicles: num(1, 4, 1), passengers: num(1, 24, 1), bags: num(0, 24, 0), infant: num(0, 6, 0), booster: num(0, 6, 0), name: h('input', { maxlength: 100, autocomplete: role === 'customer' ? 'name' : 'off' }), cc: h('select', {}, CC.map(([v, l]) => h('option', { value: v, selected: v === ({ ko: '+82', ja: '+81', zh: '+86' }[role === 'customer' ? lang : 'en'] || '+1') }, l))), phone: h('input', { type: 'tel', maxlength: 20, autocomplete: role === 'customer' ? 'tel-national' : 'off' }), email: h('input', { type: 'email', maxlength: 200, autocomplete: role === 'customer' ? 'email' : 'off' }), notes: h('textarea', { maxlength: 1000 }), site: h('input', { tabindex: -1, autocomplete: 'off' }) };
  const clang = h('select', {}, [['en', 'English'], ['ko', '한국어'], ['ja', '日本語'], ['zh', '中文'], ['es', 'Español']].map(([v, l]) => h('option', { value: v }, l)));
  const fare = h('div', { class: 'panel', 'aria-live': 'polite' }), msg = h('div', { role: 'alert' }), send = h('button', { class: 'primary big', type: 'submit' }, t.send);
  const ret = h('div', {}, h('div', { class: 'row' }, field('rdate', t.rdate, f.rdate), field('rtime', t.rtime, f.rtime)), field('rflight', t.rflight, f.rflight));
  const fl = h('div', { class: 'row' }, field('airline', t.airline, f.airline, true), field('flight', t.flight, f.flight));
  let seq = 0, timer;
  const data = () => ({ idem: s.idem, tier: s.tier, trip: s.trip, from_zone: zones.from.value, from_text: texts.from.value, to_zone: zones.to.value, to_text: texts.to.value, pickup_date: f.date.value, pickup_time: f.time.value, return_date: f.rdate.value, return_time: f.rtime.value, airline: zones.from.value === 'airport' ? f.airline.value : '', flight: zones.from.value === 'airport' ? f.flight.value : '', return_flight: s.trip === 'round_trip' ? f.rflight.value : '', vehicles: +f.vehicles.value, passengers: +f.passengers.value, bags: +f.bags.value, infant: +f.infant.value, booster: +f.booster.value, name: f.name.value, phone: fullPhone(f.cc.value, f.phone.value), email: f.email.value, notes: f.notes.value, lang: role === 'customer' ? lang : clang.value, website: f.site.value });
  function refresh() {
    ret.hidden = s.trip !== 'round_trip'; fl.hidden = zones.from.value !== 'airport';
    if (f.date.value) f.rdate.min = f.date.value;
    clearTimeout(timer); const my = ++seq;
    timer = setTimeout(async () => {
      const d = data();
      if (!d.from_zone || !d.to_zone || !d.pickup_time || (d.trip === 'round_trip' && !d.return_time)) return fare.replaceChildren(h('p', { class: 'mute' }, t.fillfare));
      try {
        const q = await api('POST', '/api/quote', { ...d, from_text: d.from_text.trim() || '-', to_text: d.to_text.trim() || '-' });
        if (my !== seq) return;
        if (q.cents === null) fare.replaceChildren(h('strong', { class: 'gold' }, t.confirmfare), h('p', {}, t.confirmwhy));
        else fare.replaceChildren(h('div', { class: 'fare' }, h('span', {}, t.total), h('b', {}, money(q.cents))), (q.seats || q.late) ? h('div', { class: 'mute small' }, `${t.includes}: `, [q.seats ? `${t.seats} ${money(q.seats)}` : '', q.late ? `${t.late} ${money(q.late)}` : ''].filter(Boolean).join(', ')) : '');
      } catch (e) { if (my === seq) fare.replaceChildren(h('p', { class: 'bad' }, errText(e, lang))); }
    }, 250);
  }
  const FOC = { from_area_required: zones.from, to_area_required: zones.to, from_area_mismatch: zones.from, to_area_mismatch: zones.to, name_required: f.name, phone_required: f.phone, invalid_phone: f.phone, email_required: f.email, invalid_email: f.email, invalid_date: f.date, invalid_time: f.time, too_soon: f.time, time_passed: f.time, time_blocked: f.time, invalid_return_date: f.rdate, invalid_return_time: f.rtime, return_before_pickup: f.rdate, flight_required: f.flight, invalid_flight: f.flight };
  // Fills only what was said; everything else keeps its value.
  const applyVoice = (r, vt) => {
    const got = [], put = (el, val, label, show) => { if (el.tagName === 'SELECT' && ![...el.options].some(o => o.value === String(val) && !o.disabled)) return false; el.value = val; got.push([label, show === undefined ? val : show]); return true; };
    const press = (g, i, label) => { g.children[i].click(); got.push([label, g.children[i].textContent]); };
    if (r.trip) press(segTrip, r.trip === 'round_trip' ? 1 : 0, t.oneway + ' / ' + t.round); if (r.tier) press(segTier, ['economy', 'premium', 'vip'].indexOf(r.tier), t.service);
    for (const side of ['from', 'to']) if (r[side]) { texts[side].value = r[side][0]; zones[side].value = r[side][1]; got.push([t[side], [r[side][0], zn(r[side][1])].filter(Boolean).join(' · ')]); }
    if (r.pickup_date) put(f.date, r.pickup_date, t.date, showDate(r.pickup_date, lang)); if (r.pickup_time) put(f.time, r.pickup_time, t.time, showTime(r.pickup_time, lang));
    if (r.return_date) put(f.rdate, r.return_date, t.rdate, showDate(r.return_date, lang)); if (r.return_time) put(f.rtime, r.return_time, t.rtime, showTime(r.return_time, lang));
    for (const [k, l] of [['passengers', t.pax], ['bags', t.bags], ['vehicles', t.cars], ['infant', t.infant], ['booster', t.booster]]) if (r[k] !== undefined) put(f[k], r[k], l);
    if (r.flight) put(f.flight, r.flight, t.flight); if (r.name) put(f.name, r.name, t.name); if (r.phone) { f.cc.value = r.phone[0]; put(f.phone, r.phone[1], t.phone, [r.phone[0], r.phone[1]].filter(Boolean).join(' ')); }
    refresh();
    const need = []; for (const side of ['from', 'to']) if (!zones[side].value) need.push(t[side]); else if (!texts[side].value.trim()) need.push(`${t[side]}: ${vt.nohotel}`);
    if (!f.date.value) need.push(t.date); if (!f.time.value) need.push(t.time); if (s.trip === 'round_trip') { if (!f.rdate.value) need.push(t.rdate); if (!f.rtime.value) need.push(t.rtime); }
    if (zones.from.value === 'airport' && !f.flight.value) need.push(t.flight); if (!f.name.value.trim()) need.push(t.name); if (!f.phone.value.trim()) need.push(t.phone); if (role === 'customer' && !f.email.value.trim()) need.push(t.email);
    return [got, need];
  };
  const segTrip = seg('trip', [['one_way', t.oneway], ['round_trip', t.round]]), segTier = seg('tier', [['economy', t.economy], ['premium', t.premium], ['vip', t.vip]]);
  const form = h('form', { novalidate: true, onsubmit: async e => {
    e.preventDefault(); if (send.disabled) return;
    msg.replaceChildren(); send.disabled = true; send.textContent = t.sending;
    try {
      const d = data();
      const pre = !d.from_text.trim() ? 'from_place_required' : !d.from_zone ? 'from_area_required' : !d.to_text.trim() ? 'to_place_required' : !d.to_zone ? 'to_area_required' : !d.pickup_date ? 'invalid_date' : !d.pickup_time ? 'invalid_time' : !d.name.trim() ? 'name_required' : !f.phone.value.trim() ? 'phone_required' : !d.phone ? 'invalid_phone' : '';
      if (pre) throw { code: pre };
      const r = await api('POST', path, d); s.idem = uuid(); onDone(r, d);
    } catch (x) { msg.replaceChildren(h('div', { class: 'msg' }, errText(x, lang))); const el = x.code === 'from_place_required' ? texts.from : x.code === 'to_place_required' ? texts.to : FOC[x.code]; if (el) el.focus(); else msg.scrollIntoView({ block: 'center' }); } finally { send.disabled = false; send.textContent = t.send; }
  } },
    typeof voiceBox === 'function' ? voiceBox({ lang, meta, role, apply: applyVoice }) : null, segTrip,
    placeBox('from'), field('from_zone', t.area, zones.from),
    h('div', { class: 'acts' }, h('button', { type: 'button', onclick: () => { [texts.from.value, texts.to.value] = [texts.to.value, texts.from.value]; [zones.from.value, zones.to.value] = [zones.to.value, zones.from.value]; refresh(); } }, t.swap)),
    placeBox('to'), field('to_zone', t.area, zones.to),
    h('div', { class: 'row' }, field('pdate', t.date, f.date), field('ptime', t.time, f.time)), h('p', { class: 'mute small' }, t.hawaii),
    fl, ret,
    h('div', { class: 'lab' }, t.service), segTier,
    h('div', { class: 'row3' }, field('passengers', t.pax, f.passengers), field('bags', t.bags, f.bags), field('vehicles', t.cars, f.vehicles)),
    h('div', { class: 'row' }, field('infant', `${t.infant} (${money(meta.settings.infant_cents)})`, f.infant), field('booster', `${t.booster} (${money(meta.settings.booster_cents)})`, f.booster)),
    field('name', t.name, f.name), h('div', { class: 'row' }, field('cc', t.cc, f.cc), field('phone', t.phone, f.phone)),
    field('email', t.email, f.email, role !== 'customer'), role === 'customer' ? null : field('clang', { en: 'Customer language', ko: '손님 언어', ja: 'お客様の言語' }[lang] || 'Customer language', clang), field('notes', t.notes, f.notes, true),
    h('div', { class: 'hp', 'aria-hidden': 'true' }, h('label', {}, 'Website', f.site)),
    fare, msg, send);
  refresh();
  return form;
}
const logo = label => h('div', { class: 'brand' }, h('img', { src: '/logo.webp', alt: 'Kingdom Transfer Honolulu', width: 640, height: 168 }), label ? h('span', { class: 'tagl' }, label) : null);
// Ways into the other two screens, shown at the bottom of every page.
function appLinks(here) {
  return h('nav', { class: 'acts', 'aria-label': 'Apps' }, ({ ko: ['손님 예약', '드라이버', '관리자'], ja: ['お客様の予約', 'ドライバー', '管理者'], zh: ['客人预订', '司机', '管理员'], es: ['Reservas', 'Conductor', 'Oficina'] }[document.documentElement.lang] || ['Customer booking', 'Driver', 'Office']).map((l, i) => [['/', '/driver', '/admin'][i], l]).filter(([u]) => u !== here).map(([u, l]) => h('a', { class: 'btn', href: u }, l)));
}
async function enablePush(role) {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return 'unsupported';
  const { key } = await api('GET', '/api/push/key'); if (!key) return 'unsupported';
  if (await Notification.requestPermission() !== 'granted') return 'denied';
  const reg = await navigator.serviceWorker.register('/sw.js?role=' + role, { scope: '/' + role }); 
  const ready = reg.active ? reg : await new Promise(r => { const w = reg.installing || reg.waiting; w.addEventListener('statechange', () => { if (w.state === 'activated') r(reg); }); });
  const raw = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const sub = await ready.pushManager.getSubscription() || await ready.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
  await api('POST', '/api/push/subscribe', { role, endpoint: sub.endpoint });
  return 'on';
}
async function pushSub(role) { try { const r = await navigator.serviceWorker.getRegistration('/' + role); return r ? await r.pushManager.getSubscription() : null; } catch { return null; } }
async function logout(role) { const s = await pushSub(role); await api('POST', '/api/logout', { role, endpoint: s ? s.endpoint : undefined }); if (s) await s.unsubscribe().catch(() => { }); location.reload(); }

// Loud repeating alarm while the app is open. It rings until someone taps the button (2 minutes at most).
const alarm = (() => {
  const rate = 22050, n = Math.floor(rate * 1.6), buf = new DataView(new ArrayBuffer(44 + n * 2)), w = (o, s) => [...s].forEach((c, i) => buf.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); buf.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); buf.setUint32(16, 16, true); buf.setUint16(20, 1, true); buf.setUint16(22, 1, true); buf.setUint32(24, rate, true); buf.setUint32(28, rate * 2, true); buf.setUint16(32, 2, true); buf.setUint16(34, 16, true); w(36, 'data'); buf.setUint32(40, n * 2, true);
  for (let i = 0, ph = 0; i < n; i++) { const t = i / rate, on = t < 1.2, f = Math.floor(t / 0.15) % 2 ? 2600 : 1900; ph += f / rate; buf.setInt16(44 + i * 2, on ? (ph % 1 < 0.5 ? 31000 : -31000) : 0, true); }
  const el = new Audio(URL.createObjectURL(new Blob([buf.buffer], { type: 'audio/wav' }))); el.loop = true; el.volume = 1;
  let box = null, stopAt = 0, unlocked = false;
  const unlock = e => { if (unlocked || box || location.pathname === '/' || (e.target.closest && e.target.closest('[data-mic]'))) return; el.muted = true; el.play().then(() => { if (!box) { el.pause(); el.currentTime = 0; } el.muted = false; unlocked = true; }).catch(() => { el.muted = false; }); };
  addEventListener('click', unlock); addEventListener('touchend', unlock);
  const stop = () => { el.pause(); el.currentTime = 0; clearTimeout(stopAt); if (navigator.vibrate) navigator.vibrate(0); if (box) { box.close(); box.remove(); box = null; } };
  const ring = (title, ok, hint, then) => {
    stop(); const note = h('p', { class: 'small' });
    box = h('dialog', { class: 'ring', role: 'alertdialog', 'aria-label': title }, h('h1', {}, title), note, h('button', { class: 'primary big', onclick: () => { stop(); if (then) then(); } }, ok));
    box.addEventListener('cancel', e => { e.preventDefault(); stop(); });
    document.body.append(box); box.showModal(); el.muted = false;
    el.play().catch(() => { note.textContent = hint; const again = () => { if (box) el.play().catch(() => { }); }; box.addEventListener('pointerup', e => { if (e.target.tagName !== 'BUTTON') again(); }); });
    if (navigator.vibrate) navigator.vibrate(Array.from({ length: 40 }, (_, i) => i % 2 ? 250 : 700));
    stopAt = setTimeout(() => { el.pause(); if (navigator.vibrate) navigator.vibrate(0); }, 120000);
  };
  return { ring, el, get ringing() { return !!box; } };
})();
