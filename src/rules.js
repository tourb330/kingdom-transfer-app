// All times are Honolulu wall-clock time. Hawaii is UTC-10 all year (no daylight saving).
export const SERVICES = ['economy_one_way', 'economy_round_trip', 'premium_one_way', 'premium_round_trip', 'vip_one_way', 'vip_round_trip'];
export const hawaiiNowMin = (ms = Date.now()) => Math.floor((ms - 36000000) / 60000);
export const validTime = t => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
export const validDate = d => { if (typeof d !== 'string' || !/^20\d\d-\d\d-\d\d$/.test(d)) return false; const x = new Date(d + 'T00:00:00Z'); return !isNaN(x) && x.toISOString().slice(0, 10) === d; };
export const toMin = (d, t) => Date.parse(`${d}T${t}:00Z`) / 60000;
export const isLate = t => t >= '23:00' || t < '04:00';
// Returns the fixed fare, or cents:null with the reason when the office must confirm it. Never guesses.
export function quote({ base, clash, vehicles, passengers, bags, infant, booster, times, fees }) {
  if (base === null) return { cents: null, reason: 'no_fare' };
  if (clash) return { cents: null, reason: 'check_fare' };
  if (passengers > 5 * vehicles || bags > 5 * vehicles) return { cents: null, reason: 'large_group' };
  const seats = infant * fees.infant + booster * fees.booster, late = times.some(isLate) ? fees.late : 0;
  return { cents: base * vehicles + seats + late, reason: '', base: base * vehicles, seats, late };
}
