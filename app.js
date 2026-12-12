/* Del Rio Handoff Walkthrough
   Pure static app. No build step, no network calls, no real data.
   Everything is stored only in this browser (localStorage). */
(function () {
  'use strict';

  /* ---------- storage (safe even if localStorage is blocked) ---------- */
  var KEYS = {
    seen: 'drh_seen_v1',
    help: 'drh_help_v1',
    tour: 'drh_tour_done_v1',
    queue: 'drh_queue_v1',
    pilot: 'drh_pilot_v1',
    checks: 'drh_checks_v1'
  };
  var memStore = {};
  var store = {
    get: function (k) {
      try { return window.localStorage.getItem(k); } catch (e) { return Object.prototype.hasOwnProperty.call(memStore, k) ? memStore[k] : null; }
    },
    set: function (k, v) {
      try { window.localStorage.setItem(k, v); } catch (e) { memStore[k] = v; }
    },
    del: function (k) {
      try { window.localStorage.removeItem(k); } catch (e) { delete memStore[k]; }
    }
  };
  function readJSON(k, fallback) {
    try {
      var raw = store.get(k);
      if (!raw) { return fallback; }
      var v = JSON.parse(raw);
      return v === null || v === undefined ? fallback : v;
    } catch (e) { return fallback; }
  }
  function writeJSON(k, v) { store.set(k, JSON.stringify(v)); }

  /* ---------- helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var toastTimer = 0;
  function toast(msg, ms) {
    var el = $('#toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, ms || 2600);
  }

  /* Place a floating card near a rect without ever clipping off-screen.
     Returns true when placed beside the rect, false when no side fits. */
  function placeCard(card, rect, gap) {
    var vw = window.innerWidth, vh = window.innerHeight, m = 12;
    var cw = card.offsetWidth, ch = card.offsetHeight;
    var cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    var tries = [
      { x: cx - cw / 2, y: rect.bottom + gap },
      { x: cx - cw / 2, y: rect.top - gap - ch },
      { x: rect.right + gap, y: cy - ch / 2 },
      { x: rect.left - gap - cw, y: cy - ch / 2 }
    ];
    for (var i = 0; i < tries.length; i++) {
      var x = clamp(tries[i].x, m, vw - cw - m);
      var y = clamp(tries[i].y, m, vh - ch - m);
      var fitsSide = (i < 2) ? (Math.abs(y - tries[i].y) < 1) : (Math.abs(x - tries[i].x) < 1);
      if (fitsSide && ch + 2 * m <= vh && cw + 2 * m <= vw) {
        card.style.left = Math.round(x) + 'px';
        card.style.top = Math.round(y) + 'px';
        return true;
      }
    }
    return false;
  }

  function scrollInto(el, block) {
    try { el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: block || 'center' }); }
    catch (e) { el.scrollIntoView(); }
  }

  /* ---------- content ---------- */
  var STAGES = {
    1: {
      title: 'Box 1: 01_Drop_From_DelRio', badge: 'Del Rio Action #1', owner: 'Del Rio',
      goes: 'Raw requests, rough notes, and any brand-new duty. Messy is fine.',
      files: ['REQ_[TASK_NAME]_[DATES].txt', 'NOTE_[TOPIC].txt', 'NEW_PROGRAM_[PROGRAM_NAME].txt'],
      next: 'Drop it and walk away. Katelyn picks it up and moves it to Box 2.'
    },
    2: {
      title: 'Box 2: 02_Katelyn_Working', badge: 'Katelyn Builds', owner: 'Katelyn',
      goes: 'Katelyn builds the LI / LEI packet, Ops memo, or Soldier packet here.',
      files: ['LI_LEI_Packet_[SOLDIER_NAME]_DRAFT', 'MEMO_[REQUESTING_UNIT]_[VEHICLE_TYPE]_DRAFT', 'STP_Request_Tracker'],
      next: 'When the draft is complete, Katelyn moves it to Box 3 for the check.'
    },
    3: {
      title: 'Box 3: 03_Ready_For_DelRio_Check', badge: 'Del Rio Action #2', owner: 'Del Rio',
      goes: 'Finished drafts waiting for a 60-second sanity check before GEARS or Teams.',
      files: ['LI_LEI_Packet_[SOLDIER_NAME]_READY', 'MEMO_[REQUESTING_UNIT]_[VEHICLE_TYPE]_READY'],
      next: 'Del Rio checks names, dates, and counts. Good: Katelyn submits. Needs a fix: note it and it goes back to Box 2.'
    },
    4: {
      title: 'Box 4: 04_Submitted_Archive', badge: 'Logged & Done', owner: 'Katelyn',
      goes: 'Everything that has been submitted, logged, and filed.',
      files: ['LI_LEI_Packet_[SOLDIER_NAME]_SUBMITTED_[DATES]', 'MEMO_[REQUESTING_UNIT]_SENT_[DATES]'],
      next: 'Nothing. Del Rio can look here any time to see what is done.'
    }
  };
  var BADGE_CLASS = { 1: 'badge-amber', 2: 'badge-blue', 3: 'badge-amber', 4: 'badge-green' };

  var SIM_CAPTIONS = [
    'Box 1: Del Rio drops LI_LEI_Packet_Demo (raw request) and walks away.',
    'Box 2: Katelyn builds the packet remotely.',
    'Box 3: Del Rio does the 60-second check. Looks good.',
    'Box 4: Submitted and logged. Done.'
  ];

  var HELP = {
    'box-1': { title: 'Box 1: Drop it', what: 'Shows the folder where Del Rio drops raw requests and notes. No formatting needed.', tryIt: 'Open it, then picture dropping a messy note about a new training task.' },
    'box-2': { title: 'Box 2: Katelyn builds', what: 'Shows where Katelyn builds packets and memos so Del Rio never has to.', tryIt: 'Open it to see the draft file names Katelyn works with.' },
    'box-3': { title: 'Box 3: Check it', what: 'Shows the 60-second check Del Rio does before anything goes to GEARS or Teams.', tryIt: 'Open it to see exactly what to check: names, dates, counts.' },
    'box-4': { title: 'Box 4: Logged and done', what: 'Shows where finished and submitted work is archived.', tryIt: 'Open it to see how Del Rio can look back at what is already done.' },
    'sim': { title: 'Simulate a packet', what: 'Animates one sample packet moving from Box 1 to Box 4, with a caption at each stop.', tryIt: 'Press it once and watch who touches the packet at each box.' },
    'wf-li': { title: 'LI / LEI and Drivers Training', what: 'Opens a checkable GEARS-style checklist and a blank packet folder layout.', tryIt: 'Tick off the steps for one made-up packet and watch the progress bar.' },
    'wf-memo': { title: 'Ops Section Tasking Memos', what: 'Opens a memo with placeholders only and a button to copy the template.', tryIt: 'Copy the template, then paste it into a document inside Army 365 and fill it in there.' },
    'wf-soldier': { title: 'Soldier Packets and STP Outreach', what: 'Opens a standard checklist and a ready-to-send message asking for an IPPS-A STP.', tryIt: 'Copy the outreach message and swap the placeholders when sending inside Army 365.' },
    'wf-new': { title: 'New Program Drop', what: 'Opens a mini form for dropping a brand-new duty into Box 1 without building a new process.', tryIt: 'Type a made-up program name, pick a routing system, and drop it.' },
    'drop-form': { title: 'New Program Drop form', what: 'Adds your entry to a demo queue on this page. It is a local browser demo, so nothing is sent.', tryIt: 'Enter a fake program like "Sample Training Program" and press Drop into Box 1.' },
    'copy-memo': { title: 'Copy placeholder template', what: 'Copies the memo template with placeholders to your clipboard.', tryIt: 'Paste it into a blank document inside Army 365 and fill in the real details there.' },
    'copy-outreach': { title: 'Copy outreach message', what: 'Copies a short message asking a Soldier to send their STP from IPPS-A through Army 365.', tryIt: 'Paste into Teams and replace [SOLDIER_NAME] and [DATES].' },
    'opsec': { title: 'The OPSEC / CUI boundary', what: 'Splits what stays inside Army 365 / AVD from what personal or offline tools may hold.', tryIt: 'Before using any tool, ask: is this real data? If yes, it stays inside Army 365.' },
    'pilot-li': { title: 'Pilot: 1 LI / LEI Packet', what: 'Builds a one-page plan for starting with a single LI / LEI packet.', tryIt: 'Pick this if there is one E-5 or above ready to be certified.' },
    'pilot-memo': { title: 'Pilot: 1 Ops Section Memo', what: 'Builds a one-page plan for starting with a single tasking memo.', tryIt: 'Pick this if a support request is already waiting.' },
    'pilot-drivers': { title: 'Pilot: 1 Drivers Training Packet', what: 'Builds a one-page plan for starting with a single drivers training packet.', tryIt: 'Pick this if a packet is the thing Del Rio would most like off her plate.' }
  };

  var WORKFLOWS = {
    li: {
      title: 'LI / LEI & Drivers Training Packets',
      checklist: [
        'Confirm the candidate meets the unit requirement (E-5 or above)',
        'Gather the required forms from the current checklist',
        'Collect prerequisite records (inside Army 365 only)',
        'Complete the course enrollment steps',
        'Build the packet in the order the portal asks for it',
        'Move it to Box 3 for the 60-second check',
        'Submit in GEARS and move it to Box 4'
      ],
      tree: 'LI_LEI_Packet_[SOLDIER_NAME]/\n  01_Cover_Memo_[DATES].docx\n  02_Required_Forms/\n  03_Course_Records/\n  04_Routing_Notes.txt\n  05_Final_Check_Sign-off.txt'
    },
    memo: {
      title: 'Ops Section Tasking Memos',
      template: [
        '[UNIT_LETTERHEAD]',
        '[OFFICE_SYMBOL]                                        [DATES]',
        '',
        'MEMORANDUM FOR [REQUESTING_UNIT]',
        '',
        'SUBJECT: Request for Support, [TASK_NAME]',
        '',
        '1. References. [REFERENCES]',
        '',
        '2. Purpose. Request [QUANTITY] x [VEHICLE_TYPE] and [QUANTITY] x [OPERATOR_ROLE] in support of [TASK_NAME].',
        '',
        '3. Date and time. [DATES], [START_TIME] to [END_TIME].',
        '',
        '4. Location. [LOCATION]',
        '',
        '5. The point of contact for this request is the undersigned at [PHONE_OR_EMAIL].',
        '',
        '                                        [SIGNATURE_BLOCK]'
      ].join('\n')
    },
    soldier: {
      title: 'Soldier Packets & IPPS-A STP Outreach',
      checklist: [
        'List who is needed for the packet ([SOLDIER_NAME])',
        'Send the STP request through Army 365 (Teams or OneDrive)',
        'Set a due date ([DATES])',
        'Confirm the STP arrived in the private shared folder',
        'Check the bio and packet items against the checklist',
        'Move it to Box 3 for the 60-second check',
        'Log it in Box 4 when done'
      ],
      message: 'Hi [SOLDIER_NAME], I am pulling packet items for [PROGRAM_NAME]. Please pull your Soldier Talent Profile (STP) from IPPS-A and send it through Army 365 (Teams or OneDrive), not personal email or text. I need it by [DATES]. Reply here if anything is unclear. Thank you.'
    }
  };

  var PILOTS = {
    li: {
      title: '1 LI / LEI Packet', why: 'It is the work that frees Del Rio from being the only instructor and inspector.',
      steps: [
        ['amber', 'Del Rio', 'Drops the request for one LI / LEI packet in Box 1.'],
        ['blue', 'Katelyn', 'Builds the packet in Box 2 using the checklist.'],
        ['amber', 'Del Rio', 'Does the 60-second check in Box 3.'],
        ['green', 'Katelyn', 'Submits in GEARS and logs it in Box 4.']
      ],
      success: 'Success looks like: one packet submitted, and Del Rio only spent two short moments on it.'
    },
    memo: {
      title: '1 Ops Section Memo', why: 'It shows the full loop fast, because one memo is quick to build and check.',
      steps: [
        ['amber', 'Del Rio', 'Drops one support request in Box 1.'],
        ['blue', 'Katelyn', 'Drafts the memo from the placeholder template in Box 2.'],
        ['amber', 'Del Rio', 'Checks the unit, vehicle type, and dates in Box 3.'],
        ['green', 'Katelyn', 'Sends it and logs it in Box 4.']
      ],
      success: 'Success looks like: one memo sent without Del Rio opening a blank document.'
    },
    drivers: {
      title: '1 Drivers Training Packet', why: 'It takes the most visible piece of paperwork off Del Rio while she runs training in person.',
      steps: [
        ['amber', 'Del Rio', 'Drops the notes for one drivers training packet in Box 1.'],
        ['blue', 'Katelyn', 'Builds the packet in Box 2.'],
        ['amber', 'Del Rio', 'Does the 60-second check in Box 3.'],
        ['green', 'Katelyn', 'Files it and logs it in Box 4.']
      ],
      success: 'Success looks like: one packet done while Del Rio stayed on the floor.'
    }
  };

  var TOUR = [
    { target: '#split', title: 'The Role Split',
      where: 'The big picture at the top of the page.',
      what: 'Del Rio runs the in-person work. Katelyn runs the remote admin. Del Rio only touches 2 boxes: Drop it and Check it.',
      next: 'Press Next to meet Box 1.' },
    { target: '#stage-1', title: 'Box 1: 01_Drop_From_DelRio',
      where: 'First box of the pipeline. This is Del Rio Action #1.',
      what: 'Del Rio drops raw requests and rough notes here, then walks away. No formatting needed.',
      next: 'Press Next to see where Katelyn works.' },
    { target: '#stage-2', title: 'Box 2: 02_Katelyn_Working',
      where: 'Second box. This one is all Katelyn.',
      what: 'Katelyn builds the packets and memos remotely. Del Rio does nothing here.',
      next: 'Press Next to see the second Del Rio action.' },
    { target: '#stage-3', title: 'Box 3: 03_Ready_For_DelRio_Check',
      where: 'Third box. This is Del Rio Action #2.',
      what: 'A 60-second check before anything goes to GEARS or Teams. Good: it moves on. Needs a fix: it goes back.',
      next: 'Press Next to see the 4 workflows.' },
    { target: '#workflow-grid', title: 'The 4 Workflows and New Program Drop',
      where: 'Section 3: the cards under "The 4 core workflows".',
      what: 'LI / LEI packets, Ops memos, and Soldier packets all run through the same 4 boxes. Anything new from Del Rio goes in Box 1 with New Program Drop, so no new process is needed.',
      next: 'Press Next to see the OPSEC split and the Monday test.' },
    { target: '#opsec-zone', title: 'OPSEC Split and the Monday 1-Item Test',
      where: 'Section 4, the last section.',
      what: 'Real data stays inside Army 365 / AVD. Personal and offline tools hold placeholders only. On Monday we test with just 1 real item.',
      next: 'Press Finish, then click anything to try it. Each thing explains itself the first time.' }
  ];

  /* ---------- state ---------- */
  var state = {
    help: store.get(KEYS.help) !== 'off',
    seen: readJSON(KEYS.seen, []),
    queue: readJSON(KEYS.queue, []),
    pilot: store.get(KEYS.pilot),
    checks: readJSON(KEYS.checks, {}),
    stage: 1,
    wf: null
  };
  if (!Array.isArray(state.seen)) { state.seen = []; }
  if (!Array.isArray(state.queue)) { state.queue = []; }
  if (!state.checks || typeof state.checks !== 'object') { state.checks = {}; }

  /* ---------- pipeline ---------- */
  var stageEls = [1, 2, 3, 4].map(function (n) { return $('#stage-' + n); });

  function renderStageDetail(n) {
    var s = STAGES[n];
    state.stage = n;
    stageEls.forEach(function (el, i) { el.setAttribute('aria-pressed', String(i + 1 === n)); });
    var files = s.files.map(function (f) { return '<code>' + esc(f) + '</code>'; }).join('<br>');
    $('#stage-detail').innerHTML =
      '<h3>' + esc(s.title) + ' <span class="badge ' + BADGE_CLASS[n] + '">' + esc(s.badge) + '</span></h3>' +
      '<div class="detail-grid">' +
      '<div><h4>Owner</h4><p>' + esc(s.owner) + '</p></div>' +
      '<div><h4>What goes in</h4><p>' + esc(s.goes) + '</p></div>' +
      '<div><h4>Sample placeholder files</h4><p>' + files + '</p></div>' +
      '<div><h4>Next step</h4><p>' + esc(s.next) + '</p></div>' +
      '</div>';
  }

  var sim = { running: false, timer: 0, i: 0 };
  function clearSimVisuals() {
    stageEls.forEach(function (el) { el.classList.remove('has-token', 'visited'); });
  }
  function stopSim(resetText) {
    clearTimeout(sim.timer);
    sim.running = false;
    var btn = $('#btn-sim');
    btn.disabled = false;
    btn.textContent = 'Simulate a Packet Moving Through All 4 Boxes';
    clearSimVisuals();
    var st = $('#sim-status');
    st.classList.remove('running', 'done');
    if (resetText) { st.textContent = 'Press the button to watch one sample packet travel Box 1 to Box 4.'; }
  }
  function simulate() {
    if (sim.running) { return; }
    stopSim(false);
    sim.running = true;
    sim.i = 0;
    var btn = $('#btn-sim'), st = $('#sim-status');
    btn.disabled = true;
    btn.textContent = 'Packet moving...';
    st.classList.remove('done');
    st.classList.add('running');
    function step() {
      var n = sim.i + 1;
      stageEls.forEach(function (el, idx) {
        el.classList.toggle('has-token', idx + 1 === n);
        if (idx + 1 < n) { el.classList.add('visited'); }
      });
      renderStageDetail(n);
      st.textContent = SIM_CAPTIONS[sim.i];
      sim.i += 1;
      if (sim.i < 4) {
        sim.timer = setTimeout(step, reduceMotion ? 900 : 1800);
      } else {
        sim.timer = setTimeout(function () {
          sim.running = false;
          btn.disabled = false;
          btn.textContent = 'Run it again';
          st.classList.remove('running');
          st.classList.add('done');
          st.textContent = 'Done. Del Rio touched it twice: Drop it (Box 1) and Check it (Box 3).';
          stageEls.forEach(function (el) { el.classList.remove('has-token'); });
        }, reduceMotion ? 900 : 1800);
      }
    }
    step();
  }

  function renderQueueChip() {
    var chip = $('#stage1-queue');
    if (state.queue.length) {
      chip.hidden = false;
      chip.textContent = 'Demo queue: ' + state.queue.length;
    } else {
      chip.hidden = true;
      chip.textContent = '';
    }
  }

  /* ---------- workflows ---------- */
  function checklistHTML(id) {
    var wf = WORKFLOWS[id];
    var saved = Array.isArray(state.checks[id]) ? state.checks[id] : [];
    var items = wf.checklist.map(function (t, i) {
      return '<li><label><input type="checkbox" data-check="' + id + '" data-i="' + i + '"' + (saved[i] ? ' checked' : '') + '><span>' + esc(t) + '</span></label></li>';
    }).join('');
    return '<ul class="checklist">' + items + '</ul>' +
      '<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="progress-' + id + '"><i></i></div>' +
      '<p class="progress-label" id="progress-label-' + id + '"></p>';
  }
  function updateProgress(id) {
    var wf = WORKFLOWS[id];
    var boxes = $all('input[data-check="' + id + '"]');
    var done = boxes.filter(function (b) { return b.checked; }).length;
    var total = wf.checklist.length;
    var pct = Math.round((done / total) * 100);
    var bar = $('#progress-' + id);
    if (!bar) { return; }
    bar.setAttribute('aria-valuenow', String(pct));
    $('i', bar).style.width = pct + '%';
    $('#progress-label-' + id).textContent = done + ' of ' + total + ' steps done (' + pct + '%)' + (done === total ? '. Ready for the Box 3 check.' : '');
  }
  function phHTML(text) {
    return esc(text).replace(/\[[A-Z_]+\]/g, function (m) { return '<span class="ph">' + m + '</span>'; });
  }
  function queueHTML() {
    if (!state.queue.length) {
      return '<p class="note">Nothing dropped yet. Try the form above.</p>';
    }
    return '<ul class="queue-list">' + state.queue.map(function (q, i) {
      return '<li><span class="q-name">' + esc(q.name) + '</span><span class="q-meta">Routing: ' + esc(q.route) + '</span>' +
        (q.note ? '<span class="q-meta">Note: ' + esc(q.note) + '</span>' : '') +
        '<span class="tag-local">In Box 1 (local demo)</span>' +
        '<button type="button" class="link-btn" data-remove="' + i + '">Remove</button></li>';
    }).join('') + '</ul>';
  }

  function renderWorkflow(id) {
    state.wf = id;
    $all('.wf-card').forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-wf') === id)); });
    var p = $('#wf-panel');
    var h = '';
    if (id === 'li') {
      var w = WORKFLOWS.li;
      h = '<h3>' + esc(w.title) + '</h3><div class="wf-two"><div><p class="sec-h">GEARS step-by-step checklist (generic)</p>' + checklistHTML('li') +
        '<p class="note">Generic placeholder steps. Always follow the current checklist shown inside the portal.</p></div>' +
        '<div><p class="sec-h">Blank packet folder layout</p><pre class="tree">' + esc(w.tree) + '</pre></div></div>';
    } else if (id === 'memo') {
      h = '<h3>' + esc(WORKFLOWS.memo.title) + '</h3><p class="sec-h">AR 25-50 style placeholder memo</p>' +
        '<pre class="tpl">' + phHTML(WORKFLOWS.memo.template) + '</pre>' +
        '<div class="copy-row"><button type="button" class="btn btn-dark" id="btn-copy-memo" data-help="copy-memo">Copy Placeholder Template</button>' +
        '<span class="note" style="margin:0">Fill in real details only inside Army 365 / AVD.</span></div>';
    } else if (id === 'soldier') {
      h = '<h3>' + esc(WORKFLOWS.soldier.title) + '</h3><div class="wf-two"><div><p class="sec-h">Standard checklist</p>' + checklistHTML('soldier') + '</div>' +
        '<div><p class="sec-h">Outreach message: request an STP from IPPS-A</p><pre class="tpl">' + phHTML(WORKFLOWS.soldier.message) + '</pre>' +
        '<div class="copy-row"><button type="button" class="btn btn-dark" id="btn-copy-outreach" data-help="copy-outreach">Copy Outreach Message</button></div></div></div>';
    } else if (id === 'new') {
      h = '<h3>New Program Drop <span class="tag-local">Local browser demo</span></h3>' +
        '<p class="sub" style="margin-bottom:14px">Del Rio took on something new? Do not build a new process. Drop it in Box 1 and Katelyn plugs it into the same pipeline.</p>' +
        '<form class="form" id="drop-form" data-help="drop-form" autocomplete="off" novalidate>' +
        '<label>Program Name<input type="text" id="f-name" maxlength="80" placeholder="Example: Sample Training Program"></label>' +
        '<label>Routing System<select id="f-route"><option>GEARS</option><option>Teams</option><option>Other</option></select></label>' +
        '<label>Quick Note<textarea id="f-note" maxlength="200" placeholder="One line is plenty"></textarea></label>' +
        '<p class="warn">Practice only: use made-up names. Never type real Soldier names, units, or mission details here.</p>' +
        '<div><button type="submit" class="btn btn-primary">Drop into Box 1</button></div></form>' +
        '<div class="queue"><h4>Live demo queue: Box 1 <span class="tag-local">Local browser demo</span></h4><div id="queue-wrap">' + queueHTML() + '</div></div>';
    }
    p.innerHTML = h;
    if (id === 'li' || id === 'soldier') { updateProgress(id); }
  }

  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? okMsg : 'Copy blocked by the browser. Select the text and press Ctrl+C.');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback);
    } else { fallback(); }
  }

  /* ---------- pilot ---------- */
  function renderPilot(id) {
    var el = $('#pilot-plan');
    $all('.pilot-card').forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-pilot') === id)); });
    var pl = PILOTS[id];
    if (!pl) { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    el.innerHTML = '<h3>Monday Pilot Plan: ' + esc(pl.title) + '</h3>' +
      '<p style="margin-bottom:14px"><b>Why this one:</b> ' + esc(pl.why) + '</p>' +
      '<ol class="plan-steps">' + pl.steps.map(function (s) {
        return '<li><span class="who who-' + s[0] + '">' + esc(s[1]) + '</span>' + esc(s[2]) + '</li>';
      }).join('') + '</ol>' +
      '<p class="success">' + esc(pl.success) + '</p>';
  }

  /* ---------- first-click help ---------- */
  var pop = $('#help-pop'), popBackdrop = $('#help-backdrop');
  var popFor = null, popId = null;

  function renderHelpToggle() {
    var b = $('#btn-help');
    b.textContent = 'First-Click Help: ' + (state.help ? 'ON' : 'OFF');
    b.setAttribute('aria-pressed', String(state.help));
  }
  function markSeen(id) {
    if (id && state.seen.indexOf(id) === -1) {
      state.seen.push(id);
      writeJSON(KEYS.seen, state.seen);
    }
  }
  function positionPopover() {
    if (!popFor || pop.hidden) { return; }
    var rect = popFor.getBoundingClientRect();
    var beside = placeCard(pop, rect, 14);
    if (!beside) {
      popBackdrop.hidden = false;
      pop.style.left = Math.max(12, Math.round((window.innerWidth - pop.offsetWidth) / 2)) + 'px';
      pop.style.top = Math.max(12, Math.round((window.innerHeight - pop.offsetHeight) / 2)) + 'px';
    } else {
      popBackdrop.hidden = true;
    }
  }
  function closePopover(markAsSeen) {
    if (pop.hidden) { return; }
    if (markAsSeen) { markSeen(popId); }
    pop.hidden = true;
    popBackdrop.hidden = true;
    if (popFor) { popFor.classList.remove('help-anchor'); }
    popFor = null;
    popId = null;
  }
  function openPopover(el, id, keepFocus) {
    closePopover(true);
    var h = HELP[id];
    if (!h) { return; }
    $('#help-title').textContent = h.title;
    $('#help-what').textContent = h.what;
    $('#help-try').textContent = h.tryIt;
    popFor = el;
    popId = id;
    el.classList.add('help-anchor');
    pop.hidden = false;
    var r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) { scrollInto(el, 'center'); }
    positionPopover();
    if (!keepFocus) { $('#help-ok').focus({ preventScroll: true }); }
  }

  /* ---------- guided tour ---------- */
  var tour = { active: false, i: 0, target: null, raf: 0 };
  var tRoot = $('#tour-root'), tSpot = $('#tour-spot'), tCard = $('#tour-card');
  var tourHideTimer = 0;

  function buildDots() {
    $('#tour-dots').innerHTML = TOUR.map(function () { return '<i></i>'; }).join('');
  }
  function positionTour() {
    if (!tour.active || !tour.target) { return; }
    var r = tour.target.getBoundingClientRect();
    var pad = 12;
    var rect = { left: r.left - pad, top: r.top - pad, width: r.width + pad * 2, height: r.height + pad * 2 };
    rect.right = rect.left + rect.width;
    rect.bottom = rect.top + rect.height;
    tSpot.style.left = Math.round(rect.left) + 'px';
    tSpot.style.top = Math.round(rect.top) + 'px';
    tSpot.style.width = Math.round(rect.width) + 'px';
    tSpot.style.height = Math.round(rect.height) + 'px';
    if (!placeCard(tCard, rect, 20)) {
      tCard.style.left = Math.max(12, window.innerWidth - tCard.offsetWidth - 24) + 'px';
      tCard.style.top = Math.max(12, window.innerHeight - tCard.offsetHeight - 24) + 'px';
    }
  }
  function trackTour(ms) {
    cancelAnimationFrame(tour.raf);
    var until = performance.now() + ms;
    (function loop() {
      positionTour();
      if (tour.active && performance.now() < until) { tour.raf = requestAnimationFrame(loop); }
    })();
  }
  function showStep(i) {
    var s = TOUR[i];
    if (tour.target) { tour.target.classList.remove('tour-target'); }
    tour.i = i;
    tour.target = $(s.target);
    tour.target.classList.add('tour-target');
    $('#tour-step').textContent = 'Step ' + (i + 1) + ' of ' + TOUR.length;
    $('#tour-title').textContent = s.title;
    $('#tour-where').textContent = s.where;
    $('#tour-what').textContent = s.what;
    $('#tour-next').textContent = s.next;
    $('#tour-back').disabled = i === 0;
    $('#tour-next-btn').textContent = i === TOUR.length - 1 ? 'Finish' : 'Next';
    $all('#tour-dots i').forEach(function (d, k) {
      d.className = k === i ? 'on' : (k < i ? 'past' : '');
    });
    var tall = tour.target.getBoundingClientRect().height > window.innerHeight * 0.38;
    scrollInto(tour.target, tall ? 'start' : 'center');
    trackTour(1400);
    $('#tour-next-btn').focus({ preventScroll: true });
  }
  function startTour() {
    closePopover(false);
    stopSim(true);
    clearTimeout(tourHideTimer);
    tour.active = true;
    tRoot.hidden = false;
    document.body.classList.add('touring');
    void tRoot.offsetWidth;
    tRoot.classList.add('on');
    showStep(0);
  }
  function endTour(completed) {
    if (!tour.active) { return; }
    tour.active = false;
    cancelAnimationFrame(tour.raf);
    if (tour.target) { tour.target.classList.remove('tour-target'); }
    tour.target = null;
    document.body.classList.remove('touring');
    tRoot.classList.remove('on');
    store.set(KEYS.tour, '1');
    tourHideTimer = setTimeout(function () { tRoot.hidden = true; }, 320);
    if (completed) {
      toast('Tour done. Click anything to try it: each thing explains itself the first time.', 3800);
    } else {
      toast('Tour skipped. You can restart it any time with "Start Guided Tour".');
    }
  }
  function tourNext() {
    if (tour.i >= TOUR.length - 1) { endTour(true); } else { showStep(tour.i + 1); }
  }
  function tourBack() { if (tour.i > 0) { showStep(tour.i - 1); } }

  /* ---------- reset ---------- */
  function resetDemo() {
    if (tour.active) { endTour(false); }
    closePopover(false);
    stopSim(true);
    Object.keys(KEYS).forEach(function (k) { store.del(KEYS[k]); });
    state.seen = [];
    state.queue = [];
    state.pilot = null;
    state.checks = {};
    state.help = true;
    state.wf = null;
    renderHelpToggle();
    renderQueueChip();
    renderStageDetail(1);
    renderPilot(null);
    $all('.wf-card').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
    $('#wf-panel').innerHTML = '<p class="empty">Pick a workflow card above to preview it here.</p>';
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    toast('Reset complete: tour, first-click help, and demo queue cleared. Reload to see the auto tour, or press Start Guided Tour.', 4200);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    if (tour.active) { return; }
    var t = e.target;
    if (!(t instanceof Element)) { return; }
    if (t.closest('#help-pop') || t.closest('#btn-help') || t.closest('#btn-reset') || t.closest('#btn-tour')) { return; }
    if (!state.help) { return; }
    var el = t.closest('[data-help]');
    if (!el) { return; }
    var id = el.getAttribute('data-help');
    if (state.seen.indexOf(id) !== -1 || !HELP[id]) { return; }
    var isField = !!t.closest('input,textarea,select');
    openPopover(el, id, isField);
  }, true);

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!(t instanceof Element)) { return; }
    var stage = t.closest('.stage');
    if (stage) { if (!sim.running) { renderStageDetail(Number(stage.getAttribute('data-stage'))); } return; }
    var wf = t.closest('.wf-card');
    if (wf) { renderWorkflow(wf.getAttribute('data-wf')); return; }
    var pl = t.closest('.pilot-card');
    if (pl) { var id = pl.getAttribute('data-pilot'); state.pilot = id; store.set(KEYS.pilot, id); renderPilot(id); return; }
    var rm = t.closest('[data-remove]');
    if (rm) {
      state.queue.splice(Number(rm.getAttribute('data-remove')), 1);
      writeJSON(KEYS.queue, state.queue);
      $('#queue-wrap').innerHTML = queueHTML();
      renderQueueChip();
      return;
    }
    if (t.closest('#btn-copy-memo')) { copyText(WORKFLOWS.memo.template, 'Copied: placeholder memo template'); return; }
    if (t.closest('#btn-copy-outreach')) { copyText(WORKFLOWS.soldier.message, 'Copied: STP outreach message'); return; }
  });

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t instanceof HTMLInputElement && t.hasAttribute('data-check')) {
      var id = t.getAttribute('data-check');
      state.checks[id] = $all('input[data-check="' + id + '"]').map(function (b) { return b.checked; });
      writeJSON(KEYS.checks, state.checks);
      updateProgress(id);
    }
  });

  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!(f instanceof HTMLFormElement) || f.id !== 'drop-form') { return; }
    e.preventDefault();
    var name = $('#f-name').value.trim();
    if (!name) {
      toast('Add a program name first (made-up is fine).');
      $('#f-name').focus();
      return;
    }
    state.queue.push({ name: name, route: $('#f-route').value, note: $('#f-note').value.trim() });
    writeJSON(KEYS.queue, state.queue);
    $('#f-name').value = '';
    $('#f-note').value = '';
    $('#queue-wrap').innerHTML = queueHTML();
    renderQueueChip();
    toast('Dropped into Box 1 (local demo). Katelyn would plug it into the same pipeline.');
  });

  document.addEventListener('keydown', function (e) {
    if (tour.active) {
      if (e.key === 'ArrowRight') { e.preventDefault(); tourNext(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); tourBack(); }
      else if (e.key === 'Escape') { e.preventDefault(); endTour(false); }
      else if (e.key === 'Tab') {
        var f = $all('#tour-card button:not([disabled])');
        if (!f.length) { return; }
        var idx = f.indexOf(document.activeElement);
        e.preventDefault();
        var nx = e.shiftKey ? (idx <= 0 ? f.length - 1 : idx - 1) : (idx === f.length - 1 ? 0 : idx + 1);
        f[nx].focus();
      }
      return;
    }
    if (e.key === 'Escape' && !pop.hidden) { closePopover(true); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof Element && e.target.matches('.opsec-card')) {
      e.preventDefault();
      e.target.click();
    }
  });

  $('#btn-tour').addEventListener('click', startTour);
  $('#tour-next-btn').addEventListener('click', tourNext);
  $('#tour-back').addEventListener('click', tourBack);
  $('#tour-skip').addEventListener('click', function () { endTour(false); });
  $('#btn-sim').addEventListener('click', simulate);
  $('#btn-reset').addEventListener('click', resetDemo);
  $('#btn-help').addEventListener('click', function () {
    state.help = !state.help;
    store.set(KEYS.help, state.help ? 'on' : 'off');
    if (!state.help) { closePopover(false); }
    renderHelpToggle();
    toast(state.help ? 'First-click help is ON.' : 'First-click help is OFF.');
  });
  $('#help-ok').addEventListener('click', function () { closePopover(true); });
  popBackdrop.addEventListener('click', function () { closePopover(true); });

  var rafPending = false;
  function onViewport() {
    if (rafPending) { return; }
    rafPending = true;
    requestAnimationFrame(function () {
      rafPending = false;
      positionPopover();
      positionTour();
    });
  }
  window.addEventListener('resize', onViewport);
  window.addEventListener('scroll', onViewport, { passive: true });

  /* ---------- init ---------- */
  buildDots();
  renderHelpToggle();
  renderQueueChip();
  renderStageDetail(1);
  if (state.pilot && PILOTS[state.pilot]) { renderPilot(state.pilot); }
  if (store.get(KEYS.tour) !== '1') {
    setTimeout(startTour, 600);
  }
})();
