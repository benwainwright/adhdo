import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const toApi = {
  target: `http://localhost:${process.env['API_PORT'] ?? '3001'}`,
  changeOrigin: false,
};
const isMeasuringCoverage =
  process.argv.includes('--coverage') || process.env['E2E_COVERAGE'] === '1';
const reactCompiler = isMeasuringCoverage ? [] : [babel({ presets: [reactCompilerPreset()] })];

export default defineConfig({
  plugins: [react(), ...reactCompiler],
  build: { sourcemap: true, chunkSizeWarningLimit: 1000 },
  server: { port: Number(process.env['WEB_PORT'] ?? '5173'), proxy: { '/api': toApi } },
  preview: { proxy: { '/api': toApi } },
});
