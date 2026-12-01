import {defineConfig} from 'vite';
import fs from 'node:fs';import path from 'node:path';
const examples=JSON.parse(fs.readFileSync('catalog/example-registry.json'));
export default defineConfig({server:{port:5173,fs:{allow:[process.cwd()]}},build:{rollupOptions:{input:[path.resolve('index.html'),path.resolve('demo-lab/index.html'),...examples.map(e=>path.resolve(e.path))]}}});
