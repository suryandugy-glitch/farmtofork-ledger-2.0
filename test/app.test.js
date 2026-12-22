const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../api/index');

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

test('QR lookup returns a known sample batch', async () => {
  const response = await fetch(base + '/api/products/FTF-001-APPLE-20260919');
  assert.equal(response.status, 200);
  assert.equal((await response.json()).name, 'Organic Fuji Apples');
});
