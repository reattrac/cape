// Optional in-memory browser harness for environments that disallow local navigation.
// Uses the SAME application/components; only the router uses an in-memory history.
import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
await mkdir('test-artifacts', {
  recursive: true
});
await build({
  stdin: {
    contents: `import React from 'react'; import {createRoot} from 'react-dom/client'; import {MemoryRouter,useNavigate} from 'react-router-dom'; import App from './App'; import {PlatformProvider} from './lib/platform'; import './index.css'; import './platform-base.css'; import './platform-theme.css'; import './enhancements.css'; function NavBridge(){const navigate=useNavigate(); window.__navigate=navigate; return null;} createRoot(document.getElementById('root')).render(<MemoryRouter initialEntries={[window.__INITIAL_ROUTE__ || '/']}><NavBridge/><PlatformProvider><App/></PlatformProvider></MemoryRouter>);`,
    loader: 'jsx',
    resolveDir: resolve('src')
  },
  bundle: true,
  jsx: 'automatic',
  format: 'iife',
  outfile: 'test-artifacts/visual.js',
  define: {
    'process.env.NODE_ENV': '"production"'
  },
  minify: false
});
