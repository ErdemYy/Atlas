import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function appleTouchIcon(): Plugin {
  const marker = '__TOUCH_ICON_DATA_URI__';
  const icon = readFileSync(new URL('./public/apple-touch-icon-180.png', import.meta.url));
  const uri = 'data:image/png;base64,' + icon.toString('base64');
  return {
    name: 'atlas-apple-touch-icon',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        if (html.split(marker).length !== 2) throw new Error('Atlas requires one Apple Touch Icon placeholder.');
        return html.replace(marker, uri);
      }
    }
  };
}

export default defineConfig({
  plugins: [react(), appleTouchIcon()],
  build: {
    manifest: true,
    rolldownOptions: { output: { codeSplitting: { groups: [
      {name:'three-core',test:/three[\\/]build[\\/]three\.core\.js/},
      {name:'three-webgl',test:/three[\\/]build[\\/]three\.module\.js/}
    ] } } }
  }
});
