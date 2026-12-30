// Checks that the ESPN feeds Niners Sweep reads still have the fields the app uses.
// Run with: node tests/espn-check.mjs   (exits with code 1 if anything is missing)
const API = 'https://site.api.espn.com/apis/site/v2/sports/football/nfl/';
const problems = [];
const need = (ok, what) => { console.log((ok ? 'OK   ' : 'FAIL ') + what); if (!ok) problems.push(what); };

async function get(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'niners-sweep-health-check' } });
  if (!r.ok) throw new Error(`${url} returned ${r.status}`);
  return r.json();
}
function checkEvent(e, label) {
  const c = e && e.competitions && e.competitions[0];
  need(!!(e && e.id && e.date), `${label}: event has id and date`);
  need(!!(c && Array.isArray(c.competitors) && c.competitors.length === 2), `${label}: two competitors`);
  need(!!(c && c.competitors[0].team && c.competitors[0].team.abbreviation), `${label}: team abbreviations`);
  need(!!((c && c.status) || e.status), `${label}: game status`);
}

try {
  const sched = await get(API + 'teams/sf/schedule');
  need(Array.isArray(sched.events) && sched.events.length > 0, '49ers schedule has games');
  if (sched.events && sched.events[0]) checkEvent(sched.events[0], 'schedule');

  const board = await get(API + 'scoreboard');
  need(Array.isArray(board.events), 'scoreboard has an events list');
  if (board.events && board.events[0]) checkEvent(board.events[0], 'scoreboard');

  const st = await get('https://site.web.api.espn.com/apis/v2/sports/football/nfl/standings?level=3');
  need(Array.isArray(st.children) && st.children.length > 0, 'standings have conferences');

  const done = (sched.events || []).filter(e => { const s = e.competitions[0].status; return s && s.type && s.type.completed; }).pop();
  if (done) {
    const sum = await get(API + 'summary?event=' + done.id);
    need(!!(sum.header && sum.header.competitions && sum.header.competitions[0].competitors), 'game summary has header');
    need(Array.isArray(sum.scoringPlays), 'game summary has scoring plays');
    need(Array.isArray(sum.winprobability), 'game summary has win probability');
  } else console.log('SKIP game summary (no finished game yet)');
} catch (err) {
  need(false, 'feeds reachable: ' + err.message);
}
if (problems.length) { console.log(`\n${problems.length} problem(s). The app will fall back to saved data until this is fixed.`); process.exit(1); }
console.log('\nAll ESPN feeds look normal.');
