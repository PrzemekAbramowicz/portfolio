import { readFile } from 'node:fs/promises'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), mode === 'hostido' && {
    name: 'hostido-contact',
    apply: 'build',
    async generateBundle() {
      const source = await readFile(new URL('./server/hostido/contact.php', import.meta.url));
      this.emitFile({ type: 'asset', fileName: 'contact.php', source });
    },
  }],
  base: '/portfolio/'
}))
