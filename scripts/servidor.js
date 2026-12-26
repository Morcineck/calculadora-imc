// Servidor local: entrega os arquivos de public/ e encaminha /api/imc.
// Na Vercel ele não é usado: a plataforma cumpre esses dois papéis.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { POST } from '../api/imc.js';

const ARQUIVOS = ['/index.html', '/style.css', '/app.js'];
const TIPOS = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };

async function responderApi(req, res) {
  if (req.method !== 'POST') return res.writeHead(405, { Allow: 'POST' }).end();

  const partes = [];
  for await (const parte of req) partes.push(parte);

  const resposta = await POST(
    new Request('http://localhost/api/imc', { method: 'POST', body: Buffer.concat(partes) })
  );
  res.writeHead(resposta.status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(await resposta.text());
}

async function responderArquivo(caminho, res) {
  const nome = caminho === '/' ? '/index.html' : caminho;
  if (!ARQUIVOS.includes(nome)) return res.writeHead(404).end('Não encontrado');

  const conteudo = await readFile(new URL(`../public${nome}`, import.meta.url));
  res.writeHead(200, { 'Content-Type': `${TIPOS[extname(nome)]}; charset=utf-8` }).end(conteudo);
}

export const servidor = createServer(async (req, res) => {
  const caminho = req.url.split('?')[0];
  try {
    if (caminho === '/api/imc') await responderApi(req, res);
    else await responderArquivo(caminho, res);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
});

// Só abre a porta quando executado diretamente (npm start), não nos testes.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const porta = process.env.PORT || 3000;
  servidor.listen(porta, () => console.log(`Calculadora em http://localhost:${porta}`));
}
