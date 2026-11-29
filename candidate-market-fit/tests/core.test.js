// Run with: node tests/core.test.js  (Node 18+)
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const C = require('../app/cmf-core.js');

let passed = 0;
async function t(name, fn) {
  try { await fn(); passed++; console.log('ok  ', name); }
  catch (e) { console.error('FAIL', name, '\n    ', e.message); process.exitCode = 1; }
}

(async () => {
  await t('CSV handles quotes, commas and newlines', () => {
    const rows = C.parseCSV('a,b\n"x, y","he said ""hi""\nthen left"\n');
    assert.strictEqual(rows.length, 1);
    assert.strictEqual(rows[0].a, 'x, y');
    assert.strictEqual(rows[0].b, 'he said "hi"\nthen left');
  });

  let files;
  await t('reads a zip inside a zip', async () => {
    files = await C.readZip(fs.readFileSync(path.join(__dirname, 'fixture-export.zip.zip')));
    assert.ok(C.findFile(files, /(^|\/)messages\.csv$/i));
    assert.ok(C.findFile(files, /Job Applications\.csv$/i));
  });

  await t('flags inbound recruiter outreach and skips spam', () => {
    const r = C.analyzeLinkedInMessages(C.findFile(files, /messages\.csv$/i));
    assert.strictEqual(r.selfName, 'Alex Rivera');
    assert.strictEqual(r.conversations.length, 3); // spam dropped
    const c1 = r.conversations.find(c => c.id === 'c1');
    assert.ok(c1.inbound && c1.likelyRecruiter);
    assert.strictEqual(c1.level, 'Director');
    assert.strictEqual(c1.company, 'Kestrel Search');
    assert.ok(c1.mentionsInterview);
    const c2 = r.conversations.find(c => c.id === 'c2');
    assert.ok(!c2.inbound);
    const c3 = r.conversations.find(c => c.id === 'c3');
    assert.ok(!c3.likelyRecruiter);
  });

  await t('parses job applications', () => {
    const apps = C.analyzeJobApplications(C.findFile(files, /Job Applications\.csv$/i));
    assert.strictEqual(apps.length, 1);
    assert.strictEqual(apps[0].company, 'Orbit Labs');
  });

  await t('scores affinity with weights', () => {
    const procs = [{ stage: 5 }, { stage: 4 }, { stage: 2 }, { stage: 1 }];
    const s = C.score(procs);
    assert.strictEqual(s.offers, 1);
    assert.strictEqual(s.finals, 2);
    assert.strictEqual(s.avgStage, 3);
    // 100 * (0.5*0.25 + 0.3*0.5 + 0.2*0.6) = 39.5
    assert.strictEqual(s.score, 40);
    const noOffers = C.score(procs, { offer: 0, final: 0.5, depth: 0.5 });
    assert.strictEqual(noOffers.score, 55);
  });

  await t('time windows filter by date', () => {
    const now = Date.UTC(2026, 10, 28);
    assert.ok(C.inWindow('2026-06', 12, now));
    assert.ok(!C.inWindow('2024-06', 12, now));
    assert.ok(C.inWindow('2024-06', 0, now));
  });

  await t('imports skill JSON and skips duplicates', () => {
    const s = C.emptyState();
    const data = { processes: [{ company: 'Acme', role: 'Director', date: '2025-03', stage: 9 }, { company: 'acme', role: 'Director', date: '2025-07' }, { role: 'no company' }] };
    assert.strictEqual(C.importProcesses(s, data), 1);
    assert.strictEqual(s.step2.processes[0].stage, 5);
  });

  await t('builds the document from the sample', () => {
    const s = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'examples', 'sample-state.json'), 'utf8'));
    const md = C.buildDocMarkdown(s);
    for (const h of ['## Step 1', '## Step 2', '## Step 3', '## Appendix']) assert.ok(md.includes(h), h);
    assert.ok(md.includes('Northwind Payments'));
    const sig = C.signal(s, 'a1');
    assert.ok(['High', 'Medium', 'Low'].includes(sig.level));
  });

  console.log(`\n${passed} passed`);
})();
