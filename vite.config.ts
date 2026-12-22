import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [tailwindcss(), sveltekit()],
 server: {
  fs:{deny:['.env','.env.*','*.{crt,pem}','**/.git/**','**/.data/**']},
  watch: { ignored: ['**/.npm-cache/**', '**/.tmp/**', '**/.data/**', '**/output/**'] }
 }
});
