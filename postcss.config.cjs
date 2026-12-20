module.exports = {
  plugins: [
    require('postcss-import')({ filter: (path) => path !== 'tailwindcss' }),
    require('@tailwindcss/postcss')({ optimize: { minify: true }, transformAssetUrls: false })
  ]
};
