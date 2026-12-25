// Local test entry: the real worker with a stand-in for the speech model.
import app from '../dist/worker.js';
export default { fetch(req, env, ctx) { return app.fetch(req, { ...env, AI: { run: async (m, i) => { const n = atob(i.audio.slice(0, 60)); if (n.slice(0, 4) !== 'RIFF' || i.language === 'en') throw new Error('stub failure'); return { text: i.language === 'ja' ? i.initial_prompt.slice(0, 40) : '내일 오후 2시 30분 공항에서 하얏트 리젠시까지 3명, 가방 4개, 하와이안항공 456편' }; } } }, ctx); } };
