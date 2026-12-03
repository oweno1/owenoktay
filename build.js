// Builds the static site into /public.
// Content lives in /content (edited through Pages CMS): settings.json and posts/*.md.
import { mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';

const OUT = 'public';
const TIME_ZONE = 'America/Los_Angeles';
const SITE = JSON.parse(readFileSync('content/settings.json', 'utf8'));

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const md = s => marked.parse(String(s ?? ''));
const toDate = d => {
  if (d instanceof Date) return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12));
  const [y, m, day] = String(d).slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, day, 12));
};
const fmt = (d, o) => toDate(d).toLocaleDateString('en-US', { timeZone: 'UTC', ...o });
// Accept addresses typed without https:// (e.g. "toothy.ai").
const href = u => { u = String(u ?? '').trim(); return /^(https?:|mailto:|\/|#)/i.test(u) ? u : 'https://' + u.replace(/^\/+/, ''); };
const strip = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const POSTS = (existsSync('content/posts') ? readdirSync('content/posts') : [])
  .filter(f => f.endsWith('.md'))
  .map(f => {
    const { data, content } = matter(readFileSync(`content/posts/${f}`, 'utf8'));
    return { slug: f.replace(/\.md$/, ''), title: data.title || 'Untitled', date: data.date || new Date(), draft: !!data.draft, html: md(content) };
  })
  .filter(p => !p.draft)
  .sort((a, b) => toDate(b.date) - toDate(a.date));

const CSS = `:root{color-scheme:light dark;--bg:light-dark(#fff,#0f0f0f);--text:light-dark(#666,#8f8f8f);--ink:light-dark(#000,#f2f2f2);--rule:light-dark(#e6e6e6,#262626)}
*{box-sizing:border-box;min-width:0}
html,body{margin:0;background:var(--bg)}
body{color:var(--text);font:18px/1.4 "Familjen Grotesk",system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
img{max-width:100%;height:auto}
.wrap{max-width:560px;margin:0 auto;padding:max(7vh,32px) max(2rem,16px) 48px;min-height:100svh;display:flex;flex-direction:column}
header{display:flex;flex-wrap:wrap;align-items:center;gap:4px 1rem}
header a{color:var(--text);transition:color .2s}
header a:hover,header a[aria-current=page],header .name{color:var(--ink)}
.skyw{margin-left:auto;position:relative;display:inline-flex;flex:none;padding:6px 0;cursor:default;outline:0;-webkit-tap-highlight-color:transparent}
.sky{flex:none;width:44px;height:22px;overflow:visible}
.tip{position:absolute;right:0;top:100%;white-space:nowrap;font:12px/1 "Geist Mono",ui-monospace,Menlo,monospace;background:var(--ink);color:var(--bg);padding:6px 8px;opacity:0;pointer-events:none;transition:opacity .08s}
.skyw:hover .tip,.skyw:focus .tip{opacity:1}
.sky .arc{fill:none;stroke:var(--rule);stroke-width:1;stroke-dasharray:1.5 2.5}
.sky .hz{stroke:var(--ink);stroke-width:1;opacity:.5}
.sky .hz.w{opacity:.22}
.sky .sun{fill:var(--ink)}
.sky .moon{fill:none;stroke:var(--ink);stroke-width:1}
main{flex:1;margin-top:1.4em}
p{margin:0 0 .75rem}
.prose a,.ink{color:var(--ink)}
.prose a:hover,.ink:hover{opacity:.6}
.small{font:12px/1.6 "Geist Mono",ui-monospace,Menlo,monospace;text-transform:uppercase;letter-spacing:.02em}
.sep{border:0;border-top:1px solid var(--rule);width:28px;margin:1.6rem 0}
.story p{line-height:1.5;margin-bottom:1rem}
.links{margin-top:1.2rem;display:flex;flex-wrap:wrap;gap:4px 8px}
.links a:hover{color:var(--ink)}
.list{list-style:none;margin:0;padding:0}
.list li{display:flex;justify-content:space-between;gap:1rem;align-items:baseline;margin:0 0 .5rem}
.list a{color:var(--ink)}
.list a:hover{opacity:.6}
.list .small{white-space:nowrap;text-transform:none}
.sub{margin-top:2.6rem;border:1px solid var(--rule);padding:14px 16px}
.sub p{margin:0 0 .6rem;font-size:16px;color:var(--ink)}
form{display:flex;gap:8px;align-items:stretch}
input{flex:1;font:16px/1 "Familjen Grotesk",system-ui,sans-serif;color:var(--ink);background:none;border:1px solid var(--rule);outline:0;padding:0 12px;min-height:40px;transition:border-color .2s}
input:focus{border-color:var(--ink)}
input::placeholder{color:var(--text)}
button{font:16px/1 "Familjen Grotesk",system-ui,sans-serif;color:var(--ink);background:none;border:1px solid var(--rule);padding:0 16px;min-height:40px;cursor:pointer;transition:border-color .2s}
button:hover{border-color:var(--ink)}
button:disabled{opacity:.4;cursor:default}
a:focus-visible,button:focus-visible{outline:1px solid var(--ink);outline-offset:3px}
.msg{font-size:14px}
.msg:not(:empty){margin-top:.4rem}
.sr{position:absolute;left:-9999px}
h1{font:inherit;color:var(--ink);margin:0 0 .25rem}
.date{margin-bottom:1.8rem}
article p{line-height:1.55;margin-bottom:1rem}
article h2,article h3{font:inherit;color:var(--ink);margin:2rem 0 .6rem}
article blockquote{margin:1.4rem 0;padding-left:1rem;border-left:1px solid var(--ink);color:var(--ink)}
article blockquote p{margin:0}
article ul,article ol{margin:0 0 1rem;padding-left:1.1rem}
article li{margin:0 0 .4rem;line-height:1.5}
article img{margin:.5rem 0 1rem}
footer{margin-top:3rem;opacity:.45}
@media(max-width:440px){.wrap{padding-left:20px;padding-right:20px}header{flex-wrap:nowrap;gap:0 .7rem;font-size:15px}header a{white-space:nowrap}.sky{width:40px;height:20px}}`;

const JS = `(()=>{const $=s=>document.querySelector(s);
const tz=${JSON.stringify(TIME_ZONE)};
const sky=()=>{const n=new Date(),p=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'numeric',hourCycle:'h23',timeZone:tz}).formatToParts(n);
const h=+p.find(x=>x.type==='hour').value+(+p.find(x=>x.type==='minute').value)/60,day=h>=6.5&&h<18.5,f=day?(h-6.5)/12:((h-18.5+24)%24)/12;
const a=Math.PI*(1-f),x=22+19*Math.cos(a),y=18-15*Math.sin(a);
$('#body').innerHTML=day?'<circle class="sun" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="2.6"/>':'<path class="moon" d="M'+(x+1).toFixed(1)+' '+(y-3).toFixed(1)+' a3 3 0 1 0 0 6 a2.2 3 0 1 1 0 -6z"/>';
$('#skyt').textContent='San Francisco \u00b7 '+n.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:tz});};
sky();setInterval(sky,60000);
const v=$('#views');if(v)fetch('/api/views?page='+encodeURIComponent(location.pathname),{method:'POST'}).then(r=>r.json()).then(d=>{if(d.views)v.textContent=d.views.toLocaleString('en-US')+(d.views===1?' view':' views')}).catch(()=>{});
document.querySelectorAll('form[data-sub]').forEach(f=>{const i=f.querySelector('input'),b=f.querySelector('button'),m=f.nextElementSibling;
f.addEventListener('submit',async e=>{e.preventDefault();const email=i.value.trim();
if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)){m.textContent='That email doesn\\u2019t look right.';return}
b.disabled=true;try{const r=await fetch('/api/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})});const d=await r.json().catch(()=>({}));
m.textContent=r.ok?'Thanks. Check your inbox to confirm.':(d.error||'Something went wrong. Try again.');if(r.ok)i.value=''}catch{m.textContent='Something went wrong. Try again.'}b.disabled=false})});})();`;

const SKY = `<span class="skyw" tabindex="0" aria-describedby="skyt"><svg class="sky" viewBox="0 0 44 22" aria-hidden="true"><path d="M3 18 A19 15 0 0 1 41 18" class="arc"/><line x1="0" y1="18.5" x2="44" y2="18.5" class="hz"/><line x1="8" y1="21" x2="16" y2="21" class="hz w"/><line x1="24" y1="21" x2="36" y2="21" class="hz w"/><g id="body"></g></svg><span class="tip" id="skyt" role="tooltip">San Francisco</span></span>`;

const SUB = `<div class="sub"><p>${esc(SITE.subscribeText || 'Subscribe for new essays in your inbox.')}</p><form data-sub><label for="email" class="sr">Email</label><input id="email" type="email" placeholder="you@email.com" autocomplete="email"><button type="submit">Subscribe</button></form><div class="msg" aria-live="polite"></div></div>`;

const linksLine = () => `<div class="links small">${(SITE.links || []).filter(l => l && l.url).map(l => `<a href="${esc(href(l.url))}">${esc(l.label)}</a>`).join('<span>/</span>')}</div>`;

const page = ({ path, title, desc = SITE.description, nav, content, type = 'website' }) => {
  const full = title ? `${title} — ${SITE.name}` : SITE.name;
  const url = SITE.url + (path === '/' ? '' : path);
  const tab = (href, label) => `<a href="${href}"${nav === href ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:type" content="${type}">
<meta name="twitter:card" content="summary">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${esc(SITE.name)}" href="/rss.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@400;500&family=Geist+Mono:wght@400&display=swap" rel="stylesheet">
<style>${CSS}</style>
</head>
<body>
<div class="wrap">
<header><a class="name" href="/">${esc(SITE.name)}</a>${tab('/writing', 'Writing')}${tab('/investing', 'Investing')}${tab('/contact', 'Contact')}${SKY}</header>
<main>
${content}
</main>
<footer class="small" id="views">&nbsp;</footer>
</div>
<script>${JS}</script>
</body>
</html>`;
};

// Links to other sites open in a new tab.
const externalTabs = html => html.replace(/<a ([^>]*?)href="(https?:\/\/[^"]+)"([^>]*)>/g, (m, pre, href, post) => {
  if (/target=/.test(pre + post) || /^https?:\/\/(www\.)?owenoktay\.com/.test(href)) return m;
  return `<a ${pre}href="${href}"${post} target="_blank" rel="noopener noreferrer">`;
});
const write = (file, html) => { const f = `${OUT}/${file}`; mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, file.endsWith('.html') ? externalTabs(html) : html); };

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
if (existsSync('images')) cpSync('images', `${OUT}/images`, { recursive: true });

write('index.html', page({ path: '/', content:
  `<div class="prose">${md(SITE.intro)}</div>` + linksLine() +
  (SITE.story ? `\n<hr class="sep">\n<div class="prose story">${md(SITE.story)}</div>` : '') +
  `\n${SUB}` }));

write('writing.html', page({ path: '/writing', title: 'Writing', nav: '/writing', content:
  (POSTS.length
    ? `<ul class="list">${POSTS.map(p => `<li><a href="/writing/${esc(p.slug)}">${esc(p.title)}</a><span class="small">${fmt(p.date, { month: 'short', year: 'numeric' })}</span></li>`).join('')}</ul>`
    : `<p>First essay coming soon.</p>`) + `\n${SUB}` }));

for (const p of POSTS) {
  const desc = strip(p.html).slice(0, 160) || SITE.description;
  write(`writing/${p.slug}.html`, page({ path: `/writing/${p.slug}`, title: p.title, desc, nav: '/writing', type: 'article', content:
    `<article class="prose"><h1>${esc(p.title)}</h1><div class="date small">${fmt(p.date, { month: 'long', day: 'numeric', year: 'numeric' })}</div>${p.html}</article>\n${SUB}` }));
}

const inv = (SITE.investments || []).filter(c => c && c.name);
write('investing.html', page({ path: '/investing', title: 'Investing', nav: '/investing', content:
  `<div class="prose">${md(SITE.investingIntro)}</div>` +
  (inv.length ? `<ul class="list">${inv.map(c => `<li>${c.url ? `<a href="${esc(href(c.url))}">${esc(c.name)}</a>` : `<span class="ink">${esc(c.name)}</span>`}</li>`).join('')}</ul>` : '') }));

write('contact.html', page({ path: '/contact', title: 'Contact', nav: '/contact', content:
  SITE.contact ? `<div class="prose">${md(SITE.contact)}</div>` : linksLine() }));

write('404.html', page({ path: '/404', title: 'Not found', content: `<p>Nothing here. <a class="ink" href="/">Go home</a>.</p>` }));

write('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><style>path,line{stroke:#000}@media(prefers-color-scheme:dark){path,line{stroke:#fff}}</style><path d="M4 24 A12 10 0 0 1 28 24" fill="none" stroke-width="2"/><line x1="2" y1="25" x2="30" y2="25" stroke-width="2"/></svg>`);

const items = POSTS.map(p => `<item><title>${esc(p.title)}</title><link>${SITE.url}/writing/${esc(p.slug)}</link><guid>${SITE.url}/writing/${esc(p.slug)}</guid><pubDate>${toDate(p.date).toUTCString()}</pubDate><description><![CDATA[${p.html}]]></description></item>`).join('');
write('rss.xml', `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(SITE.name)}</title><link>${SITE.url}</link><description>${esc(SITE.description)}</description>${items}</channel></rss>`);

write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', '/writing', '/investing', '/contact', ...POSTS.map(p => `/writing/${p.slug}`)].map(u => `<url><loc>${SITE.url}${u}</loc></url>`).join('')}</urlset>`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n`);

console.log(`Built ${POSTS.length} posts into /${OUT}`);
