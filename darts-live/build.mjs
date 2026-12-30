// Assemble le prototype dans dist/ : copie les fichiers et retire les types du moteur.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname } from 'node:path';
import { stripTypeScriptTypes } from 'node:module';

const root = import.meta.dirname;
rmSync(`${root}/dist`, { recursive: true, force: true });
mkdirSync(`${root}/dist`);
cpSync(`${root}/prototype`, `${root}/dist`, { recursive: true });
for (const name of ['x01', 'board']) {
  writeFileSync(`${root}/dist/${name}.js`, stripTypeScriptTypes(readFileSync(`${root}/engine/${name}.ts`, 'utf8')));
}

if (process.argv.includes('--serve')) {
  const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
  const files = ['index.html', 'style.css', 'app.js', 'x01.js', 'board.js'];
  createServer((req, res) => {
    const file = new URL(req.url, 'http://x').pathname.slice(1) || 'index.html';
    if (!files.includes(file)) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': `${types[extname(file)]}; charset=utf-8` }).end(readFileSync(`${root}/dist/${file}`));
  }).listen(4173, () => console.log('http://localhost:4173 (ou http://<IP du PC>:4173 depuis le téléphone)'));
}
