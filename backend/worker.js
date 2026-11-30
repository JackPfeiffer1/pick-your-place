const NAMES = ['Amir', 'Jack', 'Charbel', 'Julien'];
const POSITIONS = ['Président', 'Vice-président', 'Directeur général', 'Secrétaire général'];
const headers = {'Access-Control-Allow-Origin':'https://jackpfeiffer1.github.io','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Content-Type':'application/json','Cache-Control':'no-store'};
const json = (body, status = 200) => new Response(JSON.stringify(body), {status, headers});
export default {async fetch(request, env) {
  if (request.method === 'OPTIONS') return new Response(null, {status:204, headers});
  if (new URL(request.url).pathname !== '/ballots') return json({error:'Not found'},404);
  try {
    if (request.method === 'POST') {
      let data; try {data = await request.json()} catch {return json({error:'Invalid ballot'},400)}
      if (!NAMES.includes(data.name) || !Array.isArray(data.ranking) || data.ranking.length !== 4 || new Set(data.ranking).size !== 4 || !data.ranking.every(x => POSITIONS.includes(x))) return json({error:'Choose a name and rank each position once.'},400);
      const result = await env.DB.prepare('INSERT OR IGNORE INTO ballots (name, ranking) VALUES (?, ?)').bind(data.name, JSON.stringify(data.ranking)).run();
      if (!result.meta.changes) return json({error:'A ballot has already been submitted for this name.'},409);
    } else if (request.method !== 'GET') return json({error:'Method not allowed'},405);
    const {results} = await env.DB.prepare('SELECT name, ranking FROM ballots').all();
    const response = {submitted:results.map(row => row.name)};
    if (results.length === NAMES.length) response.ballots = Object.fromEntries(results.map(row => [row.name, JSON.parse(row.ranking)]));
    return json(response);
  } catch (error) {console.error(error); return json({error:'The voting service is unavailable. Please try again.'},500)}
}};
