const https = require('https');

module.exports = (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');

  const { league, season } = req.query;
  if (!league) { res.status(400).json({ error: 'Missing league' }); return; }

  const token = process.env.API_TOKEN;
  const path = `/v4/competitions/${league}/standings${season ? `?season=${season}` : ''}`;

  const options = {
    hostname: 'api.football-data.org',
    path,
    headers: { 'X-Auth-Token': token }
  };

  https.get(options, apiRes => {
    let data = '';
    apiRes.on('data', d => { data += d; });
    apiRes.on('end', () => {
      res.status(apiRes.statusCode).setHeader('Content-Type', 'application/json').end(data);
    });
  }).on('error', e => {
    res.status(500).json({ error: e.message });
  });
};
