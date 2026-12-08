/* Gera o ícone do programa em cada cor de switch da aba Sons.

   O desenho é o mesmo de desenhoDoSwitch() (personalizar.js): a carcaça
   vista de cima e a haste em cruz na cor do switch, agora no tamanho de um
   ícone de aplicativo, com a espessura da peça como uma faixa mais escura
   embaixo (o padrão dos ícones do GNOME que o Escritor já segue).

   Saídas:
     ../icons/switches/<id>.svg   aparece na escolha do ícone, dentro do app
     icones/<id>.png              512 px, o ícone do atalho no Linux
     icones/<id>.ico              16 a 256 px, o ícone do atalho no Windows
   Rodar de novo quando a lista de switches mudar: npm run icones */
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');

const raiz = path.join(__dirname, '..');
const fonte = fs.readFileSync(path.join(raiz, 'sons.js'), 'utf8');
const lista = fonte.match(/const SWITCHES = (\[[\s\S]*?\n\s*\]);/);
if (!lista) throw new Error('não achei a lista SWITCHES em sons.js');
const SWITCHES = Function('return ' + lista[1])();

/* luminância relativa, igual à do personalizar.js */
function luminancia(hex){
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return 1;
  const n = parseInt(m[1], 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
}
/* a cor da espessura: a da carcaça escurecida */
function escurecer(hex, f){
  const n = parseInt(hex.slice(1), 16);
  const p = (v) => Math.round(v * f).toString(16).padStart(2, '0');
  return '#' + p(n >> 16) + p((n >> 8) & 255) + p(n & 255);
}

/* A carcaça do desenho vai de 2,5 a 45,5 no quadro de 48: esticada para
   ocupar de 8 a 120 no quadro de 128 (a margem dos ícones do GNOME). */
const ESCALA = 112 / 43, DESLOCA = 8 - 2.5 * ESCALA;

function icone(s){
  const escura = luminancia(s.haste) < .05;
  const traco = escura ? 'rgba(255,255,255,.28)' : 'rgba(0,0,0,.22)';
  const fundo = luminancia(s.base) < .05 ? '#000000' : escurecer(s.base, .78);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <!-- Escritor · switch ${s.nome} (${s.modelo}) -->
  <rect x="8" y="12" width="112" height="108" rx="20.8" fill="${fundo}"/>
  <g transform="translate(${DESLOCA.toFixed(3)} ${(DESLOCA - 4).toFixed(3)}) scale(${ESCALA.toFixed(5)})">
    <rect x="2.5" y="2.5" width="43" height="43" rx="8" fill="${s.base}" stroke="rgba(0,0,0,.14)" stroke-width=".6"/>
    <rect x="6.5" y="6.5" width="35" height="35" rx="5.5" fill="${s.topo}"/>
    <rect x="19" y="8.5" width="10" height="3.5" rx="1.5" fill="rgba(0,0,0,.3)"/>
    <rect x="12.5" y="14" width="23" height="23" rx="5" fill="${s.haste}" stroke="${traco}" stroke-width=".8"/>
    <path d="M21.6 16.5h4.8v6.1h6.1v4.8h-6.1v6.1h-4.8v-6.1h-6.1v-4.8h6.1z" fill="${escura ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.42)'}" stroke="${escura ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.18)'}" stroke-width=".6"/>
  </g>
</svg>
`;
}

const pastaSvg = path.join(raiz, 'icons', 'switches');
const pastaPng = path.join(__dirname, 'icones');
fs.mkdirSync(pastaSvg, { recursive: true });
fs.mkdirSync(pastaPng, { recursive: true });

function rasterizar(svg, id){
  const png = path.join(pastaPng, id + '.png');
  execFileSync('rsvg-convert', ['-w', '512', '-h', '512', svg, '-o', png]);
  const tamanhos = [16, 24, 32, 48, 64, 128, 256];
  const tmp = tamanhos.map((t) => {
    const f = path.join(pastaPng, `.${id}-${t}.png`);
    execFileSync('rsvg-convert', ['-w', String(t), '-h', String(t), svg, '-o', f]);
    return f;
  });
  execFileSync('magick', [...tmp, path.join(pastaPng, id + '.ico')]);
  tmp.forEach((f) => fs.rmSync(f));
}

for (const s of SWITCHES){
  const svg = path.join(pastaSvg, s.id + '.svg');
  fs.writeFileSync(svg, icone(s));
  rasterizar(svg, s.id);
}
/* o ícone de sempre, para quem quiser voltar a ele */
rasterizar(path.join(raiz, 'icons', 'escritor.svg'), 'original');
console.log('ícones gerados:', ['original', ...SWITCHES.map((s) => s.id)].join(', '));
