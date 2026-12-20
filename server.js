const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname);
const port = Number(process.env.PORT || 8080);
const mime = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.xml': 'application/xml; charset=utf-8'
};

const notFound = res => fs.readFile(path.join(root, '404.html'), (error, data) => {
  if (error) {
    res.writeHead(404).end('Not found');
    return;
  }
  res.writeHead(404, { 'Content-Type': mime['.html'] }).end(data);
});

http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400).end('Bad request');
    return;
  }

  const requested = path.resolve(root, `.${pathname}`);
  if (requested !== root && !requested.startsWith(`${root}${path.sep}`)) {
    res.writeHead(403).end('Forbidden');
    return;
  }

  fs.stat(requested, (statError, stats) => {
    if (statError) {
      notFound(res);
      return;
    }
    const file = stats.isDirectory() ? path.join(requested, 'index.html') : requested;
    fs.readFile(file, (readError, data) => {
      if (readError) {
        notFound(res);
        return;
      }
      res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
      res.end(data);
    });
  });
}).listen(port, '127.0.0.1', () => {
  console.log(`Scripnix is running at http://127.0.0.1:${port}`);
});
