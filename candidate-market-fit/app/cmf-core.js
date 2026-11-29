/*
 * cmf-core.js — parsing and scoring for the Candidate-Market Fit kit.
 * Runs in the browser (window.CMF) and in Node (require('./cmf-core.js')).
 * No dependencies. Nothing here sends data anywhere.
 */
(function (root) {
  'use strict';

  // ---------- Zip reading (browser + Node 18+, via DecompressionStream) ----------

  async function inflateRaw(bytes) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('This browser cannot unzip files. Unzip the export and upload messages.csv instead.');
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  // Returns { "path/in/zip.csv": Uint8Array, ... }. Zips inside the zip are opened too.
  async function readZip(buffer, prefix) {
    prefix = prefix || '';
    const u8 = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('Not a zip file.');
    const count = dv.getUint16(eocd + 10, true);
    let p = dv.getUint32(eocd + 16, true);
    const out = {};
    const dec = new TextDecoder();
    for (let n = 0; n < count; n++) {
      if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('Unsupported zip layout.');
      const method = dv.getUint16(p + 10, true);
      const csize = dv.getUint32(p + 20, true);
      const nameLen = dv.getUint16(p + 28, true);
      const extraLen = dv.getUint16(p + 30, true);
      const commentLen = dv.getUint16(p + 32, true);
      const local = dv.getUint32(p + 42, true);
      const name = dec.decode(u8.subarray(p + 46, p + 46 + nameLen));
      p += 46 + nameLen + extraLen + commentLen;
      if (name.endsWith('/')) continue;
      const lNameLen = dv.getUint16(local + 26, true);
      const lExtraLen = dv.getUint16(local + 28, true);
      const start = local + 30 + lNameLen + lExtraLen;
      const raw = u8.subarray(start, start + csize);
      let data;
      if (method === 0) data = raw.slice();
      else if (method === 8) data = await inflateRaw(raw);
      else continue;
      if (/\.zip$/i.test(name)) Object.assign(out, await readZip(data, prefix + name + '/'));
      else out[prefix + name] = data;
    }
    return out;
  }

  function findFile(files, re) {
    const key = Object.keys(files).find(k => re.test(k));
    return key ? new TextDecoder().decode(files[key]) : null;
  }

  // ---------- CSV ----------

  function parseCSV(text) {
    text = text.replace(/^﻿/, '');
    const rows = [];
    let row = [], field = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') {
          if (text[i + 1] === '"') { field += '"'; i++; } else q = false;
        } else field += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(field); field = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(field); field = '';
        if (row.length > 1 || row[0] !== '') rows.push(row);
        row = [];
      } else field += c;
    }
    if (field !== '' || row.length) { row.push(field); rows.push(row); }
    if (!rows.length) return [];
    const head = rows[0].map(h => h.trim());
    return rows.slice(1).map(r => {
      const o = {};
      head.forEach((h, i) => { o[h] = (r[i] || '').trim(); });
      return o;
    });
  }

  function parseDate(s) {
    if (!s) return null;
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
    if (m) return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]));
    const d = new Date(s);
    return isNaN(d) ? null : d;
  }

  // ---------- Classifying recruiter outreach ----------

  const RECRUITER_RE = /\b(recruit\w*|talent (?:partner|acquisition|team)|sourc(?:er|ing)|executive search|search firm|headhunt\w*|opportunit(?:y|ies)|open role|new role|the role|a role|position|hiring|your background|your experience|would you be (?:open|interested)|interested in (?:exploring|learning|chatting)|confidential search|retained search)\b/i;
  const PRODUCT_RE = /\b(product|PM|CPO|GPM)\b/;
  const LEVELS = [
    ['Exec (CPO / SVP)', /\b(chief product|CPO|SVP|senior vice president)\b/i],
    ['VP', /\b(VP|vice president)\b/i],
    ['Head of Product', /\bhead of product\b/i],
    ['Director', /\b(senior director|sr\.? director|director)\b/i],
    ['GPM / Lead', /\b(group product manager|GPM|product lead|lead product)\b/i],
    ['Senior IC', /\b(principal|staff|senior product manager|sr\.? product manager|senior PM)\b/i],
    ['Founding / early', /\b(founding|first PM|founder)\b/i]
  ];
  const AI_RE = /\b(AI|LLM|GenAI|generative|machine learning|ML|agent\w*)\b/;

  function guessLevel(text) {
    for (const [name, re] of LEVELS) if (re.test(text)) return name;
    return 'Other';
  }

  function guessCompany(text) {
    const m = text.match(/\b(?:at|with|from|join(?:ing)?) ([A-Z][A-Za-z0-9&.\-]+(?: [A-Z][A-Za-z0-9&.\-]+){0,2})/);
    if (!m) return '';
    const bad = /^(The|This|Our|LinkedIn|Product|Director|Head|VP|I|We|You|A|San|New|Hi|Hello|Hey)$/;
    let words = m[1].split(' ');
    const cut = words.findIndex((w, i) => i > 0 && /^(Hi|Hello|Hey|Dear|I|We|Thanks|Thank|Best|Regards)$/.test(w));
    if (cut > 0) words = words.slice(0, cut);
    return bad.test(words[0]) ? '' : words.join(' ').replace(/[.&\-]+$/, '');
  }

  function guessRole(text) {
    const m = text.match(/((?:Senior |Sr\.? |Group |Principal |Lead |Staff |Founding )?(?:VP|Vice President|Head|Director|Chief Product Officer|Product Manager|Product Lead)[^.\n,;!?]{0,60})/i);
    return m ? m[1].split(/\s(?:Hi|Hello|Hey|Dear)\b/)[0].trim().slice(0, 80) : '';
  }

  // Groups messages.csv into conversations and flags likely recruiter outreach.
  // selfName: the user's name as it appears in FROM, used to tell inbound from outbound.
  function analyzeLinkedInMessages(csvText, selfName) {
    const rows = parseCSV(csvText);
    const convs = new Map();
    for (const r of rows) {
      const id = r['CONVERSATION ID'] || r['Conversation ID'];
      if (!id) continue;
      if (!convs.has(id)) convs.set(id, []);
      convs.get(id).push({
        from: r['FROM'] || '', to: r['TO'] || '', date: parseDate(r['DATE']),
        subject: r['SUBJECT'] || '', content: r['CONTENT'] || '', folder: r['FOLDER'] || '',
        title: r['CONVERSATION TITLE'] || ''
      });
    }
    const counts = {};
    rows.forEach(r => { counts[r['FROM']] = (counts[r['FROM']] || 0) + 1; });
    const known = selfName && Object.keys(counts).some(k => k.toLowerCase() === selfName.toLowerCase());
    if (!known) selfName = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || '';
    const self = selfName.toLowerCase();
    const out = [];
    for (const [id, msgs] of convs) {
      msgs.sort((a, b) => (a.date || 0) - (b.date || 0));
      const first = msgs[0];
      if (!first || first.folder === 'SPAM') continue;
      const inbound = first.from.toLowerCase() !== self;
      const other = inbound ? first.from : (first.to.split(',')[0] || '').trim();
      const text = (first.subject + ' ' + first.content).slice(0, 4000);
      const allText = msgs.map(m => m.subject + ' ' + m.content).join(' ').slice(0, 12000);
      const recruiterScore = (RECRUITER_RE.test(text) ? 2 : 0) + (PRODUCT_RE.test(text) ? 1 : 0) + (first.subject ? 1 : 0);
      const replies = msgs.filter(m => m.from.toLowerCase() === self).length;
      out.push({
        id, other, inbound,
        date: first.date ? first.date.toISOString().slice(0, 10) : '',
        subject: first.subject,
        preview: first.content.replace(/\s+/g, ' ').slice(0, 280),
        messages: msgs.length, replied: inbound ? replies > 0 : true,
        likelyRecruiter: recruiterScore >= 3,
        recruiterScore,
        level: guessLevel(text),
        ai: AI_RE.test(text),
        company: guessCompany(text),
        role: guessRole(text),
        mentionsInterview: /\b(interview|onsite|final round|hiring manager|next round|loop)\b/i.test(allText)
      });
    }
    out.sort((a, b) => (b.date > a.date ? 1 : -1));
    return { selfName, conversations: out, totalMessages: rows.length };
  }

  function analyzeJobApplications(csvText) {
    return parseCSV(csvText).map(r => ({
      date: (parseDate(r['Application Date']) || new Date(0)).toISOString().slice(0, 10),
      company: r['Company Name'] || '',
      role: (r['Job Title'] || '').trim(),
      url: r['Job Url'] || ''
    })).filter(a => a.company);
  }

  // ---------- Scoring ----------

  const STAGES = [
    { v: 1, label: 'Recruiter conversation' },
    { v: 2, label: 'First interviews' },
    { v: 3, label: 'Mid-loop' },
    { v: 4, label: 'Final round' },
    { v: 5, label: 'Offer' }
  ];

  const DEFAULT_WEIGHTS = { offer: 0.5, final: 0.3, depth: 0.2 };

  function score(processes, weights) {
    const w = Object.assign({}, DEFAULT_WEIGHTS, weights || {});
    const total = w.offer + w.final + w.depth || 1;
    const n = processes.length;
    if (!n) return { n: 0, finals: 0, offers: 0, avgStage: 0, score: 0 };
    const offers = processes.filter(p => +p.stage >= 5).length;
    const finals = processes.filter(p => +p.stage >= 4).length;
    const avg = processes.reduce((s, p) => s + (+p.stage || 0), 0) / n;
    const raw = (w.offer * offers / n + w.final * finals / n + w.depth * avg / 5) / total;
    return { n, finals, offers, avgStage: Math.round(avg * 10) / 10, score: Math.round(100 * raw) };
  }

  function inWindow(dateStr, months, now) {
    if (!months) return true;
    const d = parseDate(dateStr) || (dateStr && /^\d{4}$/.test(dateStr) ? new Date(Date.UTC(+dateStr, 6, 1)) : null);
    if (!d) return false;
    const cutoff = new Date(now || Date.now());
    cutoff.setUTCMonth(cutoff.getUTCMonth() - months);
    return d >= cutoff;
  }

  // Scores every archetype, for a time window in months (0 = all).
  function scoreArchetypes(state, months, now) {
    const procs = (state.step2.processes || []).filter(p => inWindow(p.date, months, now));
    return (state.archetypes || []).map(a => {
      const mine = procs.filter(p => p.archetype === a.id);
      return Object.assign({ id: a.id, name: a.name }, score(mine, state.step2.weights));
    });
  }

  // High / Medium / Low recruiter signal for one archetype, from processes and pitches.
  function signal(state, archetypeId) {
    const procs = (state.step2.processes || []).filter(p => p.archetype === archetypeId);
    const pitches = (state.step2.conversations || []).filter(c => c.archetype === archetypeId && c.likelyRecruiter).length;
    const finals = procs.filter(p => +p.stage >= 4).length;
    const inbound = procs.filter(p => p.channel === 'inbound').length;
    const pts = procs.length + pitches / 2 + finals * 2 + inbound;
    const level = pts >= 12 ? 'High' : pts >= 5 ? 'Medium' : 'Low';
    return { level, processes: procs.length, pitches, finals, inbound, text: `${level}: ${pitches} pitch${pitches === 1 ? '' : 'es'}, ${procs.length} process${procs.length === 1 ? '' : 'es'}, ${finals} final${finals === 1 ? '' : 's'} or offers` };
  }

  function pitchMix(conversations) {
    const mix = {};
    conversations.filter(c => c.likelyRecruiter && c.inbound).forEach(c => { mix[c.level] = (mix[c.level] || 0) + 1; });
    return mix;
  }

  // ---------- State ----------

  function emptyState() {
    return {
      version: 1,
      name: '',
      archetypes: [],
      step1: { answers: {}, inbound: '', outbound: '' },
      step2: { selfName: '', conversations: [], applications: [], processes: [], weights: Object.assign({}, DEFAULT_WEIGHTS) },
      step3: { rows: [], statement: '', notes: '' }
    };
  }

  function uid() { return Math.random().toString(36).slice(2, 9); }

  // Accepts the JSON the Claude skill produces: { processes: [...] } or a bare array.
  function importProcesses(state, data) {
    const list = Array.isArray(data) ? data : (data.processes || []);
    let added = 0;
    for (const p of list) {
      if (!p.company) continue;
      const dup = state.step2.processes.find(x => x.company.toLowerCase() === String(p.company).toLowerCase() && (x.role || '') === (p.role || '') && (x.date || '').slice(0, 4) === String(p.date || '').slice(0, 4));
      if (dup) continue;
      state.step2.processes.push({
        id: uid(), company: String(p.company), role: p.role || '', date: String(p.date || ''),
        source: p.source || 'email', channel: p.channel === 'outbound' ? 'outbound' : 'inbound',
        stage: Math.max(1, Math.min(5, +p.stage || 1)), outcome: p.outcome || '',
        archetype: p.archetype || '', notes: p.notes || ''
      });
      added++;
    }
    return added;
  }

  // ---------- Step 3 document ----------

  function stageLabel(v) { const s = STAGES.find(x => x.v === +v); return s ? s.label : ''; }

  function buildDocMarkdown(state, now) {
    const a = state.step1.answers || {};
    const L = [];
    const name = state.name || 'Candidate';
    L.push(`# Candidate-Market Fit: ${name}`, '');
    L.push('_A spear, not a net: one specific sentence per channel._', '');
    L.push('## Candidate-market fit statements', '');
    const st = (state.step3.statement || '').trim();
    if (st && st !== (state.step1.inbound || '').trim() && st !== (state.step1.outbound || '').trim()) L.push(`**Lead statement:** ${st}`, '');
    if (state.step1.inbound) L.push(`**Inbound:** ${state.step1.inbound}`, '');
    if (state.step1.outbound) L.push(`**Outbound:** ${state.step1.outbound}`, '');
    L.push('## Step 1: What I want (aspirational fit)', '');
    for (const q of QUESTIONS) if (a[q.id]) L.push(`**${q.label}**`, '', a[q.id], '');
    if ((state.archetypes || []).length) {
      L.push('**Top archetypes**', '');
      state.archetypes.forEach((x, i) => L.push(`${i + 1}. **${x.name || 'Untitled'}**${x.desc ? ': ' + x.desc : ''}`));
      L.push('');
    }
    L.push('## Step 2: What the market says (recruiter fit)', '');
    const procs = state.step2.processes || [];
    const all = score(procs, state.step2.weights);
    L.push(`${procs.length} processes, ${all.finals} reached a final round or offer, ${all.offers} offers.`, '');
    L.push('| Archetype | Processes | Finals+ | Offers | Avg stage | Affinity: 4 yrs | 2 yrs | 12 mo |', '|---|---|---|---|---|---|---|---|');
    const w2 = scoreArchetypes(state, 24, now), w1 = scoreArchetypes(state, 12, now);
    const fmt = x => x.n ? x.score : '–';
    scoreArchetypes(state, 48, now).forEach((s, i) => L.push(`| ${s.name} | ${s.n} | ${s.finals} | ${s.offers} | ${s.avgStage} | ${fmt(s)} | ${fmt(w2[i])} | ${fmt(w1[i])} |`));
    L.push('');
    const mix = pitchMix(state.step2.conversations || []);
    if (Object.keys(mix).length) {
      L.push('Inbound LinkedIn pitches by level: ' + Object.entries(mix).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${v}`).join(', ') + '.', '');
    }
    L.push('## Step 3: Convergence', '');
    L.push('| Rank | Archetype | Examples | Recruiter signal | Inbound or outbound, and why | Reasons not to |', '|---|---|---|---|---|---|');
    for (const r of state.step3.rows || []) {
      const ar = (state.archetypes || []).find(x => x.id === r.archetype) || { name: r.archetype };
      L.push(`| ${r.rank || ''} | ${esc(ar.name)} | ${esc(r.examples)} | ${esc(signal(state, r.archetype).text)} | ${esc((r.channel || '') + (r.why ? ': ' + r.why : ''))} | ${esc(r.reasonsNot)} |`);
    }
    L.push('');
    if (state.step3.notes) L.push('### Delta between aspiration and market', '', state.step3.notes, '');
    L.push('## Appendix: every process and how far it went', '');
    L.push('| Date | Company | Role | Source | Channel | Stage reached | Outcome | Archetype |', '|---|---|---|---|---|---|---|---|');
    const sorted = procs.slice().sort((x, y) => (y.date > x.date ? 1 : -1));
    for (const p of sorted) {
      const ar = (state.archetypes || []).find(x => x.id === p.archetype);
      L.push(`| ${p.date} | ${esc(p.company)} | ${esc(p.role)} | ${esc(p.source)} | ${p.channel} | ${stageLabel(p.stage)} | ${esc(p.outcome)} | ${ar ? esc(ar.name) : ''} |`);
    }
    L.push('', '---', 'Made with the Candidate-Market Fit kit. Scoring: affinity = 100 x weighted mix of offer rate, share reaching final round or offer, and average stage / 5.');
    return L.join('\n');
  }

  function esc(s) { return String(s || '').replace(/\|/g, '/').replace(/\n/g, ' '); }

  // Step 1 prompts (shared by the app, the skill and the doc).
  const QUESTIONS = [
    { id: 'spike', label: 'Where do you spike?', hint: 'The one or two things you do better than most peers. Give an example from two different jobs.' },
    { id: 'energy', label: 'What work gives you energy?', hint: 'Zero-to-one, scaling, optimizing, managing, hands-on building. Be specific.' },
    { id: 'drains', label: 'What drains you or goes badly?', hint: 'Cultures, team shapes or kinds of work where you have struggled, and why.' },
    { id: 'gaps', label: 'Where do you need help?', hint: 'Honest weaknesses you are working on.' },
    { id: 'environment', label: 'What environment do you need?', hint: 'Agency, pace, manager, how decisions get made.' },
    { id: 'stage', label: 'Company stage and size', hint: 'Startup, growth stage (which series), late-stage, public, big tech. Growth rate floor?' },
    { id: 'domain', label: 'Domains and problem spaces', hint: 'Industries, user types, technologies you want to work on.' },
    { id: 'level', label: 'Level and role shape', hint: 'IC or manager, title range, scope you want.' },
    { id: 'constraints', label: 'Constraints', hint: 'Location, hours, compensation floor, equity view, timing.' },
    { id: 'examples', label: 'Example companies that excite you', hint: 'Named companies or teams, and what about them fits.' }
  ];

  const api = {
    readZip, findFile, parseCSV, parseDate,
    analyzeLinkedInMessages, analyzeJobApplications,
    score, scoreArchetypes, signal, pitchMix, inWindow,
    emptyState, importProcesses, buildDocMarkdown, stageLabel, uid,
    STAGES, QUESTIONS, DEFAULT_WEIGHTS, LEVELS
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CMF = api;
})(typeof window !== 'undefined' ? window : globalThis);
