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
      goes: 'Katelyn builds the LI / LE packet, Ops memo, or Soldier packet here.',
      files: ['LI_LE_Packet_[SOLDIER_NAME]_DRAFT', 'MEMO_[REQUESTING_UNIT]_[VEHICLE_TYPE]_DRAFT', 'STP_Request_Tracker'],
      next: 'When the draft is complete, Katelyn moves it to Box 3 for the check.'
    },
    3: {
      title: 'Box 3: 03_Ready_For_DelRio_Check', badge: 'Del Rio Action #2', owner: 'Del Rio',
      goes: 'Finished drafts waiting for a 60-second sanity check before GEARS or Teams.',
      files: ['LI_LE_Packet_[SOLDIER_NAME]_READY', 'MEMO_[REQUESTING_UNIT]_[VEHICLE_TYPE]_READY'],
      next: 'Del Rio checks names, dates, and counts. Good: Katelyn submits. Needs a fix: note it and it goes back to Box 2.'
    },
    4: {
      title: 'Box 4: 04_Submitted_Archive', badge: 'Logged & Done', owner: 'Katelyn',
      goes: 'Everything that has been submitted, logged, and filed.',
      files: ['LI_LE_Packet_[SOLDIER_NAME]_SUBMITTED_[DATES]', 'MEMO_[REQUESTING_UNIT]_SENT_[DATES]'],
      next: 'Nothing. Del Rio can look here any time to see what is done.'
    }
  };
  var BADGE_CLASS = { 1: 'badge-amber', 2: 'badge-blue', 3: 'badge-amber', 4: 'badge-green' };

  var SIM_CAPTIONS = [
    'Box 1: Del Rio drops LI_LE_Packet_Demo (raw request) and walks away.',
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
    'wf-li': { title: 'LI / LE and Drivers Training', what: 'Opens the real AR 600-55 Appendix L packet checklist, the LI / LE prerequisites, and previews of DA Form 348 and DA Form 7931 with official download links.', tryIt: 'Tick off the 8 Appendix L items and watch the progress bar.' },
    'wf-memo': { title: 'Ops Section Tasking Memos', what: 'Opens an AR 25-50 (Change 007) format memo with placeholders only and a button to copy the template.', tryIt: 'Copy the template, then paste it into a document inside Army 365 and fill it in there.' },
    'wf-soldier': { title: 'Soldier Packets and STP Outreach', what: 'Opens a standard checklist and a ready-to-send message asking for an IPPS-A STP, with the 4 STP pull steps built in.', tryIt: 'Copy the outreach message and swap the placeholders when sending inside Army 365.' },
    'wf-new': { title: 'New Program Drop', what: 'Opens a mini form for dropping a brand-new duty into Box 1 without building a new process.', tryIt: 'Type a made-up program name, pick a routing system, and drop it.' },
    'drop-form': { title: 'New Program Drop form', what: 'Adds your entry to a demo queue on this page. It is a local browser demo, so nothing is sent.', tryIt: 'Enter a fake program like "Sample Training Program" and press Drop into Box 1.' },
    'copy-memo': { title: 'Copy placeholder template', what: 'Copies the AR 25-50 format memo template with placeholders to your clipboard.', tryIt: 'Paste it into a blank document inside Army 365 and fill in the real details there.' },
    'copy-outreach': { title: 'Copy outreach message', what: 'Copies a short message asking a Soldier to send their STP from IPPS-A through Army 365.', tryIt: 'Paste into Teams and replace [SOLDIER_NAME] and [DATES].' },
    'opsec': { title: 'The OPSEC / CUI boundary', what: 'Splits what stays inside Army 365 / AVD from what personal or offline tools may hold.', tryIt: 'Before using any tool, ask: is this real data? If yes, it stays inside Army 365.' },
    'pilot-li': { title: 'Pilot: 1 LI / LE Packet', what: 'Builds a one-page plan for starting with a single LI / LE packet.', tryIt: 'Pick this if there is one NCO (corporal and above) ready to be appointed.' },
    'pilot-memo': { title: 'Pilot: 1 Ops Section Memo', what: 'Builds a one-page plan for starting with a single tasking memo.', tryIt: 'Pick this if a support request is already waiting.' },
    'pilot-drivers': { title: 'Pilot: 1 Drivers Training Packet', what: 'Builds a one-page plan for starting with a single drivers training packet.', tryIt: 'Pick this if a packet is the thing Del Rio would most like off her plate.' }
  };


  /* ---------- official forms (public Army Publishing Directorate links) ---------- */
  var APD = {
    da348: 'https://armypubs.army.mil/pub/eforms/DR_a/ARN44521-DA_FORM_348-101-EFILE-2.pdf',
    da7931: 'https://armypubs.army.mil/pub/eforms/DR_a/ARN42792-DA_FORM_7931-000-EFILE-1.pdf',
    da7932: 'https://armypubs.army.mil/pub/eforms/DR_a/ARN43542-DA_FORM_7932-100-EFILE-1.pdf',
    da2404: 'https://armypubs.army.mil/pub/eforms/DR_a/ARN48109-DA_FORM_2404-100-EFILE-1.pdf',
    da4856: 'https://armypubs.army.mil/pub/eforms/DR_a/ARN47456-DA_FORM_4856-200-EFILE-5.pdf',
    ar600: 'https://armypubs.army.mil/epubs/DR_pubs/DR_a/ARN41373-AR_600-55-000-WEB-1.pdf',
    ar25: 'https://armypubs.army.mil/epubs/dr_pubs/dr_a/arn42124-ar_25-50-007-web-13.pdf',
    tc: 'https://armypubs.army.mil/epubs/DR_pubs/DR_a/pdf/web/tc21_305_20.pdf'
  };
  function formLink(url, label, xfa) {
    return '<a class="form-link" href="' + url + '" target="_blank" rel="noopener noreferrer">' +
      '<span class="form-link-name">' + esc(label) + ' <span aria-hidden="true">&#8599;</span></span>' +
      '<span class="form-badges">' + (xfa ? '<span class="xfa-badge">XFA PDF: Open in Adobe Acrobat Reader</span>' : '<span class="flat-badge">PDF: opens in any browser</span>') + '</span></a>';
  }

  var WORKFLOWS = {
    li: {
      title: 'LI / LE & Drivers Training Packets',
      checklist: [
        'Completed commander\'s interview from current organization (L-1a)',
        'Photocopy of civilian driver\'s license (L-1b)',
        'Copy of DA Form 348, Equipment Operator\'s Qualification Record (L-1c)',
        'Original copies of examination score sheets offered at current organization (L-1d)',
        'DA Form 7931 wheeled road-test score sheets: qualifications, annual check rides, refresher training (L-1e). Pass = 80% (68 of 84 tasks); PMCS must be GO first',
        'MFR recording satisfactory training validation on mechanical and ground support equipment, if applicable (L-1f)',
        'NVD training certificate or memorandum for record (L-1g)',
        'Any other documents the local command requires (L-1h)'
      ],
      prereq: [
        'NCO, corporal (E-4) and above. An MOS-trained E-4 specialist who is the subject matter expert may be an exception for license instructor (para 4-1d(3))',
        'Completed License Instructor and Examiner Course 920-F92 (DL) (para 4-1d(2), 4-1e(5))',
        'Licensed to operate the vehicle or equipment (para 4-1d(4), 4-1e(4))',
        'Appendix E selection criteria: a written test score of 80 or above "should be a minimum requirement" (para E-4)',
        'Appointed in writing by the company commander (para 4-1d(1), 4-1e(1)). Local routing of that appointment packet is where the unit GEARS steps come in'
      ],
      tree: 'Drivers_Training_Packet_[SOLDIER_NAME]/   (AR 600-55, Appendix L)\n  01_Commanders_Interview\n  02_Civilian_License_Copy\n  03_DA_Form_348\n  04_Written_Exam_Score_Sheets\n  05_DA_Form_7931_Road_Test_Score_Sheets\n  06_MFR_Mechanical_GSE_Validation (if applicable)\n  07_NVD_Certificate_or_MFR\n  08_Local_Command_Documents\nLI_LE_Appointment_[SOLDIER_NAME]/\n  01_Course_920-F92_Certificate\n  02_License_Copy\n  03_Commander_Appointment_Orders (unit template, CAC-gated)'
    },
    memo: {
      title: 'Ops Section Tasking Memos',
      template: [
        '[UNIT_LETTERHEAD]',
        '',
        '                                                                       S: [SUSPENSE_DATE]',
        '',
        '[OFFICE_SYMBOL] ([ARIMS_RECORD_NUMBER])                                            [DATE]',
        '',
        '',
        'MEMORANDUM FOR [REQUESTING_UNIT]',
        '',
        'SUBJECT: Request for Support, [TASK_NAME]',
        '',
        '',
        '1. References. [REFERENCES]',
        '',
        '2. Purpose. Request [QUANTITY] x [VEHICLE_TYPE] and [QUANTITY] x [OPERATOR_ROLE] in support of [TASK_NAME].',
        '',
        '3. Date and time. [DATES], [START_TIME] to [END_TIME] (military time, no "hours").',
        '',
        '4. Location. [LOCATION]',
        '',
        '5. The point of contact for this request is [POC_NAME] at [PHONE_OR_EMAIL].',
        '',
        '',
        '[AUTHORITY_LINE, IF SIGNING FOR THE COMMANDER]',
        '',
        '',
        '',
        '',
        '                                        [SIGNATURE_NAME, ALL CAPS]',
        '                                        [GRADE], [BRANCH]',
        '                                        [TITLE]',
        '',
        'Encl',
        '[ENCLOSURE_TITLE]',
        '',
        'DISTRIBUTION:',
        '[DISTRIBUTION_LIST]'
      ].join('\n')
    },
    soldier: {
      title: 'Soldier Packets & IPPS-A STP Outreach',
      checklist: [
        'List who is needed for the packet ([SOLDIER_NAME])',
        'Send the STP request through Army 365 (Teams or OneDrive)',
        'Set a due date ([DATES])',
        'Confirm the STP arrived in the private shared folder',
        'Check the bio (unit or NCOES format) and packet items against the checklist',
        'Move it to Box 3 for the 60-second check',
        'Log it in Box 4 when done'
      ],
      message: 'Hi [SOLDIER_NAME], I am pulling packet items for [PROGRAM_NAME]. Please pull your Soldier Talent Profile (STP) from IPPS-A and send it through Army 365 (Teams or OneDrive), not personal email or text. I need it by [DATES].\n\nHow to pull your STP:\n1. Log in at https://hr.ippsa.army.mil/ (CAC / EAMS-A).\n2. Click the "My Soldier Talent Profile" tile.\n3. Use Front / Back (upper left) to check both pages.\n4. Click Print (upper right), then Save as PDF.\n\nReply here if anything is unclear. Thank you.'
    }
  };

  var PILOTS = {
    li: {
      title: '1 LI / LE Packet', why: 'It is the work that frees Del Rio from being the only instructor and inspector.',
      steps: [
        ['amber', 'Del Rio', 'Drops the request for one LI / LE packet in Box 1.'],
        ['blue', 'Katelyn', 'Builds the packet in Box 2 using the checklist.'],
        ['amber', 'Del Rio', 'Does the 60-second check in Box 3.'],
        ['green', 'Katelyn', 'Routes the appointment packet and logs it in Box 4.']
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
      what: 'LI / LE packets, Ops memos, and Soldier packets all run through the same 4 boxes. Anything new from Del Rio goes in Box 1 with New Program Drop, so no new process is needed.',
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
      h = '<h3>' + esc(w.title) + ' <span class="cite">AR 600-55, 25 Apr 2025</span></h3>' +
        '<div class="wf-two"><div><p class="sec-h">Operator\'s Training Packet checklist: AR 600-55, Appendix L</p>' + checklistHTML('li') +
        '<p class="note">Wording follows Appendix L-1. Your unit\'s GEARS routing steps and any local documents still apply on top of this list.</p>' +
        '<p class="sec-h" style="margin-top:18px">LI / LE candidate prerequisites: AR 600-55, para 4-1d and 4-1e</p><ul class="plain-list">' +
        w.prereq.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' +
        '<div><p class="sec-h">Packet folder layout (mirrors Appendix L)</p><pre class="tree">' + esc(w.tree) + '</pre>' +
        '<div class="inactive-note"><b>Heads up:</b> DA Form 6125 and DA Form 348-1 are inactive. Road tests now use DA Form 7931 (wheeled) or DA Form 7932 (tracked), and a full DA 348 gets a second DA 348 attached (AR 600-55 para 4-2b(8)).</div></div></div>' +
        '<p class="sec-h" style="margin-top:22px">Form field preview (blank fields, no real data)</p>' +
        '<div class="formprev-grid">' +
        '<div class="formprev"><div class="formprev-head"><b>DA Form 348</b><span>Equipment Operator\'s Qualification Record (Except Aircraft), MAR 2025</span></div>' +
        '<div class="fp-row"><span>Name (Last, First, Initial)</span><span>Permit: number, date issued, type, limitations, signature</span></div>' +
        '<div class="fp-row"><span>Medical standards verified</span><span>Sex, date of birth, hair, eyes, height, weight, position title</span></div>' +
        '<div class="fp-sec">Section I: Official Qualifications</div><div class="fp-row"><span>Type of equipment, size, special qualification</span><span>Date qualified, qualified at, name of examiner</span></div>' +
        '<div class="fp-sec">Section II: Background and Experience</div><div class="fp-row"><span>Type of driving, additional licenses, number of other licenses</span><span>Satisfactory experience verified by</span></div>' +
        '<div class="fp-sec">Section III: Performance Record (page 2)</div><div class="fp-row"><span>Date, credits, debits, type or nature, action taken</span><span>Verified by, signature, date</span></div></div>' +
        '<div class="formprev"><div class="formprev-head"><b>DA Form 7931</b><span>Army Wheeled Vehicle (AWV) Operator Evaluation Score Sheet, JAN 2025, 4 pages</span></div>' +
        '<div class="fp-row"><span>Rank / name of operator and unit</span><span>Rank / name of evaluator and unit</span></div>' +
        '<div class="fp-row"><span>Vehicle type and model, trailer type</span><span>Type: initial, validation, sustainment. Date (YYYYMMDD)</span></div>' +
        '<div class="fp-sec">PMCS Evaluation (GO / NO-GO)</div><div class="fp-row"><span>Prepare for inspection, before-operation inspection per -10 TM</span><span>Dispatch per Appendix F, AR 600-55</span></div>' +
        '<div class="fp-sec">Vehicle Control Lanes (GO / NO-GO)</div><div class="fp-row"><span>Serpentine, stop within limits, right / left turns</span><span>Diminishing clearance, straight line backing (trailer)</span></div>' +
        '<div class="fp-sec">Usual and Unusual Conditions (GO / NO-GO / N/A)</div><div class="fp-row"><span>Traffic, lanes, stops, turns, grades, crossings, behavior</span><span>Hills, ditches, rocks, obstacles, sand / mud / snow, water fording</span></div>' +
        '<div class="fp-sec">Outcome</div><div class="fp-row"><span>License examiner / first line supervisor evaluation outcome report</span><span>Pass: 80%, 68 of 84 tasks</span></div></div>' +
        '</div>' +
        '<p class="sec-h" style="margin-top:22px">Official blank forms and regulations (Army Publishing Directorate)</p>' +
        '<div class="form-links">' +
        formLink(APD.da348, 'DA Form 348 (MAR 2025)', true) +
        formLink(APD.da7931, 'DA Form 7931 (JAN 2025)', true) +
        formLink(APD.da7932, 'DA Form 7932, tracked (APR 2025)', true) +
        formLink(APD.da2404, 'DA Form 2404, PMCS worksheet (AUG 2026)', true) +
        formLink(APD.ar600, 'AR 600-55 (25 Apr 2025)', false) +
        formLink(APD.tc, 'TC 21-305-20, Wheeled Vehicle Operator', false) +
        '</div>';
    } else if (id === 'memo') {
      h = '<h3>' + esc(WORKFLOWS.memo.title) + ' <span class="cite">AR 25-50, Change 007</span></h3><p class="sec-h">AR 25-50 memorandum format with placeholders</p>' +
        '<pre class="tpl">' + phHTML(WORKFLOWS.memo.template) + '</pre>' +
        '<div class="copy-row"><button type="button" class="btn btn-dark" id="btn-copy-memo" data-help="copy-memo">Copy Placeholder Template</button>' +
        '<span class="note" style="margin:0">Fill in real details only inside Army 365 / AVD. Use the unit letterhead from Army 365.</span></div>' +
        '<div class="rules"><p class="sec-h">AR 25-50 format quick rules</p><div class="rules-grid">' +
        '<span><b>Margins:</b> 1 inch, right margin not justified</span>' +
        '<span><b>Office symbol:</b> 2nd line below the seal, ARIMS record number one space after it in parentheses, e.g. ISES-RM (25-50a)</span>' +
        '<span><b>Date:</b> same line as office symbol, flush right (13 March 2026)</span>' +
        '<span><b>Suspense:</b> S: bold, flush right, 2 lines above the date, only if a reply is due</span>' +
        '<span><b>MEMORANDUM FOR:</b> 3rd line below office symbol</span>' +
        '<span><b>SUBJECT:</b> 2nd line below address, uppercase, 10 words or less if possible</span>' +
        '<span><b>Body:</b> 3rd line below subject. References in para 1, point of contact in last para</span>' +
        '<span><b>Time:</b> military time, 4 digits, never the word "hours"</span>' +
        '<span><b>Signature block:</b> centered, 5th line below authority line (or text)</span>' +
        '<span><b>Encl:</b> flush left, same line as signature block. DISTRIBUTION: for more than 5 addressees</span>' +
        '</div><div class="form-links" style="margin-top:12px">' + formLink(APD.ar25, 'AR 25-50, Preparing and Managing Correspondence (Change 007)', false) + '</div></div>';
    } else if (id === 'soldier') {
      h = '<h3>' + esc(WORKFLOWS.soldier.title) + '</h3><div class="wf-two"><div><p class="sec-h">Standard checklist</p>' + checklistHTML('soldier') +
        '<p class="sec-h" style="margin-top:16px">Soldier pulls the STP: IPPS-A steps</p><ol class="steps-list">' +
        '<li>Log in at <b>https://hr.ippsa.army.mil/</b> (CAC / EAMS-A)</li>' +
        '<li>Click the <b>My Soldier Talent Profile</b> tile</li>' +
        '<li>Use <b>Front / Back</b> (upper left) to check both pages</li>' +
        '<li>Click <b>Print</b> (upper right), then <b>Save as PDF</b></li></ol>' +
        '<p class="note">Soldier bios follow the unit or NCOES format. There is no official DA biography form.</p>' +
        '<div class="form-links">' + formLink(APD.da4856, 'DA Form 4856, Developmental Counseling (MAR 2023)', true) + '</div></div>' +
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
