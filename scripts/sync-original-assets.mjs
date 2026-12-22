import { mkdir, writeFile, access, stat } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

const owner = 'suryandugy-glitch';
const sourceRepo = 'farmtofork-ledger';
const branch = 'main';
const sourceTreeSha = '4d2b8738e9c886692d72f1cee870fc41f8a13498';
const headers = { 'User-Agent': 'FarmToFork-Ledger-2.0-asset-migration' };

// Explicit source inventory avoids GitHub API rate limits and makes the migration reproducible.
// This sync is also safe to re-run: it overwrites tracked copies and refreshes both manifests.
const imageSources = [
  'FarmToForkLedger-Vercel/public/assets/apple.jpg',
  'FarmToForkLedger-Vercel/public/assets/eggs.jpg',
  'FarmToForkLedger-Vercel/public/assets/farm-to-fork-logo.jpeg',
  'FarmToForkLedger-Vercel/public/assets/tomato.jpg',
  'PRODUCTS DEMO/WhatsApp Image 2026-09-20 at 15.33.23 (1).jpeg',
  'PRODUCTS DEMO/WhatsApp Image 2026-09-20 at 15.33.23 (2).jpeg',
  'PRODUCTS DEMO/WhatsApp Image 2026-09-20 at 15.33.23 (3).jpeg',
  'PRODUCTS DEMO/WhatsApp Image 2026-09-20 at 15.33.23 (4).jpeg',
  'PRODUCTS DEMO/WhatsApp Image 2026-09-20 at 15.33.23 (5).jpeg',
  'PRODUCTS DEMO/WhatsApp Image 2026-09-20 at 15.33.23 (6).jpeg',
  'PRODUCTS DEMO/WhatsApp Image 2026-09-20 at 15.33.23 (7).jpeg',
  'PRODUCTS DEMO/WhatsApp Image 2026-09-20 at 15.33.23 (8).jpeg',
  'PRODUCTS DEMO/WhatsApp Image 2026-09-20 at 15.33.23.jpeg',
  'QR/apple_qr.png',
  'QR/cheese_qr.png',
  'QR/eggs_qr.png',
  'QR/honey_qr.png',
  'QR/mango_qr.png',
  'QR/milk_qr.png',
  'QR/orange_qr.png',
  'QR/strawberry_qr.png',
  'QR/tomato_qr.png',
  'finalfff-vercel/public/apple_qr.png',
  'finalfff-vercel/public/assets/apple.jpg',
  'finalfff-vercel/public/assets/cheese.jpg',
  'finalfff-vercel/public/assets/eggs.jpg',
  'finalfff-vercel/public/assets/farm-to-fork-logo.jpeg',
  'finalfff-vercel/public/assets/honey.jpg',
  'finalfff-vercel/public/assets/mango.jpg',
  'finalfff-vercel/public/assets/milk.jpg',
  'finalfff-vercel/public/assets/qr-codes/apple_qr.png',
  'finalfff-vercel/public/assets/qr-codes/cheese_qr.png',
  'finalfff-vercel/public/assets/qr-codes/eggs_qr.png',
  'finalfff-vercel/public/assets/qr-codes/honey_qr.png',
  'finalfff-vercel/public/assets/qr-codes/mango_qr.png',
  'finalfff-vercel/public/assets/qr-codes/milk_qr.png',
  'finalfff-vercel/public/assets/qr-codes/orange_qr.png',
  'finalfff-vercel/public/assets/qr-codes/strawberry_qr.png',
  'finalfff-vercel/public/assets/qr-codes/tomato_qr.png',
  'finalfff-vercel/public/assets/strawberry.jpg',
  'finalfff-vercel/public/assets/tomato.jpg',
  'finalfff-vercel/public/cheese_qr.png',
  'finalfff-vercel/public/eggs_qr.png',
  'finalfff-vercel/public/honey_qr.png',
  'finalfff-vercel/public/mango_qr.png',
  'finalfff-vercel/public/milk_qr.png',
  'finalfff-vercel/public/orange_qr.png',
  'finalfff-vercel/public/strawberry_qr.png',
  'finalfff-vercel/public/tomato_qr.png'
];

const archiveSources = [
  'FarmToForkLedger-Vercel.zip',
  'finalfff.zip',
  'FarmToForkLedger-Vercel/public/static/css/main.ce15cfb7.css.map',
  'FarmToForkLedger-Vercel/public/static/js/361.5ed3b149.chunk.js.map',
  'FarmToForkLedger-Vercel/public/static/js/main.94015799.js.map',
  'finalfff-vercel/public/static/css/main.47431c32.css.map',
  'finalfff-vercel/public/static/js/361.5ed3b149.chunk.js.map',
  'finalfff-vercel/public/static/js/main.1169659d.js.map'
];

function sha1(bytes) {
  return createHash('sha1').update(bytes).digest('hex');
}
async function download(sourcePath) {
  const url = `https://raw.githubusercontent.com/${owner}/${sourceRepo}/${branch}/${sourcePath.split('/').map(encodeURIComponent).join('/')}`;
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`Download failed (${response.status}): ${sourcePath}`);
  return Buffer.from(await response.arrayBuffer());
}
function imageDestination(sourcePath) {
  if (sourcePath.startsWith('finalfff-vercel/public/assets/')) return path.join('public/assets', sourcePath.slice('finalfff-vercel/public/assets/'.length));
  if (sourcePath.startsWith('PRODUCTS DEMO/')) return path.join('public/demo-gallery', sourcePath.split('/').pop().replace(/[^a-zA-Z0-9._-]+/g, '-'));
  if (sourcePath.startsWith('QR/')) return path.join('public/qr-archive', sourcePath.split('/').pop());
  if (sourcePath.startsWith('FarmToForkLedger-Vercel/public/assets/')) return path.join('public/legacy-assets', sourcePath.slice('FarmToForkLedger-Vercel/public/assets/'.length));
  return path.join('public/qr-archive', 'legacy-' + sourcePath.split('/').pop());
}

const mediaManifest = [];
for (const source of imageSources) {
  const bytes = await download(source);
  const target = imageDestination(source);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, bytes);
  mediaManifest.push({ source, destination: target.replaceAll('\\\\', '/'), bytes: bytes.length, sha1: sha1(bytes) });
}

// The original 1.0 tracked files do not contain orange.jpg; keep its 2.0 fallback.
const orangePath = 'public/assets/orange.jpg';
try { await access(orangePath); }
catch {
  const response = await fetch('https://images.unsplash.com/photo-1547514701-42782101795e?w=1200&auto=format&fit=crop&q=85');
  if (!response.ok) throw new Error('Could not retrieve the orange fallback image.');
  await writeFile(orangePath, Buffer.from(await response.arrayBuffer()));
}
if (!mediaManifest.some(item => item.destination === orangePath)) {
  mediaManifest.push({ source: 'replacement-image (original 1.0 orange.jpg missing)', destination: orangePath, bytes: (await stat(orangePath)).size });
}
await writeFile('public/migrated-assets-manifest.json', JSON.stringify({
  sourceRepository: `https://github.com/${owner}/${sourceRepo}`,
  sourceTreeSha,
  migratedAt: new Date().toISOString(),
  count: mediaManifest.length,
  files: mediaManifest
}, null, 2) + '\n');

const archiveManifest = [];
for (const source of archiveSources) {
  const bytes = await download(source);
  const isZip = source.endsWith('.zip');
  const target = isZip
    ? path.join('archive/legacy-packages', source.split('/').pop())
    : path.join('archive/source-maps', source);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, bytes);
  archiveManifest.push({ source, destination: target.replaceAll('\\\\', '/'), bytes: bytes.length, sha1: sha1(bytes) });
}
await mkdir('archive', { recursive: true });
await writeFile('archive/archive-manifest.json', JSON.stringify({
  sourceRepository: `https://github.com/${owner}/${sourceRepo}`,
  sourceTreeSha,
  count: archiveManifest.length,
  files: archiveManifest
}, null, 2) + '\n');

console.log(`Migrated ${mediaManifest.length} media files and archived ${archiveManifest.length} original ZIP/source-map files.`);
