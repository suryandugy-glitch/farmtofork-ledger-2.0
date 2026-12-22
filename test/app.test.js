const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../api/index');
const fs = require('node:fs');
const path = require('node:path');
const assetManifest = require('../public/migrated-assets-manifest.json');
const sampleProducts = require('../api/data/sampleProducts');

let server;
let base;

before(async () => {
  server = app.listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
});

test('every migrated media manifest entry exists and all demo product images are local', () => {
  assert.equal(assetManifest.files.length, assetManifest.count);
  for (const entry of assetManifest.files) {
    assert.ok(fs.existsSync(path.join(__dirname, '..', entry.destination)), entry.destination + ' should exist');
  }
  for (const product of sampleProducts) {
    assert.ok(product.productImage.startsWith('/assets/'), product.name + ' should use a local image path');
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'public', product.productImage.slice(1))), product.name + ' image should exist');
  }
});

test('migrated original product photos and QR assets are served locally', async () => {
  for (const asset of [
    '/assets/apple.jpg',
    '/assets/orange.jpg',
    '/assets/farm-to-fork-logo.jpeg',
    '/assets/qr-codes/apple_qr.png',
    '/assets/qr-codes/orange_qr.png',
    '/demo-gallery/WhatsApp-Image-2026-09-20-at-15.33.23.jpeg',
    '/qr-archive/apple_qr.png',
    '/legacy-assets/farm-to-fork-logo.jpeg'
  ]) {
    const response = await fetch(base + asset);
    assert.equal(response.status, 200, asset + ' should exist');
    assert.match(response.headers.get('content-type'), /^image\//, asset + ' should be served as an image');
  }
});

test('health endpoint responds', async () => {
  const response = await fetch(base + '/api/health');
  assert.equal(response.status, 200);
  assert.equal((await response.json()).status, 'OK');
});

test('all nine original demo products are present', async () => {
  const response = await fetch(base + '/api/products');
  assert.equal(response.status, 200);
  const products = await response.json();
  assert.equal(products.length, 9);
  assert.ok(products.some(p => p.name === 'Pure Sundarbans Wild Raw Honey'));
  assert.ok(products.every(p => p.aiAssessment && p.qrCode));
});

test('historical baselines and pricing engine are available', async () => {
  const baselines = await fetch(base + '/api/ai/historical-baselines');
  assert.equal(baselines.status, 200);
  assert.equal((await baselines.json()).length, 10);
  const assessment = await fetch(base + '/api/ai/evaluate', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Organic Fuji Apples', category: 'plant', farmerPrice: 100, retailPrice: 250, harvestDate: '2026-09-16', location: 'Shimla, Himachal Pradesh' })
  });
  assert.equal(assessment.status, 200);
  const result = await assessment.json();
  assert.ok(result.pricingComparison.fairnessScore >= 0);
  assert.ok(result.historicalBaseline);
});

test('AI audit can be triggered on demand', async () => {
  const response = await fetch(base + '/api/ai/trigger-run', { method: 'POST' });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.ok(result.status.cyclesCompleted >= 1);
  assert.ok(result.status.totalAuditedRecords >= 9);
});

test('consumer role cannot create a ledger batch', async () => {
  const response = await fetch(base + '/api/products', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-user-role': 'consumer' },
    body: JSON.stringify({ name: 'Demo Tomato', farm: 'Demo Farm', location: 'Nadia, West Bengal', farmerPrice: 100, retailPrice: 220 })
  });
  assert.equal(response.status, 403);
});

test('farmer → USDA → aggregator → retailer workflow completes', async () => {
  const create = await fetch(base + '/api/products', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-user-role': 'farmer' },
    body: JSON.stringify({
      name: 'Tomato Batch Test', category: 'plant', farm: 'Test Farm',
      location: 'Nadia, West Bengal', harvestDate: new Date().toISOString().slice(0, 10),
      farmerPrice: 100, aggregatorMargin: 40, retailerMargin: 80, retailPrice: 220
    })
  });
  assert.equal(create.status, 201);
  const draft = await create.json();
  const code = draft.qrCode;

  const submit = await fetch(base + '/api/products/' + code + '/submit-usda', {
    method: 'POST', headers: { 'x-user-role': 'farmer' }
  });
  assert.equal(submit.status, 200);
  assert.equal((await submit.json()).nextVerifier, 'usda');

  const review = await fetch(base + '/api/products/' + code + '/usda-review', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-user-role': 'usda' },
    body: JSON.stringify({ approved: true, note: 'Automated test review' })
  });
  assert.equal(review.status, 200);
  assert.equal((await review.json()).nextVerifier, 'aggregator');

  const aggregator = await fetch(base + '/api/products/' + code + '/verify', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-user-role': 'aggregator' },
    body: JSON.stringify({ role: 'aggregator' })
  });
  assert.equal(aggregator.status, 200);
  assert.equal((await aggregator.json()).nextVerifier, 'retailer');

  const retailer = await fetch(base + '/api/products/' + code + '/verify', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-user-role': 'retailer' },
    body: JSON.stringify({ role: 'retailer' })
  });
  assert.equal(retailer.status, 200);
  assert.equal((await retailer.json()).status, 'fully-verified');
});

test('QR lookup returns a known sample batch', async () => {
  const response = await fetch(base + '/api/products/FTF-001-APPLE-20260919');
  assert.equal(response.status, 200);
  assert.equal((await response.json()).name, 'Organic Fuji Apples');
});
