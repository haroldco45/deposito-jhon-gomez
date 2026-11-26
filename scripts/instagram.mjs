// Robot de Instagram — Depósito Jhon Gómez (Vibras Positivas HM)
// Trae las últimas publicaciones de @depositojhongomez, baja las fotos al repo
// y deja instagram.json para que la app se actualice sola.
// Fuente 1 (recomendada): API oficial de Instagram con el token del depósito (secreto IG_TOKEN).
// Fuente 2 (respaldo): perfil público de Instagram.
import fs from 'node:fs/promises';
import path from 'node:path';

const USER = 'depositojhongomez';
const MAX = 12;
const OUT = 'instagram.json';
const DIR = 'img/ig';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const MESES = {enero:1,febrero:2,marzo:3,abril:4,mayo:5,junio:6,julio:7,agosto:8,septiembre:9,setiembre:9,octubre:10,noviembre:11,diciembre:12};

async function desdeApiOficial(token) {
  const f = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
  const r = await fetch(`https://graph.instagram.com/me/media?fields=${f}&limit=${MAX}&access_token=${encodeURIComponent(token)}`);
  if (!r.ok) throw new Error('API oficial respondió ' + r.status + ' ' + (await r.text()).slice(0, 200));
  const j = await r.json();
  return j.data.map(m => ({
    id: m.id,
    texto: m.caption || '',
    imagen: m.media_type === 'VIDEO' ? (m.thumbnail_url || m.media_url) : m.media_url,
    video: m.media_type === 'VIDEO',
    url: m.permalink,
    fecha: m.timestamp
  }));
}

async function desdePerfilPublico() {
  const r = await fetch(`https://www.instagram.com/api/v1/users/web_profile_info/?username=${USER}`, {
    headers: { 'x-ig-app-id': '936619743392459', 'User-Agent': UA, 'Accept': '*/*', 'Referer': `https://www.instagram.com/${USER}/` }
  });
  if (!r.ok) throw new Error('Perfil público respondió ' + r.status);
  const j = await r.json();
  const ed = j?.data?.user?.edge_owner_to_timeline_media?.edges || [];
  return ed.slice(0, MAX).map(({ node: n }) => ({
    id: n.id,
    texto: n.edge_media_to_caption?.edges?.[0]?.node?.text || '',
    imagen: n.display_url,
    video: !!n.is_video,
    url: `https://www.instagram.com/p/${n.shortcode}/`,
    fecha: new Date(n.taken_at_timestamp * 1000).toISOString()
  }));
}

// Detecta ofertas: precio tipo $29.500 y, si existe, "hasta el 30 de noviembre"
function analizar(p) {
  const t = p.texto.replace(/\s+/g, ' ');
  const precio = (t.match(/\$\s?\d{1,3}(?:[.,]\d{3})+/) || [null])[0];
  const linea = (p.texto.split('\n').map(s => s.replace(/[#@][\w.]+/g, '').trim()).find(s => s.length > 3) || '').slice(0, 70);
  let vence = null;
  const m = t.toLowerCase().match(/hasta(?: el)? (\d{1,2}) de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)(?: (?:de|del) (\d{4}))?/);
  if (m) {
    const anio = m[3] ? +m[3] : new Date(p.fecha).getFullYear();
    vence = `${anio}-${String(MESES[m[2]]).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}T23:59:59-05:00`;
  }
  return { ...p, titulo: linea, precio: precio ? precio.replace(/\s/g, '') : null, vence };
}

async function bajar(url, archivo) {
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error('foto ' + r.status);
  await fs.writeFile(archivo, Buffer.from(await r.arrayBuffer()));
}

async function main() {
  let posts, fuente;
  try {
    if (process.env.IG_TOKEN) { posts = await desdeApiOficial(process.env.IG_TOKEN); fuente = 'api'; }
    else { posts = await desdePerfilPublico(); fuente = 'publico'; }
  } catch (e) {
    console.log('No se pudo leer Instagram esta vez:', e.message, '— se deja la información anterior.');
    return;
  }
  if (!posts.length) { console.log('Sin publicaciones nuevas.'); return; }
  await fs.mkdir(DIR, { recursive: true });
  const fin = [];
  for (const p of posts) {
    const arch = path.join(DIR, p.id + '.jpg');
    try { await fs.access(arch); } catch { try { await bajar(p.imagen, arch); } catch (e) { console.log('No bajó la foto', p.id, e.message); continue; } }
    const { imagen, ...resto } = analizar(p);
    fin.push({ ...resto, img: arch.replace(/\\/g, '/') });
  }
  // Borra fotos viejas que ya no están en las últimas publicaciones
  const vivas = new Set(fin.map(p => path.basename(p.img)));
  for (const f of await fs.readdir(DIR)) if (f.endsWith('.jpg') && !vivas.has(f)) await fs.unlink(path.join(DIR, f));
  let previo = {};
  try { previo = JSON.parse(await fs.readFile(OUT, 'utf8')); } catch {}
  const mismo = JSON.stringify(previo.posts || []) === JSON.stringify(fin);
  if (mismo) { console.log('Instagram sin cambios.'); return; }
  const ahora = new Date().toLocaleString('sv-SE', { timeZone: 'America/Bogota' }).replace(' ', 'T') + '-05:00';
  await fs.writeFile(OUT, JSON.stringify({ actualizado: ahora, fuente, usuario: USER, posts: fin }, null, 2));
  console.log(`Listo: ${fin.length} publicaciones (${fuente}), ${fin.filter(p => p.precio).length} con precio.`);
}
main();
