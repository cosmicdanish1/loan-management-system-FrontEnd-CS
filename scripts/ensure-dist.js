const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const distDir = path.join(__dirname, '..', 'dist');
const mainDistDir = path.join(distDir, 'main');

// Create dist directories if they don't exist
if (!fs.existsSync(distDir)) fs.mkdirSync(distDir);
if (!fs.existsSync(mainDistDir)) fs.mkdirSync(mainDistDir, { recursive: true });

// Compile main process
try {
  console.log('Compiling main process...');
  execSync('npx tsc -p tsconfig.electron.json', { stdio: 'inherit' });
  console.log('Main process compiled successfully');
} catch (error) {
  console.error('Failed to compile main process:', error);
  process.exit(1);
}

// Copy package.json to dist
fs.copyFileSync(
  path.join(__dirname, '..', 'package.json'),
  path.join(distDir, 'package.json')
);

console.log('Build preparation complete');
