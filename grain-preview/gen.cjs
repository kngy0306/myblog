const fs = require('fs');
const { chromium } = require('playwright');

// SVG feTurbulence ノイズを data URI 化
const noise = ({ freq, oct = 3, alpha, size = 200, color = '0 0 0' }) => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='${oct}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${color.split(' ')[0]} 0 0 0 0 ${color.split(' ')[1]} 0 0 0 0 ${color.split(' ')[2]} 0 0 0 ${alpha} 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

const variants = [
  { id: 'A', name: 'A. 生成り紙（参考サイト寄り）', bg: '#ebe5d8', fg: '#2f2b26', muted: '#6b645a', border: '#cfc6b5',
    layers: [noise({ freq: 0.9, alpha: 0.16 })], blend: 'multiply' },
  { id: 'B', name: 'B. ほんのりオフホワイト（控えめ）', bg: '#f8f6f1', fg: '#1e2533', muted: '#526176', border: '#dcd8cf',
    layers: [noise({ freq: 1.1, oct: 2, alpha: 0.08 })], blend: 'multiply' },
  { id: 'C', name: 'C. 再生紙グレー（クール）', bg: '#e9e9e5', fg: '#22252b', muted: '#5c616b', border: '#c9cac4',
    layers: [noise({ freq: 0.75, alpha: 0.2 })], blend: 'multiply' },
  { id: 'D', name: 'D. ざら紙＋斑点（リソ印刷風）', bg: '#efe8d8', fg: '#2c2a25', muted: '#6a6355', border: '#d2c8b2',
    layers: [noise({ freq: 0.65, oct: 4, alpha: 0.24 }), noise({ freq: 0.04, oct: 2, alpha: 0.07, size: 600 })], blend: 'multiply' },
  { id: 'E', name: 'E. ダークモード用（明るい粒子）', bg: '#161b24', fg: '#e2e8f0', muted: '#a8b5c8', border: '#3a4558',
    layers: [noise({ freq: 0.9, alpha: 0.2, color: '1 1 1' })], blend: 'screen' },
  { id: 'F', name: 'F. ダーク・墨色（暖色寄り）', bg: '#1f1d1a', fg: '#ece6da', muted: '#b3aa9a', border: '#4a453d',
    layers: [noise({ freq: 0.8, alpha: 0.22, color: '1 0.95 0.85' })], blend: 'screen' },
];

const posts = [
  ['2024/02/10', 'Rubyのさまざまな変数についてまとめました', 'Rubyではインスタンス変数、クラスインスタンス変数などがあります。それぞれの特徴をまとめました'],
  ['2024/01/28', 'putsメソッドはなぜどこでも使用することができるのか', 'putsというメソッドはなぜどこでも使用することができるのか'],
  ['2024/01/12', '「安全なSQLの呼び出し方」で学ぶSQLのセキュリティ', 'IPAが公開している「安全なSQLの呼び出し方」からSQLを使用する際のセキュリティについて学び、実務に活かすためにまとめた記事'],
  ['2023/12/30', 'TypeScriptにおける、部分型について', 'TypeScriptにおける、オブジェクトと関数型の部分型について自分なりのアウトプット記事です。'],
  ['2023/12/02', '（自分用メモ）useContextの使い方', 'TypeScript + Reactの環境でuseContextの使い方について自分用のメモを記事にしました。'],
];

const page = (v) => `<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  body{margin:0;font-family:"Noto Sans JP","Noto Sans CJK JP",sans-serif;color:${v.fg};
    background-color:${v.bg};background-image:${v.layers.join(',')};background-blend-mode:${v.blend};}
  .wrap{max-width:48rem;margin:0 auto;padding:0 1.25rem}
  header{display:flex;justify-content:space-between;align-items:center;padding:1rem 0;border-bottom:1px solid ${v.border}}
  .logo{display:flex;gap:.5rem;align-items:center;font-weight:700;font-size:1.25rem}
  .logo i{width:32px;height:32px;border-radius:6px;background:${v.fg};display:inline-block;opacity:.85}
  nav a{padding:.75rem;margin-left:.25rem}
  .label{font-size:.75rem;letter-spacing:.05em;color:${v.muted};padding:.75rem 0 0}
  article{padding:1.25rem 0}
  time{font-size:.9rem}
  h2{font-size:1.15rem;margin:.5rem 0;line-height:1.4}
  p{margin:0;color:${v.muted}}
  code{background:${v.border}55;padding:.1rem .35rem;border-radius:4px}
</style></head><body><div class="wrap">
<header><div class="logo"><i></i>こなぶろぐ</div><nav><a>Home</a><a>About</a><a>☾</a></nav></header>
<div class="label">${v.name}</div>
${posts.map(p => `<article><time>${p[0]}</time><h2>${p[1]}</h2><p>${p[2]}</p></article>`).join('')}
</div></body></html>`;

(async () => {
  const browser = await chromium.launch();
  for (const v of variants) {
    fs.writeFileSync(`${v.id}.html`, page(v));
    const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2 });
    const pg = await ctx.newPage();
    await pg.goto('file://' + __dirname + `/${v.id}.html`);
    await pg.screenshot({ path: `${v.id}.png` });
    // 粒子感を確認するための等倍クロップ
    await ctx.close();
  }
  // 一覧（コンタクトシート）
  const sheet = `<html><body style="margin:0;background:#888;display:grid;grid-template-columns:repeat(3,390px);gap:12px;padding:12px">${variants.map(v => `<iframe src="${v.id}.html" width="390" height="760" style="border:0"></iframe>`).join('')}</body></html>`;
  fs.writeFileSync('all.html', sheet);
  const ctx = await browser.newContext({ viewport: { width: 1230, height: 1560 }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage();
  await pg.goto('file://' + __dirname + '/all.html');
  await pg.waitForTimeout(500);
  await pg.screenshot({ path: 'all.png' });
  await browser.close();
})();
