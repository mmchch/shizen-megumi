// noteの最新記事2つを返す（/note-latest）。トップページの「noteの最新記事」欄が読み込む。
// noteのRSSはブラウザから直接読めないため、Cloudflare Pages Functions で中継している。
const RSS_URL = 'https://note.com/eigokobo/rss';
const COUNT = 2;
const CACHE_SECONDS = 1800; // 新しい記事が反映されるまで最大30分ほど

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

function decode(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] !== '#') return ENTITIES[e.toLowerCase()] ?? m;
    const code = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    return code <= 0x10ffff ? String.fromCodePoint(code) : m;
  });
}

function field(item, name) {
  const m = item.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`));
  if (!m) return '';
  const cdata = m[1].match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/);
  return (cdata ? cdata[1] : decode(m[1])).trim();
}

function plainText(html) {
  return decode(html.replace(/<(figure|style|script)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/続きをみる\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function japanDate(pubDate) {
  const t = Date.parse(pubDate);
  if (Number.isNaN(t)) return '';
  const d = new Date(t + 9 * 60 * 60 * 1000);
  return `${d.getUTCFullYear()}.${d.getUTCMonth() + 1}.${d.getUTCDate()}`;
}

export function parseRss(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
    .map(([, item]) => {
      const lead = [...plainText(field(item, 'description'))];
      const thumb = field(item, 'media:thumbnail') || (item.match(/<media:thumbnail[^>]*\surl="([^"]+)"/) || [])[1] || '';
      return {
        title: decode(field(item, 'title')),
        href: field(item, 'link'),
        photo: thumb.startsWith('https://') ? thumb : '',
        lead: lead.length > 60 ? lead.slice(0, 60).join('') + '…' : lead.join(''),
        date: japanDate(field(item, 'pubDate')),
        time: Date.parse(field(item, 'pubDate')) || 0,
      };
    })
    .filter((a) => a.title && a.href.startsWith('https://note.com/'))
    .sort((a, b) => b.time - a.time)
    .slice(0, COUNT)
    .map(({ time, ...a }) => a);
}

export async function onRequestGet() {
  try {
    const res = await fetch(RSS_URL, { cf: { cacheTtl: CACHE_SECONDS, cacheEverything: true } });
    if (!res.ok) throw new Error(`note RSS: ${res.status}`);
    const items = parseRss(await res.text());
    if (!items.length) throw new Error('note RSS: no items');
    return Response.json(items, { headers: { 'Cache-Control': 'public, max-age=300' } });
  } catch (e) {
    return Response.json({ error: String(e.message) }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
