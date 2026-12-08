/* O ícone do Escritor instalado: o de sempre ou um dos switches da aba Sons.

   A escolha fica em icone.json, na pasta de dados do programa, e vale para
   a janela e para o atalho do sistema:
   · Linux: um atalho do usuário em ~/.local/share/applications/escritor.desktop
     (passa na frente do que o .deb instala) apontando para o ícone copiado
     em ~/.local/share/escritor/icones. Cada cor tem um nome de arquivo
     próprio, para o menu de aplicativos e a dock trocarem na hora.
   · Windows: a janela e os atalhos "Escritor" do menu Iniciar e da Área de
     Trabalho, quando existem (o instalador cria; o .zip não). */
const { app, shell, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFile } = require('child_process');

const PASTA = path.join(__dirname, 'icones');
const OPCOES = fs.readdirSync(PASTA).filter((f) => f.endsWith('.png')).map((f) => f.slice(0, -4));
const valido = (id) => OPCOES.includes(id);
const arquivoDaEscolha = () => path.join(app.getPath('userData'), 'icone.json');

function atual() {
  try {
    const { icone } = JSON.parse(fs.readFileSync(arquivoDaEscolha(), 'utf8'));
    if (valido(icone)) return icone;
  } catch {}
  return 'original';
}
const escolhido = () => fs.existsSync(arquivoDaEscolha());
function guardar(id) {
  fs.mkdirSync(path.dirname(arquivoDaEscolha()), { recursive: true });
  fs.writeFileSync(arquivoDaEscolha(), JSON.stringify({ icone: id }) + '\n');
}
const imagem = (id) => nativeImage.createFromPath(path.join(PASTA, id + '.png'));

/* escreve só se mudou, para não acordar à toa quem vigia a pasta */
function gravar(arquivo, dados) {
  try { if (Buffer.compare(fs.readFileSync(arquivo), Buffer.from(dados)) === 0) return false; } catch {}
  fs.mkdirSync(path.dirname(arquivo), { recursive: true });
  fs.writeFileSync(arquivo, dados);
  return true;
}

/* ── Linux ──────────────────────────────────────────────── */
const dados = () => process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share');

function atalhoLinux(icone) {
  const exe = process.env.APPIMAGE || process.execPath;
  return [
    '[Desktop Entry]',
    'Type=Application',
    'Name=Escritor',
    'GenericName=Editor de texto',
    'Comment=Caderno de escrita em Markdown',
    `Exec="${exe.replace(/(["`$\\])/g, '\\$1')}" %U`,
    `Icon=${icone}`,
    'Terminal=false',
    'Categories=Office;',
    'MimeType=text/markdown;text/plain;',
    'StartupWMClass=escritor',
    'Keywords=markdown;escrever;notas;texto;writer;',
    ''
  ].join('\n');
}

function aplicarNoLinux(id) {
  const pasta = path.join(dados(), 'escritor', 'icones');
  const destino = path.join(pasta, `escritor-${id}.png`);
  gravar(destino, fs.readFileSync(path.join(PASTA, id + '.png')));
  for (const f of fs.readdirSync(pasta)) if (f !== path.basename(destino)) fs.rmSync(path.join(pasta, f), { force: true });
  const apps = path.join(dados(), 'applications');
  if (gravar(path.join(apps, 'escritor.desktop'), atalhoLinux(destino))) {
    execFile('update-desktop-database', [apps], () => {});
  }
}

/* ── Windows ────────────────────────────────────────────── */
function aplicarNoWindows(id) {
  const pasta = path.join(app.getPath('userData'), 'icones');
  const ico = path.join(pasta, `escritor-${id}.ico`);
  gravar(ico, fs.readFileSync(path.join(PASTA, id + '.ico')));
  for (const f of fs.readdirSync(pasta)) if (f !== path.basename(ico)) fs.rmSync(path.join(pasta, f), { force: true });
  const atalhos = [
    path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Escritor.lnk'),
    path.join(app.getPath('desktop'), 'Escritor.lnk')
  ];
  for (const lnk of atalhos) {
    if (!fs.existsSync(lnk)) continue;
    try { shell.writeShortcutLink(lnk, 'update', { icon: ico, iconIndex: 0 }); } catch {}
  }
}

function aplicarNoSistema(id) {
  if (!app.isPackaged) return;            // rodando do código (npm start): não mexe no sistema
  try {
    if (process.platform === 'linux') aplicarNoLinux(id);
    else if (process.platform === 'win32') aplicarNoWindows(id);
  } catch (e) { console.error('ícone: não deu para atualizar o atalho', e); }
}

function trocar(id, janela) {
  if (!valido(id)) throw new Error('ícone desconhecido: ' + id);
  guardar(id);
  if (janela) janela.setIcon(imagem(id));
  aplicarNoSistema(id);
  return id;
}

/* Ao abrir: se alguém já escolheu um ícone, o atalho continua apontando
   para o programa (um AppImage pode ter mudado de pasta). */
function conferir() {
  if (escolhido()) aplicarNoSistema(atual());
}

module.exports = { OPCOES, atual, trocar, conferir, imagem };
