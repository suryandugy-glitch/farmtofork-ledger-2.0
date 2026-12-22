import { access, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';

const root = process.cwd();
const digest = bytes => createHash('sha1').update(bytes).digest('hex');
const manifest = JSON.parse(await readFile(path.join(root, 'public/migrated-assets-manifest.json'), 'utf8'));
if (!Array.isArray(manifest.files) || manifest.files.length !== manifest.count) {
  throw new Error('Migrated asset manifest is incomplete or invalid.');
}
for (const item of manifest.files) {
  const filePath = path.join(root, ...item.destination.split('/'));
  const bytes = await readFile(filePath);
  if (item.bytes != null && bytes.length !== item.bytes) {
    throw new Error(`Asset size mismatch: ${item.destination}`);
  }
  if (item.sha1 && digest(bytes) !== item.sha1) {
    throw new Error(`Asset checksum mismatch: ${item.destination}`);
  }
}
const archiveManifest = JSON.parse(await readFile(path.join(root, 'archive/archive-manifest.json'), 'utf8'));
if (!Array.isArray(archiveManifest.files) || archiveManifest.files.length !== archiveManifest.count) {
  throw new Error('Archive manifest is incomplete or invalid.');
}
for (const item of archiveManifest.files) {
  const filePath = path.join(root, ...item.destination.split('/'));
  const bytes = await readFile(filePath);
  if (bytes.length !== item.bytes || digest(bytes) !== item.sha1) {
    throw new Error(`Archived file integrity mismatch: ${item.destination}`);
  }
}
const require = createRequire(import.meta.url);
const products = require('../api/data/sampleProducts.js');
for (const product of products) {
  if (!product.productImage || !product.productImage.startsWith('/assets/')) {
    throw new Error(`Product image path is not local: ${product.name}`);
  }
  await access(path.join(root, 'public', product.productImage.slice(1)));
}
for (const required of [
  'public/index.html',
  'public/static/css/main.47431c32.css',
  'public/static/css/farmtofork-v2.css',
  'public/static/css/cellar-ui.css',
  'public/static/js/main.1169659d.js',
  'public/static/js/361.5ed3b149.chunk.js'
]) {
  await access(path.join(root, required));
}
console.log(`Verified ${manifest.count} migrated media assets, ${archiveManifest.count} archived package/source-map files (including SHA-1 checks), ${products.length} local demo product images and the production React bundle.`);
