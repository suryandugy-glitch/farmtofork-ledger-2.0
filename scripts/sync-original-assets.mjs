import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const owner = 'suryandugy-glitch';
const sourceRepo = 'farmtofork-ledger';
const branch = 'main';
const treeUrl = `https://api.github.com/repos/${owner}/${sourceRepo}/git/trees/${branch}?recursive=1`;
const headers = { 'User-Agent': 'FarmToFork-Ledger-2.0-asset-migration' };

const treeResponse = await fetch(treeUrl, { headers });
if (!treeResponse.ok) throw new Error(`Could not read original repository tree: ${treeResponse.status}`);
const tree = await treeResponse.json();
if (tree.truncated) throw new Error('Original GitHub tree was truncated; refusing an incomplete asset migration.');

const isImage = /\.(?:jpe?g|png|webp|gif|svg)$/i;
const selected = tree.tree.filter(item => item.type === 'blob' && isImage.test(item.path) && (
  item.path.startsWith('finalfff-vercel/public/assets/') ||
  item.path.startsWith('PRODUCTS DEMO/') ||
  item.path.startsWith('QR/') ||
  item.path.startsWith('FarmToForkLedger-Vercel/public/assets/') ||
  (item.path.startsWith('finalfff-vercel/public/') && /_qr\.png$/i.test(item.path))
));

function destination(sourcePath) {
  if (sourcePath.startsWith('finalfff-vercel/public/assets/')) {
    return path.join('public/assets', sourcePath.slice('finalfff-vercel/public/assets/'.length));
  }
  if (sourcePath.startsWith('PRODUCTS DEMO/')) {
    const name = sourcePath.split('/').pop().replace(/[^a-zA-Z0-9._-]+/g, '-');
    return path.join('public/demo-gallery', name);
  }
  if (sourcePath.startsWith('QR/')) {
    return path.join('public/qr-archive', sourcePath.split('/').pop());
  }
  if (sourcePath.startsWith('FarmToForkLedger-Vercel/public/assets/')) {
    return path.join('public/legacy-assets', sourcePath.slice('FarmToForkLedger-Vercel/public/assets/'.length));
  }
  return path.join('public/qr-archive', 'legacy-' + sourcePath.split('/').pop());
}

const manifest = [];
for (const item of selected) {
  const target = destination(item.path);
  const url = `https://raw.githubusercontent.com/${owner}/${sourceRepo}/${branch}/${item.path.split('/').map(encodeURIComponent).join('/')}`;
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`Asset download failed (${response.status}): ${item.path}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, bytes);
  manifest.push({ source: item.path, destination: target.replaceAll('\\\\', '/'), bytes: bytes.length, gitBlobSha: item.sha });
}

// The 1.0 data references an orange photo that is not present in its tracked assets.
// Supply a local, clearly documented fallback rather than shipping a broken image URL.
const orangePath = 'public/assets/orange.jpg';
try {
  await (await import('node:fs/promises')).access(orangePath);
} catch {
  const orangeUrl = 'https://images.unsplash.com/photo-1547514701-42782101795e?w=1200&auto=format&fit=crop&q=85';
  const response = await fetch(orangeUrl);
  if (!response.ok) throw new Error('Could not retrieve the orange image fallback.');
  await writeFile(orangePath, Buffer.from(await response.arrayBuffer()));
  manifest.push({ source: 'replacement-image (original 1.0 orange.jpg missing)', destination: orangePath, bytes: (await (await import('node:fs/promises')).stat(orangePath)).size });
}
if (!manifest.some(item => item.destination === orangePath)) {
  const stat = await (await import('node:fs/promises')).stat(orangePath);
  manifest.push({ source: 'replacement-image (original 1.0 orange.jpg missing)', destination: orangePath, bytes: stat.size });
}


const archives = tree.tree.filter(item => item.type === 'blob' && (
  item.path.endsWith('.zip') ||
  (item.path.endsWith('.map') && (
    item.path.startsWith('finalfff-vercel/public/static/') ||
    item.path.startsWith('FarmToForkLedger-Vercel/public/static/')
  ))
));
const archiveManifest = [];
for (const item of archives) {
  const isZip = item.path.endsWith('.zip');
  const target = isZip
    ? path.join('archive/legacy-packages', item.path.split('/').pop())
    : path.join('archive/source-maps', item.path);
  const url = `https://raw.githubusercontent.com/${owner}/${sourceRepo}/${branch}/${item.path.split('/').map(encodeURIComponent).join('/')}`;
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`Archive download failed (${response.status}): ${item.path}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, bytes);
  archiveManifest.push({ source: item.path, destination: target.replaceAll('\\\\', '/'), bytes: bytes.length, gitBlobSha: item.sha });
}
await mkdir('archive', { recursive: true });
await writeFile('archive/archive-manifest.json', JSON.stringify({
  sourceRepository: `https://github.com/${owner}/${sourceRepo}`,
  sourceTreeSha: tree.sha,
  count: archiveManifest.length,
  files: archiveManifest
}, null, 2) + '\\n');
console.log(`Archived ${archiveManifest.length} original ZIP packages and source maps.`);

await writeFile('public/migrated-assets-manifest.json', JSON.stringify({
  sourceRepository: `https://github.com/${owner}/${sourceRepo}`,
  sourceTreeSha: tree.sha,
  migratedAt: new Date().toISOString(),
  count: manifest.length,
  files: manifest
}, null, 2) + '\n');
console.log(`Migrated ${manifest.length} original image assets into FarmToFork Ledger 2.0.`);
