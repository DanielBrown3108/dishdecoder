// Builds tw.css. Run after changing classes in index.html:
//   npx tailwindcss@3 -i tw.src.css -o tw.css --minify
module.exports = {
  content: ['./index.html'],
  theme: {
    extend: {
      colors: { paper: '#ffffff', counter: '#f4f1ec', ink: '#141414', mute: '#6b6560', line: '#dcd6ce', tomato: '#e3341b', ghost: '#8f8a84' },
      fontFamily: { sans: ['Archivo', 'system-ui', 'sans-serif'], mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'] },
    },
  },
};
