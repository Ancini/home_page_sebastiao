// Pastas onde o app grava arquivos.
// No Vercel só /tmp aceita escrita (e é apagada quando a função reinicia).
const path = require('node:path');
const fs = require('node:fs');

const raiz = path.join(__dirname, '..');
const noVercel = Boolean(process.env.VERCEL);

const dataDir = noVercel ? '/tmp/data' : path.join(raiz, 'data');
const uploadsDir = noVercel ? '/tmp/uploads' : path.join(raiz, 'public', 'uploads');

fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(uploadsDir, { recursive: true });

module.exports = { raiz, noVercel, dataDir, uploadsDir };
