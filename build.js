// Reassembles Task2.1.html from the split sources under src/.
// Usage: node build.js
// Edit src/template.html, src/styles/*.css, src/scripts/*.js — then run this
// to regenerate the single self-contained Task2.1.html deliverable.
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SRC_DIR = path.join(ROOT, 'src');
const OUT_FILE = path.join(ROOT, 'Task2.1.html');

const styleNames = ['base.css', 'modal-fade.css', 'shake-animation.css', 'glow-pulse.css', 'intro-screen.css', 'home-page.css'];
const scriptNames = ['shubha-modal.js', 'click-badge.js', 'intro-screen.js', 'app.js'];

let output = fs.readFileSync(path.join(SRC_DIR, 'template.html'), 'utf-8');

for (const name of styleNames) {
  const token = `__INCLUDE:styles/${name}__`;
  const inner = fs.readFileSync(path.join(SRC_DIR, 'styles', name), 'utf-8');
  if (!output.includes(token)) throw new Error(`Token not found in template: ${token}`);
  output = output.replace(token, () => inner);
}

for (const name of scriptNames) {
  const token = `__INCLUDE:scripts/${name}__`;
  const inner = fs.readFileSync(path.join(SRC_DIR, 'scripts', name), 'utf-8');
  if (!output.includes(token)) throw new Error(`Token not found in template: ${token}`);
  output = output.replace(token, () => inner);
}

fs.writeFileSync(OUT_FILE, output, 'utf-8');
console.log(`Built ${path.relative(ROOT, OUT_FILE)} (${output.length} bytes) from src/.`);
