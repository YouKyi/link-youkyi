import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const asset = path => readFileSync(new URL(import.meta.resolve(`@youkyi/ui/${path}`)));
const logo = asset('assets/logo/logo-y-bleu-sombre.svg').toString();
const mail = asset('design-system/televersement/Icones/e-mail.svg').toString().replace('<title>E-mail</title>', '');
const brand = '/assets/vendor/youkyi-brand';
const fonts = ['inter-400', 'inter-500', 'inter-600', 'geist-600', 'geist-700', 'ibm-plex-mono-400', 'ibm-plex-mono-500'];
for (const variant of ['link', 'pro']) {
  const cfg = JSON.parse(read(`config/${variant}.json`));
  const page = read(`apps/${variant}/index.html`);
  const css = read(`apps/${variant}/assets/tailwind.css`);
  assert(!/@import\b/.test(css), 'Les imports CSS doivent être résolus au build');
  for (const [, path] of css.matchAll(/url\(["']?(\/assets\/[^"')]+)["']?\)/g)) {
    assert(existsSync(new URL(`../apps/${variant}${path}`, import.meta.url)), `Asset CSS manquant après regroupement : ${path}`);
  }
  const published = path => readFileSync(new URL(`../apps/${variant}${brand}/${path}`, import.meta.url));
  for (const font of fonts) {
    const file = `fonts/${font}.woff2`;
    assert(css.includes(`${brand}/${file}`), `Police absente du CSS : ${font}`);
    assert.deepEqual(published(file), asset(`ds/${file}`), file);
  }
  for (const file of ['logo-y-bleu-sombre.svg', 'logo-blanc.svg', 'favicon.svg', 'favicon-32.png', 'avatar-sombre-800.png']) {
    assert.deepEqual(published(`logo/${file}`), asset(`assets/logo/${file}`), file);
  }
  assert.deepEqual(published('tokens.css'), asset('tokens/tokens.css'));
  assert.deepEqual(published('icones/e-mail.svg'), asset('design-system/televersement/Icones/e-mail.svg'));
  assert.match(css, /--yk-font-text:\s*Inter/, 'Tokens de typographie intégrés');
  assert(page.includes(mail), 'Enveloppe officielle en currentColor');
  assert(page.includes(`content="${cfg.ogUrl}${cfg.ogImage}"`), 'Image de partage conservée');
  assert(existsSync(new URL(`../apps/${variant}${cfg.ogImage}`, import.meta.url)), 'Image de partage disponible');
  const nav = page.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/)[1];
  const links = [...nav.matchAll(/<a href="([^"]+)"([^>]+)>/g)];
  assert.deepEqual(links.map(link => link[1].replaceAll('&amp;', '&')), cfg.links.map(link => link.url), `${variant} : destinations et ordre conservés`);
  assert.equal((nav.match(/class="link-card-featured"/g) || []).length, 1, 'Un seul contact principal');
  cfg.links.forEach((link, i) => {
    if (link.me) assert.match(links[i][2], /rel="me(?: |")/, 'Vérification Mastodon conservée');
    if (/^https?:/i.test(link.url)) assert.match(links[i][2], /rel="[^"]*noopener/, 'Protection des liens externes');
  });
  assert(!page.includes('{{'), 'Tous les placeholders sont remplis');
  assert(page.includes(logo), 'Logo officiel intact');
  assert(!/#ff6a2e|#ff8f5c|255,\s*106,\s*46/i.test(page + css), "Aucun orange de l'ancienne identité");
  if (variant === 'pro') {
    assert(page.includes(`src="${cfg.avatar}"`), 'Portrait professionnel conservé');
  }
  for (const file of ['index.html', '404.html']) {
    for (const [, path] of read(`apps/${variant}/${file}`).matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
      assert(existsSync(new URL(`../apps/${variant}${path}`, import.meta.url)), `Asset local manquant : ${path}`);
    }
  }
}
console.log('Pages : destinations, contact unique, liens sécurisés, logos officiels, portrait et assets locaux vérifiés.');
