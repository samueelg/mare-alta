// Servidor local do jogo: sem dependências e sem internet. É chamado pelo INICIAR-JOGO.bat e pelo
// `npm start`. Escolhe uma porta livre e abre o navegador. Só aceita conexões deste computador.
// Escrito em CommonJS e sintaxe antiga de propósito, para rodar também em versões velhas do Node.
//
//   node servidor.cjs                 abre o navegador
//   node servidor.cjs --nao-abrir     só sobe o servidor (testes)

const http = require('http');
const fs = require('fs');
const path = require('path');
const spawn = require('child_process').spawn;

const RAIZ = __dirname;
const PRIMEIRA_PORTA = 8080;
const ULTIMA_PORTA = 8120;
const abrirNavegador = process.argv.indexOf('--nao-abrir') === -1;

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function responder(req, res) {
  function erro(codigo, texto) {
    res.writeHead(codigo, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(texto);
  }

  let caminho;
  try {
    caminho = decodeURIComponent(req.url.split('?')[0]);
  } catch (e) {
    return erro(400, 'Endereço inválido');
  }
  if (caminho.indexOf('\0') !== -1) return erro(400, 'Endereço inválido');
  if (caminho.charAt(caminho.length - 1) === '/') caminho += 'index.html';

  // Nunca serve nada fora da pasta do jogo, nem arquivos ocultos (.git, por exemplo)
  const arquivo = path.resolve(RAIZ, '.' + path.sep + caminho);
  const relativo = path.relative(RAIZ, arquivo);
  const partes = relativo.split(path.sep);
  const oculto = partes.some(function (p) {
    return p.charAt(0) === '.';
  });
  if (oculto || path.isAbsolute(relativo)) return erro(403, 'Acesso negado');

  fs.readFile(arquivo, function (e, dados) {
    if (e) return erro(404, 'Arquivo não encontrado');
    res.writeHead(200, {
      'Content-Type': TIPOS[path.extname(arquivo).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store', // sempre a versão atual do jogo
    });
    res.end(dados);
  });
}

// "localhost" pode ser 127.0.0.1 ou ::1, conforme o computador: ocupa os dois na mesma porta,
// para o navegador nunca cair no programa de outra pessoa.
function ouvir(porta, endereco, pronto) {
  const s = http.createServer(responder);
  s.once('error', function (e) {
    pronto(e, null);
  });
  s.listen(porta, endereco, function () {
    pronto(null, s);
  });
}

function tentar(porta) {
  if (porta > ULTIMA_PORTA) {
    console.error('\n  Não encontrei uma porta livre entre ' + PRIMEIRA_PORTA + ' e ' + ULTIMA_PORTA + '.');
    console.error('  Feche outros programas (ou reinicie o computador) e tente de novo.\n');
    process.exit(1);
  }
  ouvir(porta, '127.0.0.1', function (e, s4) {
    if (e) return tentar(porta + 1);
    ouvir(porta, '::1', function (e6) {
      if (e6 && e6.code === 'EADDRINUSE') {
        return s4.close(function () {
          tentar(porta + 1);
        });
      }
      iniciado(porta); // sem IPv6 no computador, só o 127.0.0.1 já basta
    });
  });
}

function abrir(url) {
  let cmd = 'xdg-open';
  let args = [url];
  if (process.platform === 'win32') {
    cmd = 'cmd';
    args = ['/c', 'start', '', url];
  } else if (process.platform === 'darwin') {
    cmd = 'open';
  }
  // se não der para abrir, o endereço já está escrito na tela
  const p = spawn(cmd, args, { stdio: 'ignore', detached: process.platform !== 'win32' });
  p.on('error', function () {});
  p.unref();
}

function iniciado(porta) {
  const url = 'http://localhost:' + porta + '/';
  console.log('');
  console.log('  ============================================');
  console.log('   MARÉ ALTA está rodando!');
  console.log('');
  console.log('   Endereço:  ' + url);
  console.log('');
  console.log('   Se o navegador não abrir sozinho, copie o');
  console.log('   endereço acima e cole no Chrome ou no Edge.');
  console.log('');
  console.log('   NÃO FECHE ESTA JANELA enquanto joga.');
  console.log('   Para encerrar o jogo, é só fechá-la.');
  console.log('  ============================================');
  console.log('');
  if (abrirNavegador) abrir(url);
}

if (!fs.existsSync(path.join(RAIZ, 'index.html'))) {
  console.error('\n  Faltam arquivos do jogo nesta pasta. Extraia o .zip inteiro e tente de novo.\n');
  process.exit(1);
}
tentar(PRIMEIRA_PORTA);
