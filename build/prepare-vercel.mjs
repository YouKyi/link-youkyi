import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
assert.equal(config.git.deploymentEnabled, false);

for (const variant of ['link', 'pro']) {
  const cwd = `.vercel/ci/${variant}`;
  mkdirSync(`${cwd}/.vercel`, { recursive: true });
  // Projet statique local, sans récupérer les variables de production avec vercel pull.
  writeFileSync(`${cwd}/.vercel/project.json`, JSON.stringify({ settings: { framework: null } }));
  copyFileSync('vercel.json', `${cwd}/vercel.json`);
  cpSync(`apps/${variant}`, `${cwd}/public`, { recursive: true });
  execFileSync('vercel', ['build', '--prod'], { cwd, stdio: 'inherit' });

  const output = `${cwd}/.vercel/output`;
  execFileSync('diff', ['-qr', `apps/${variant}`, `${output}/static`], { stdio: 'inherit' });
  const { routes, overrides } = JSON.parse(readFileSync(`${output}/config.json`, 'utf8'));
  assert.equal(overrides['index.html'].path, 'index');
  assert.equal(overrides['404.html'].path, '404');
  assert(routes.some(route => route.status === 404 && route.dest === '/404'));
  for (const { source, headers } of config.headers) {
    const path = source.startsWith('/assets/') ? '/assets/tailwind.css' : '/';
    for (const { key, value } of headers) {
      assert(routes.some(route => route.headers?.[key] === value && new RegExp(route.src).test(path)), key);
    }
  }
}
