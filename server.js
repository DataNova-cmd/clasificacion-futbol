// Servidor proxy local para evitar CORS
// Ejecuta: node server.js
// Luego abre: http://localhost:3000

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3000;

// Leer token del .env sin dependencias externas
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8').split('\n').forEach(line => {
    const [k, v] = line.split('=');
    if (k && v) process.env[k.trim()] = v.trim();
  });
}
const API_TOKEN = process.env.API_TOKEN || '';

const MIME = {
  '.html': 'text/html',
  '.css':  'text/css',
  '.js':   'application/javascript',
  '.png':  'image/png',
  '.svg':  'image/svg+xml',
};

http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);

  // Proxy para la API
  if (parsed.pathname === '/api/standings') {
    const { league, season } = parsed.query;
    if (!league) { res.writeHead(400); res.end('Missing league'); return; }

    const apiPath = `/v4/competitions/${league}/standings${season ? `?season=${season}` : ''}`;
    const options = {
      hostname: 'api.football-data.org',
      path: apiPath,
      headers: { 'X-Auth-Token': API_TOKEN }
    };

    https.get(options, apiRes => {
      res.writeHead(apiRes.statusCode, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      });
      apiRes.pipe(res);
    }).on('error', e => {
      res.writeHead(500); res.end(e.message);
    });
    return;
  }

  // Servir archivos estáticos
  let filePath = path.join(__dirname, parsed.pathname === '/' ? 'index.html' : parsed.pathname);
  const ext = path.extname(filePath);

  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'text/plain' });
    res.end(data);
  });

}).listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});
