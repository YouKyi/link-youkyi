const { dirname, relative, resolve, sep } = require('node:path');

module.exports = {
  plugins: [
    // Tailwind v4 n'inline pas les @import url(...) du kit : postcss-import s'en charge.
    require('postcss-import')({ filter: (path) => path !== 'tailwindcss' }),
    {
      postcssPlugin: 'local-font-urls',
      // Once, avant Tailwind qui reconstruit l'arbre et perd le fichier source des déclarations.
      Once(root) {
        root.walkAtRules('font-face', (rule) => rule.walkDecls('src', (decl) => {
          // Les fontes restent dans le kit intact ; leurs URL survivent au regroupement CSS.
          decl.value = decl.value.replace(/url\((['"]?)(\.{1,2}\/[^'")]+)\1\)/g, (_, quote, url) => {
            const file = resolve(dirname(decl.source.input.file), url);
            return `url('/${relative(__dirname, file).split(sep).join('/')}')`;
          });
        }));
      }
    },
    require('@tailwindcss/postcss')({ optimize: { minify: true }, transformAssetUrls: false })
  ]
};
