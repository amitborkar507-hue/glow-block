// Cloudflare Worker + D1 (binding name: DB)
const HEADERS = {
  'Access-Control-Allow-Origin': '*',          // before going public, put your site address here
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json'
};
const reply = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: HEADERS });
const BOARD = /^(classic|daily-\d{4}-\d{1,2}-\d{1,2})(_[a-z0-9]{1,12})?$/;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: HEADERS });

    if (req.method === 'POST' && url.pathname === '/score') {
      let b;
      try { b = await req.json(); } catch (e) { return reply({ error: 'bad json' }, 400); }
      const name = String(b?.name ?? '').trim().slice(0, 16);
      if (!BOARD.test(b?.board) || !/^[a-z0-9]{8,32}$/.test(b?.id) || !name ||
          !Number.isInteger(b.score) || b.score < 1 || b.score > 1000000) return reply({ error: 'bad data' }, 400);
      await env.DB.prepare(
        `INSERT INTO scores (board, id, name, score) VALUES (?1, ?2, ?3, ?4)
         ON CONFLICT(board, id) DO UPDATE SET name = ?3, score = MAX(score, ?4)`
      ).bind(b.board, b.id, name, b.score).run();
      return reply({ ok: true });
    }

    if (req.method === 'GET' && url.pathname === '/top') {
      const board = url.searchParams.get('board'), me = url.searchParams.get('id');
      if (!BOARD.test(board)) return reply({ error: 'bad board' }, 400);
      const { results } = await env.DB.prepare(
        'SELECT id, name, score FROM scores WHERE board = ?1 ORDER BY score DESC LIMIT 20').bind(board).all();
      // never send other players' ids
      return reply(results.map(r => ({ name: r.name, score: r.score, me: r.id === me })));
    }
    return reply({ error: 'not found' }, 404);
  }
};
