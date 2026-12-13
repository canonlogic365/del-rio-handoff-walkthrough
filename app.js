/* Army 365 Teams all-in-one workspace mockup. Static, no build step, dummy data only. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var delay = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ---------- static config ---------- */
  var BOXES = [
    { n: 1, name: '01_Drop_From_DelRio', col: '01 Drop', owner: 'DR', blurb: 'Del Rio Action #1: Drop here', desc: 'Del Rio drops partially completed unit forms here' },
    { n: 2, name: '02_Katelyn_Working', col: '02 Working', owner: 'KW', blurb: 'Katelyn builds and cleans here', desc: 'Katelyn works the packet remotely' },
    { n: 3, name: '03_Ready_For_DelRio_Check', col: '03 Ready for Check', owner: 'DR', blurb: 'Del Rio Action #2: Review and pull here', desc: 'Finished packets wait here for Del Rio' },
    { n: 4, name: '04_Submitted_Archive', col: '04 Completed / Archived', owner: '', blurb: 'Done and archived', desc: 'Submitted and archived' }
  ];
  var TYPES = {
    li: { label: 'LI / LE License Packet', short: 'LI/LE Packet', file: '88M_LI_Packet_Sample_v1.pdf', note: 'Needs Section 2 verified and memo formatted before GEARS' },
    opsec: { label: 'Ops Sec Memo', short: 'Ops Sec Memo', file: 'OpsSec_Memo_Sample_v1.docx', note: 'Format to AR 25-50 and check the dates line' },
    stp: { label: 'IPPS-A STP Pull', short: 'STP Pull', file: 'IPPS-A_STP_Pull_Sample_v1.xlsx', note: 'Pull the STP list and flag anything expired' },
    gears: { label: 'GEARS Routing Packet', short: 'GEARS Routing Packet', file: 'GEARS_Routing_Packet_Sample_v1.pdf', note: 'Build the routing packet and check signatures' },
    other: { label: 'Other Unit Form', short: 'Unit Form', file: 'Unit_Form_Sample_v1.pdf', note: 'Finish the blank sections I could not fill in' }
  };
  var PEOPLE = {
    DR: { name: 'SGT Del Rio', ini: 'DR', cls: 'av-dr', hint: 'Your 2 actions: drop in Box 1 and check Box 3' },
    KW: { name: 'SGT Wilcoxson', ini: 'KW', cls: 'av-kw', hint: 'Your work: Box 1 to Box 2 to Box 3, then ping' }
  };
  var SUBJECTS = ['PFC Demo, A.', 'SPC Sample, K.', 'SGT Test, L.', 'PFC Demo, B.', 'SPC Sample, R.'];
  var ICONS = {
    activity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0-6 6v3.5L4.5 16h15L18 12.5V9a6 6 0 0 0-6-6z"/><path d="M10 19a2 2 0 0 0 4 0"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    teams: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="9" cy="8" r="3"/><path d="M3 19c0-3 2.7-5 6-5s6 2 6 5"/><circle cx="17" cy="9" r="2.3"/><path d="M16.5 14.2c2.7.2 4.5 1.9 4.5 4.3"/></svg>',
    planner: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9z"/><path d="M8.5 14l2.5 2.5 4.5-5"/></svg>',
    onedrive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M7 18a4 4 0 0 1-.6-7.96A5.5 5.5 0 0 1 17 9.5a4 4 0 0 1 0 8.5H7z"/></svg>'
  };

  /* ---------- state ---------- */
  var state, uid, ui;
  var LS_GUIDE = 'teamsMockup.guide.v1';
  var LS_WALK = 'teamsMockup.walkSeen.v1';

  function clock() {
    var d = new Date(), h = d.getHours(), m = d.getMinutes();
    var ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12; if (h === 0) h = 12;
    return h + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
  }

  function mkPacket(o) {
    uid += 1;
    var t = TYPES[o.type];
    return {
      id: 'p' + uid, type: o.type, subject: o.subject, title: t.short + ' - ' + o.subject,
      file: o.file, note: o.note, priority: o.priority || 'Routine', box: o.box || 1,
      modified: o.modified || clock(), by: o.by || 'DR', seq: uid
    };
  }

  function seed() {
    uid = 0;
    var p1 = mkPacket({ type: 'li', subject: 'SPC Sample, J.', file: '88M_LI_Packet_SPC_Sample_v2.pdf', note: 'Final copy', box: 4, modified: '7:12 AM', by: 'DR' });
    var p2 = mkPacket({ type: 'stp', subject: 'SGT Test, M.', file: 'IPPS-A_STP_Pull_SGT_Test_v1.xlsx', note: 'Pulled and sent', box: 4, modified: '7:26 AM', by: 'DR' });
    var p3 = mkPacket({ type: 'opsec', subject: 'Motor Pool Dispatch', file: 'OpsSec_Memo_Motor_Pool_Dispatch_v1.docx', note: 'Format to AR 25-50 and check the dates line', box: 3, modified: '8:15 AM', by: 'KW' });
    var p4 = mkPacket({ type: 'gears', subject: 'PFC Demo, A.', file: 'GEARS_Routing_Packet_PFC_Demo_v1.pdf', note: 'Build the routing packet and check signatures', box: 2, modified: '8:55 AM', by: 'KW' });
    var p5 = mkPacket({ type: 'li', subject: 'SPC Sample, R.', file: '88M_LI_Packet_SPC_Sample_R_v1.pdf', note: 'Needs Section 2 verified and memo formatted before GEARS', priority: 'Urgent', box: 1, modified: '8:40 AM', by: 'DR' });
    state = {
      packets: [p1, p2, p3, p4, p5],
      completedSeq: { p1: 1, p2: 2 }, doneCount: 2,
      posts: [
        { id: 'm1', by: 'DR', time: '7:48 AM', text: 'Morning Katelyn. Dropped the Ops Sec memo for the motor pool dispatch into Box 1.', packetId: p3.id },
        { id: 'm2', by: 'KW', time: '8:15 AM', text: 'Picked it up, formatted it, and it is ready in Box 3. @SGT Del Rio please check when you get a minute.', packetId: p3.id },
        { id: 'm3', by: 'DR', time: '8:40 AM', text: 'Next one is urgent. Needs to go today.', packetId: p5.id },
        { id: 'm4', by: 'KW', time: '8:55 AM', text: 'On it. Also working the GEARS routing packet in Box 2.', packetId: p4.id }
      ],
      events: [
        { kind: 'completed', label: 'COMPLETED:', text: 'LI/LE Packet - SPC Sample, J. (Archived to Box 4)' },
        { kind: 'ready', label: 'READY IN BOX 3:', text: 'Ops Sec Memo - Motor Pool Dispatch' },
        { kind: 'completed', label: 'COMPLETED:', text: 'STP Pull - SGT Test, M. (Archived to Box 4)' }
      ],
      unread: 0, mid: 4
    };
  }

  ui = { tab: 'posts', role: 'DR', folder: null, view: 'board', completedOpen: false, fresh: null, fileTouched: false, lastEvSig: '', lastKpi: '' };

  var byId = function (id) { return state.packets.filter(function (p) { return p.id === id; })[0]; };
  var inBox = function (n) { return state.packets.filter(function (p) { return p.box === n; }).sort(function (a, b) { return b.seq - a.seq; }); };

  function addPost(by, text, packetId) {
    state.mid += 1;
    state.posts.push({ id: 'm' + state.mid, by: by, time: clock(), text: text, packetId: packetId || null });
    if (by !== ui.role) state.unread += 1;
  }
  function addEvent(kind, label, text) {
    state.events.unshift({ kind: kind, label: label, text: text });
    if (state.events.length > 14) state.events.pop();
    var s = $('#strip'); s.classList.remove('flash'); void s.offsetWidth; s.classList.add('flash');
  }

  function createPacket(o) {
    var p = mkPacket({ type: o.type, subject: o.subject, file: o.file, note: o.note, priority: o.priority, box: 1, by: 'DR' });
    state.packets.push(p);
    ui.fresh = p.id;
    addPost('DR', 'Dropped a new packet in 01_Drop_From_DelRio (' + (p.priority === 'Urgent' ? 'urgent, today' : 'routine') + '): ' + p.file, p.id);
    addEvent('new', 'NEW IN BOX 1:', p.title);
    return p;
  }

  function movePacket(id, to, actor) {
    var p = byId(id); if (!p || p.box === to) return;
    var from = p.box;
    p.box = to; p.modified = clock(); ui.fresh = p.id;
    var who = actor || ui.role;
    if (to === 4) {
      who = actor || 'DR';
      state.doneCount += 1; state.completedSeq[p.id] = state.doneCount;
      addPost(who, 'Checked it, submitted in GEARS / the unit channel, and archived it to 04_Submitted_Archive.', p.id);
      addEvent('completed', 'COMPLETED:', p.title + ' (Archived to Box 4)');
    } else if (to === 3) {
      who = actor || 'KW';
      addPost(who, 'Ready in Box 3. @SGT Del Rio please check ' + p.file + ' when you can.', p.id);
      addEvent('ready', 'READY IN BOX 3:', p.title);
    } else if (to === 2) {
      who = actor || 'KW';
      addPost(who, 'Picked this up from Box 1. Working it now in 02_Katelyn_Working.', p.id);
      addEvent('working', 'IN PROGRESS BOX 2:', p.title);
    } else {
      addPost(who, 'Moved ' + p.file + ' back to 01_Drop_From_DelRio from Box ' + from + '.', p.id);
      addEvent('new', 'BACK IN BOX 1:', p.title);
    }
    if (to !== 4 && state.completedSeq[p.id]) delete state.completedSeq[p.id];
    toast('Moved to ' + BOXES[to - 1].name);
    render();
  }

  var completed = function () {
    return state.packets.filter(function (p) { return p.box === 4; }).sort(function (a, b) { return (state.completedSeq[b.id] || 0) - (state.completedSeq[a.id] || 0); });
  };

  /* ---------- toast ---------- */
  var toastTimer;
  function toast(msg, linkLabel, linkFn) {
    var t = $('#toast');
    t.innerHTML = '<span>' + esc(msg) + '</span>';
    if (linkLabel) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = linkLabel;
      b.addEventListener('click', function () { t.hidden = true; linkFn(); });
      t.appendChild(b);
    }
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 4200);
  }

  /* ---------- rendering ---------- */
  function icon(name) { return ICONS[name] || ''; }
  function fileKind(f) {
    var e = (f.split('.').pop() || '').toLowerCase();
    if (e === 'docx' || e === 'doc') return ['fi-doc', 'DOC'];
    if (e === 'xlsx' || e === 'xls') return ['fi-xls', 'XLS'];
    return ['fi-pdf', 'PDF'];
  }
  function avatar(who) { var p = PEOPLE[who]; return '<span class="avatar ' + p.cls + '">' + p.ini + '</span>'; }
  function ownerOfMove(fromBox) { return fromBox === 3 ? 'DR' : 'KW'; }
  function nextLabel(p) {
    if (p.box === 1) return 'Move to Next Box \u2192';
    if (p.box === 2) return 'Move to Next Box \u2192';
    if (p.box === 3) return 'Move to Next Box \u2192';
    return '';
  }

  function renderStatus() {
    var c = [inBox(1).length, inBox(2).length, inBox(3).length, inBox(4).length];
    var kp = [
      ['k1', 'Box 1 Waiting', c[0]], ['k2', 'Box 2 Working', c[1]], ['k3', 'Box 3 Ready for Del Rio', c[2]], ['k4', 'Completed Today', c[3]]
    ];
    var sig = c.join(',');
    var prev = ui.lastKpi ? ui.lastKpi.split(',') : [];
    $('#kpis').innerHTML = kp.map(function (k, i) {
      var bump = prev.length && prev[i] !== String(k[2]) ? ' bump' : '';
      return '<div class="kpi ' + k[0] + bump + '"><b>' + k[2] + '</b><span>' + esc(k[1]) + ' (' + k[2] + ')</span></div>';
    }).join('');
    ui.lastKpi = sig;

    var evSig = JSON.stringify(state.events);
    if (evSig !== ui.lastEvSig) {
      ui.lastEvSig = evSig;
      var items = state.events.map(function (e) {
        return '<span class="t-item"><span class="k k-' + e.kind + '">' + esc(e.label) + '</span>' + esc(e.text) + '</span>';
      }).join('');
      var chars = state.events.reduce(function (n, e) { return n + e.text.length + e.label.length; }, 0);
      var dur = Math.max(24, Math.round(chars * 0.22));
      $('#ticker').innerHTML = '<div class="ticker-track" style="--dur:' + dur + 's"><span class="t-seq">' + items + '</span><span class="t-seq" aria-hidden="true">' + items + '</span></div>';
    }

    var pop = $('#completed-pop');
    $('#btn-completed').textContent = ui.completedOpen ? 'Hide Completed' : 'View All Completed';
    $('#btn-completed').setAttribute('aria-expanded', String(ui.completedOpen));
    pop.hidden = !ui.completedOpen;
    if (ui.completedOpen) {
      var done = completed();
      pop.innerHTML = '<h4>Completed Projects (' + done.length + ')</h4>' + (done.length ? done.map(function (p) {
        return '<div class="cp-row"><span>' + esc(p.title) + '</span><span>Archived ' + esc(p.modified) + '</span></div>';
      }).join('') : '<p class="muted">Nothing archived yet.</p>');
    }

    var b = $('#act-badge');
    b.hidden = state.unread < 1; b.textContent = String(state.unread);
  }

  function renderHeader() {
    $('#role-hint').textContent = 'Viewing as ' + PEOPLE[ui.role].name + '. ' + PEOPLE[ui.role].hint;
    document.body.setAttribute('data-role', ui.role);
    $('#role-dr').setAttribute('aria-pressed', String(ui.role === 'DR'));
    $('#role-kw').setAttribute('aria-pressed', String(ui.role === 'KW'));
    $('#tb-me').textContent = PEOPLE[ui.role].ini;
    ['posts', 'files', 'tracker', 'monday'].forEach(function (t) {
      $('#tab-' + t).setAttribute('aria-selected', String(ui.tab === t));
      $('#panel-' + t).hidden = ui.tab !== t;
    });
  }

  function handoffCard(p) {
    var b = BOXES[p.box - 1];
    var acts = '<button type="button" class="btn btn-sub btn-sm" data-act="open-box" data-box="' + p.box + '">Open in Box ' + p.box + '</button>';
    if (p.box === 1) acts += '<button type="button" class="btn btn-primary btn-sm act-kw" data-act="move" data-id="' + p.id + '" data-to="2">Move to Box 2</button>';
    if (p.box === 2) acts += '<button type="button" class="btn btn-primary btn-sm act-kw" data-act="move" data-id="' + p.id + '" data-to="3">Mark Ready in Box 3</button>';
    if (p.box === 3) acts += '<button type="button" class="btn btn-primary btn-sm act-dr" data-act="move" data-id="' + p.id + '" data-to="4">Submit and Archive to Box 4</button>';
    return '<div class="ho" data-packet="' + p.id + '"><div class="ho-top"><span>HANDOFF PACKET</span><span class="chip b' + p.box + '">Now in ' + esc(b.name) + '</span></div>' +
      '<h5>' + esc(p.title) + '</h5><div class="ho-meta"><span class="chip type">' + esc(TYPES[p.type].label) + '</span>' +
      '<span class="chip' + (p.priority === 'Urgent' ? ' urgent' : '') + '">' + (p.priority === 'Urgent' ? 'Urgent - Today' : 'Routine') + '</span><span class="chip">' + esc(p.file) + '</span></div>' +
      '<div class="ho-note">"' + esc(p.note) + '"</div><div class="ho-actions">' + acts + '</div></div>';
  }

  function renderPosts() {
    var el = $('#panel-posts');
    var keep = $('#comp-text') ? $('#comp-text').value : '';
    var msgs = state.posts.map(function (m) {
      var txt = esc(m.text).replace(/@SGT Del Rio|@SGT Wilcoxson/g, function (s) { return '<span class="mention">' + s + '</span>'; });
      var pk = m.packetId ? byId(m.packetId) : null;
      return '<article class="card msg">' + avatar(m.by) + '<div class="msg-body"><div class="msg-meta"><b>' + PEOPLE[m.by].name + '</b><time>Today ' + esc(m.time) + '</time></div>' +
        '<p class="msg-text">' + txt + '</p>' + (pk ? handoffCard(pk) : '') + '</article>';
    }).join('');
    el.innerHTML = '<div class="posts-wrap">' +
      '<div class="card pinned"><h4>PINNED: Admin Handoff Ground Rules</h4><ol><li>Del Rio has only 2 jobs: DROP new packets in 01_Drop_From_DelRio and CHECK 03_Ready_For_DelRio_Check.</li><li>Katelyn works remotely in 02_Katelyn_Working and posts here the moment something is ready in Box 3.</li><li>Real Soldier data stays inside Army 365 only. Nothing goes to personal accounts or outside sites.</li></ol></div>' +
      '<div class="day"><span>Today</span></div>' + msgs +
      '<div class="composer"><div class="card comp-box"><textarea id="comp-text" placeholder="Type a new message" aria-label="New message"></textarea>' +
      '<div class="comp-foot"><div class="quick"><button type="button" data-act="quick" data-q="Dropped something new in Box 1.">Dropped in Box 1</button><button type="button" data-act="quick" data-q="Ready in Box 3, please check.">Ready in Box 3</button><button type="button" data-act="quick" data-q="Got it, thanks.">Got it</button></div>' +
      '<span class="comp-as">Posting as ' + PEOPLE[ui.role].name + '</span><button type="button" class="btn btn-primary btn-sm" id="comp-send" data-act="send">Send</button></div></div></div></div>';
    $('#comp-text').value = keep;
    if (ui.stickBottom !== false) el.scrollTop = el.scrollHeight;
  }

  function newMenu() {
    return '<div class="menu-wrap"><button type="button" class="btn btn-sub" data-act="new-menu">+ New</button><div class="menu" id="new-menu" hidden>' +
      '<button type="button" data-act="fake-new" data-what="Folder">Folder</button><button type="button" data-act="fake-new" data-what="Word document">Word document</button><button type="button" data-act="fake-new" data-what="Excel workbook">Excel workbook</button></div></div>';
  }

  function renderFiles() {
    var el = $('#panel-files');
    var h = '<div class="files-wrap">';
    if (ui.folder === null) {
      h += '<div class="crumbs"><button type="button" data-act="folder-root">Admin Handoff</button></div>';
      h += '<div class="fbar">' + newMenu() + '<button type="button" class="btn btn-sub" data-act="intake">Upload</button><button type="button" class="btn btn-sub" data-act="fake-new" data-what="Share link">Copy link</button><span class="muted">Files tab (SharePoint / OneDrive backed). The 4 numbered folders are the whole pipeline.</span></div>';
      h += '<table class="tbl"><thead><tr><th>Name</th><th>Modified</th><th>Modified by</th><th>Items</th><th>Whose action</th></tr></thead><tbody>';
      BOXES.forEach(function (b) {
        var items = inBox(b.n); var last = items[0];
        h += '<tr class="rowlink" data-act="folder" data-box="' + b.n + '" tabindex="0" role="link" aria-label="Open ' + b.name + '"><td><div class="fname"><span class="ficon fi-dir">\u25A0</span><div>' + esc(b.name) + '<span class="sub">' + esc(b.blurb) + '</span></div></div></td>' +
          '<td>' + esc(last ? last.modified : 'Today') + '</td><td>' + (last ? PEOPLE[last.by].name : 'SGT Wilcoxson') + '</td><td>' + items.length + '</td><td>' +
          (b.owner === 'DR' ? '<span class="role-chip" data-for="DR">Del Rio</span>' : b.owner === 'KW' ? '<span class="role-chip" data-for="KW">Katelyn</span>' : '<span class="muted">Done</span>') + '</td></tr>';
      });
      h += '</tbody></table>';
    } else {
      var b = BOXES[ui.folder - 1], items = inBox(ui.folder);
      h += '<div class="crumbs"><button type="button" data-act="folder-root">Admin Handoff</button><span class="sep">&gt;</span><span>' + esc(b.name) + '</span></div>';
      h += '<div class="fbar">' + (ui.folder === 1 ? '<button type="button" class="btn btn-primary act-dr" data-act="intake" id="btn-intake-box1">+ Form / Packet Intake</button>' : '') + newMenu() +
        '<span class="muted">' + esc(b.desc) + '</span></div>';
      if (!items.length) h += '<div class="card empty">This folder is empty. ' + (ui.folder === 1 ? 'Use + Form / Packet Intake to drop a packet here.' : 'Move a packet here from another box.') + '</div>';
      else {
        h += '<table class="tbl" id="files-table"><thead><tr><th>Name</th><th>Type</th><th>Priority</th><th>Note</th><th>Modified</th><th style="text-align:right">Move</th></tr></thead><tbody>';
        items.forEach(function (p) {
          var fk = fileKind(p.file);
          var opts = '<option value="">Move to...</option>' + BOXES.filter(function (x) { return x.n !== p.box; }).map(function (x) { return '<option value="' + x.n + '">Box ' + x.n + ': ' + x.name + '</option>'; }).join('');
          var who = ownerOfMove(p.box);
          h += '<tr' + (ui.fresh === p.id ? ' class="fresh"' : '') + '><td><div class="fname"><span class="ficon ' + fk[0] + '">' + fk[1] + '</span><div>' + esc(p.file) + '<span class="sub">' + esc(p.title) + '</span></div></div></td>' +
            '<td>' + esc(TYPES[p.type].label) + '</td><td><span class="chip' + (p.priority === 'Urgent' ? ' urgent' : '') + '">' + (p.priority === 'Urgent' ? 'Urgent - Today' : 'Routine') + '</span></td>' +
            '<td class="muted">' + esc(p.note) + '</td><td>' + esc(p.modified) + '<span class="sub">' + PEOPLE[p.by].name + '</span></td>' +
            '<td><div class="row-actions">' + (p.box < 4 ? '<button type="button" class="btn btn-primary btn-sm act-' + who.toLowerCase() + '" data-act="move" data-id="' + p.id + '" data-to="' + (p.box + 1) + '">' + nextLabel(p) + '</button>' : '<span class="chip b4">Archived</span>') +
            '<select data-act="move-select" data-id="' + p.id + '" aria-label="Move ' + esc(p.file) + ' to another box">' + opts + '</select></div></td></tr>';
        });
        h += '</tbody></table>';
      }
    }
    el.innerHTML = h + '</div>';
  }

  function trackerCard(p) {
    var b = p.box;
    var who = ownerOfMove(b);
    var next = b < 4 ? '<button type="button" class="btn btn-primary btn-sm act-' + who.toLowerCase() + '" data-act="move" data-id="' + p.id + '" data-to="' + (b + 1) + '">Move to Box ' + (b + 1) + ' \u2192</button>' : '<span class="chip b4">Archived \u2713</span>';
    return '<div class="pcard' + (ui.fresh === p.id ? ' fresh' : '') + '"><h6>' + esc(p.title) + '</h6><div class="meta"><span class="chip type">' + esc(TYPES[p.type].short) + '</span>' +
      (p.priority === 'Urgent' ? '<span class="chip urgent">Urgent - Today</span>' : '') + '</div><p class="pn">' + esc(p.note) + '</p><div class="pf">' + next + '<time>' + esc(p.modified) + '</time></div></div>';
  }

  function renderTracker() {
    var el = $('#panel-tracker');
    var h = '<div class="trk"><div class="trk-main"><div class="fbar"><div class="seg" role="group" aria-label="View"><button type="button" data-act="view" data-v="board" aria-pressed="' + (ui.view === 'board') + '">Board</button><button type="button" data-act="view" data-v="table" aria-pressed="' + (ui.view === 'table') + '">Table</button></div>' +
      '<button type="button" class="btn btn-sub" data-act="intake">+ New item</button><span class="muted">Microsoft Lists or Planner tab named Packet Tracker</span></div>';
    if (ui.view === 'board') {
      h += '<div class="board" id="tracker-board">';
      BOXES.forEach(function (b) {
        var items = inBox(b.n);
        h += '<div class="col"><div class="col-h">' + esc(b.col) + '<span>' + items.length + '</span></div>' + (items.map(trackerCard).join('') || '<p class="muted" style="font-size:12px;padding:4px">Empty</p>') + '</div>';
      });
      h += '</div>';
    } else {
      h += '<table class="tbl" id="tracker-board"><thead><tr><th>Packet</th><th>Type</th><th>Status</th><th>Priority</th><th>Modified</th><th style="text-align:right">Advance</th></tr></thead><tbody>';
      state.packets.slice().sort(function (a, b) { return a.box - b.box || b.seq - a.seq; }).forEach(function (p) {
        var who = ownerOfMove(p.box);
        h += '<tr' + (ui.fresh === p.id ? ' class="fresh"' : '') + '><td><b>' + esc(p.title) + '</b></td><td>' + esc(TYPES[p.type].label) + '</td><td><span class="chip b' + p.box + '">' + esc(BOXES[p.box - 1].col) + '</span></td><td>' +
          (p.priority === 'Urgent' ? '<span class="chip urgent">Urgent - Today</span>' : 'Routine') + '</td><td>' + esc(p.modified) + '</td><td><div class="row-actions">' +
          (p.box < 4 ? '<button type="button" class="btn btn-primary btn-sm act-' + who.toLowerCase() + '" data-act="move" data-id="' + p.id + '" data-to="' + (p.box + 1) + '">Move to Box ' + (p.box + 1) + ' \u2192</button>' : '<span class="chip b4">Archived \u2713</span>') + '</div></td></tr>';
      });
      h += '</tbody></table>';
    }
    var done = completed();
    h += '</div><aside class="card trk-side"><h3>Completed Projects</h3><div class="big">' + done.length + '</div><span class="muted">archived today</span><ul>' +
      done.slice(0, 6).map(function (p) { return '<li>' + esc(p.title) + '<small>Archived ' + esc(p.modified) + '</small></li>'; }).join('') + '</ul></aside></div>';
    el.innerHTML = h;
  }

  var GUIDE = [
    { t: 'Create the Private Channel', time: '1 min', body: '<ol><li>In Teams, open the team (or ask your S6 / unit admin which team to use), click <span class="kbd">\u00B7\u00B7\u00B7</span> next to the team name, then <span class="kbd">Add channel</span>.</li><li>Name it <b>Admin Handoff (Katelyn &amp; Del Rio)</b>, set Privacy to <b>Private</b>, add just the two of you.</li><li><b>If unit IT blocks new channels:</b> click <span class="kbd">New chat</span>, add both people, name the group chat <b>Admin Handoff</b>, and pin it. Everything below works the same in a group chat.</li></ol>', go: ['posts', 'See the channel in the mockup'] },
    { t: 'Build the 4 folders in the Files tab', time: '1 min', body: '<ol><li>Open the channel\'s <span class="kbd">Files</span> tab.</li><li>Click <span class="kbd">+ New</span>, then <span class="kbd">Folder</span>.</li><li>Create these 4 folders, spelled exactly:<ul><li><b>01_Drop_From_DelRio</b></li><li><b>02_Katelyn_Working</b></li><li><b>03_Ready_For_DelRio_Check</b></li><li><b>04_Submitted_Archive</b></li></ul></li></ol>', go: ['files', 'See the 4 folders in the mockup'] },
    { t: 'Add the Packet Tracker tab', time: '1 min', body: '<ol><li>In the tab bar click <span class="kbd">+</span>, choose <b>Microsoft Lists</b> (or <b>Planner</b>).</li><li>Create a new list named <b>Packet Tracker</b>. Add a Status choice column (Planner: use buckets) with 4 values: <b>01 Drop</b>, <b>02 Working</b>, <b>03 Ready for Check</b>, <b>04 Completed / Archived</b>.</li><li>Turn on the Board view so each status is a column.</li></ol>', go: ['tracker', 'See the tracker in the mockup'] },
    { t: 'Pin the 3-line Ground Rules post', time: '1 min', body: '<ol><li>Go to <span class="kbd">Posts</span>, start a new post, paste the text below, and send.</li><li>Click <span class="kbd">\u00B7\u00B7\u00B7</span> on the post, then <span class="kbd">Pin</span>.</li></ol><div class="rules-box" id="rules-text"></div><button type="button" class="btn btn-primary" id="guide-copy" data-act="copy-rules">Copy Ground Rules Post</button> <span class="muted" id="copy-msg" role="status"></span>' },
    { t: 'Run one 60-second test packet', time: '1 min', body: '<ol><li>Del Rio drops one <b>non-sensitive test file</b> into <b>01_Drop_From_DelRio</b> and posts a quick note.</li><li>Katelyn moves it to <b>02_Katelyn_Working</b>, then to <b>03_Ready_For_DelRio_Check</b>, and pings Del Rio with an @mention.</li><li>Del Rio checks Box 3, submits it, moves it to <b>04_Submitted_Archive</b>, and Katelyn flips the tracker status to Completed.</li></ol><p class="muted">Want to rehearse first? The Start Guided Walkthrough button plays this exact flow in the mockup.</p>', go: ['files', 'Rehearse in the mockup Files tab'] }
  ];
  var RULES = 'ADMIN HANDOFF GROUND RULES\n1. Del Rio has only 2 jobs: DROP new packets in 01_Drop_From_DelRio, and CHECK 03_Ready_For_DelRio_Check.\n2. Katelyn works remotely in 02_Katelyn_Working and posts here as soon as something is ready in Box 3.\n3. Real packets and Soldier data stay in Army 365 only. Nothing goes to personal accounts or outside sites.';
  function loadGuide() { try { return JSON.parse(localStorage.getItem(LS_GUIDE)) || {}; } catch (e) { return {}; } }
  function saveGuide(g) { try { localStorage.setItem(LS_GUIDE, JSON.stringify(g)); } catch (e) { /* ignore */ } }

  function renderMonday() {
    var g = loadGuide();
    var n = GUIDE.filter(function (_, i) { return g[i]; }).length;
    var h = '<div class="guide"><div class="card g-head"><h2>Monday Setup Guide: build this in Army 365 Teams in 5 minutes</h2><span class="muted">Click-by-click. Your checks are saved in this browser only.</span><div class="prog"><i style="width:' + (n / GUIDE.length * 100) + '%"></i></div><div class="muted" style="margin-top:4px;font-size:12px"><span id="guide-count">' + n + '</span> of ' + GUIDE.length + ' done</div></div>';
    GUIDE.forEach(function (s, i) {
      h += '<div class="card gstep' + (g[i] ? ' done' : '') + '"><input type="checkbox" data-act="guide-check" data-i="' + i + '" id="gs' + i + '"' + (g[i] ? ' checked' : '') + ' aria-label="Mark step ' + (i + 1) + ' done"><div><h3><label for="gs' + i + '">Step ' + (i + 1) + ': ' + s.t + '</label> <span class="time">(about ' + s.time + ')</span></h3>' + s.body +
        (s.go ? '<button type="button" class="btn btn-sub btn-sm" data-act="tab" data-tab="' + s.go[0] + '">' + s.go[1] + '</button>' : '') + '</div></div>';
    });
    h += '' + paCard() + '<div class="card diff"><h3>What is different in the real Army 365</h3><ul><li>Real Teams moves files by drag and drop, or Move to. The mockup uses a Move to Next Box button so you can rehearse the flow.</li><li>The Packet Tracker status in Lists is changed by hand (or automated later). Here it updates itself.</li><li>Pings are a normal @mention in Posts. The Activity bell lights up for the other person.</li></ul></div></div>';
    $('#panel-monday').innerHTML = h;
    var r = $('#rules-text'); if (r) r.textContent = RULES;
    var pd = $('#pa-drop'); if (pd) pd.textContent = PA_DROP;
    var pe = $('#pa-done'); if (pe) pe.textContent = PA_DONE;
  }

  function render() {
    renderHeader(); renderStatus();
    if (ui.tab === 'posts') renderPosts();
    else if (ui.tab === 'files') renderFiles();
    else if (ui.tab === 'tracker') renderTracker();
    else renderMonday();
    // keep other panels fresh when switched to, handled in setTab
    $$('.wt-spot').forEach(function (e) { e.classList.remove('wt-spot'); });
    applySpot();
  }

  function setTab(t, folder) {
    ui.tab = t;
    if (t === 'files') ui.folder = folder === undefined ? null : folder;
    if (t === 'posts') ui.stickBottom = true;
    render();
  }

  /* ---------- intake ---------- */
  var SUBJ_I = 0;
  function openIntake() {
    ui.fileTouched = false;
    $('#in-type').value = 'li';
    $('#in-filename').value = TYPES.li.file;
    $('#in-subject').value = SUBJECTS[SUBJ_I % SUBJECTS.length];
    $('#in-note').value = TYPES.li.note;
    $('#intake-form').querySelector('input[name=prio][value=Routine]').checked = true;
    $('#in-file').value = '';
    $('#in-err').hidden = true;
    $('#modal').hidden = false;
    setTimeout(function () { $('#in-type').focus(); }, 0);
  }
  function closeIntake() { $('#modal').hidden = true; }
  function submitIntake(e) {
    e.preventDefault();
    var file = $('#in-filename').value.trim(), subj = $('#in-subject').value.trim(), err = $('#in-err');
    if (!file) { err.textContent = 'Add a file name first.'; err.hidden = false; $('#in-filename').focus(); return; }
    if (!subj) subj = 'PFC Demo, A.';
    var prio = $('#intake-form').querySelector('input[name=prio]:checked').value;
    var p = createPacket({ type: $('#in-type').value, subject: subj, file: file, note: $('#in-note').value.trim() || 'No note', priority: prio });
    SUBJ_I += 1;
    closeIntake();
    if (ui.tab === 'files' && ui.folder === null) ui.folder = null;
    render();
    toast('Dropped into Box 1: ' + p.file, 'View in Box 1', function () { setTab('files', 1); });
  }

  /* ---------- flyouts (rail) ---------- */
  function openFlyout(app) {
    $$('.rail-btn').forEach(function (b) { b.classList.toggle('active', b.dataset.app === (app === 'teams' ? 'teams' : app)); });
    var f = $('#flyout');
    if (app === 'teams') { f.hidden = true; return; }
    var h = '';
    if (app === 'activity') {
      state.unread = 0; renderStatus();
      h = '<h3>Activity</h3><p>Where Teams pings you. In the real thing, an @mention from Katelyn or Del Rio lands here.</p><ul>' +
        state.posts.slice(-6).reverse().map(function (m) { return '<li><b>' + PEOPLE[m.by].name + '</b> posted in Admin Handoff<br><span class="muted">' + esc(m.text.slice(0, 80)) + '</span></li>'; }).join('') + '</ul>';
    } else if (app === 'chat') {
      h = '<h3>Chat</h3><p><b>No new Team permission?</b> Create a group chat with the two of you, name it <b>Admin Handoff</b>, and pin it. Group chats support the same Files and Packet Tracker tabs, so nothing else changes.</p>';
    } else if (app === 'planner') {
      h = '<h3>Planner</h3><p>The Packet Tracker tab can be a Planner plan instead of a Microsoft List. Buckets = the 4 boxes.</p><button type="button" class="btn btn-primary btn-sm" data-act="fly-go" data-tab="tracker">Open Packet Tracker tab</button>';
    } else if (app === 'onedrive') {
      h = '<h3>OneDrive</h3><p>The channel Files tab is backed by SharePoint. Its 4 folders also show up here under the team site, so Katelyn can sync them to her computer.</p><button type="button" class="btn btn-primary btn-sm" data-act="fly-go" data-tab="files">Open Files tab</button>';
    }
    f.innerHTML = h; f.hidden = false;
    f.dataset.app = app;
  }
  function closeFlyout() {
    $('#flyout').hidden = true;
    $$('.rail-btn').forEach(function (b) { b.classList.toggle('active', b.dataset.app === 'teams'); });
  }

  /* ---------- walkthrough ---------- */
  var STEPS = [
    { title: 'The All-in-One Hub', body: 'Posts, Files, and Packet Tracker live in one Army 365 Teams window. No jumping between apps. Del Rio stays in this one place while Katelyn works remotely in the same place.', tab: 'posts', role: 'DR', spot: '#tabbar' },
    { title: 'Del Rio Action #1: Intake to Box 1', body: 'Click + Form / Packet Intake, pick the type, add a one-line note, and drop it into 01_Drop_From_DelRio. Watch the status strip, Files, Posts, and Tracker all update at once.', tab: 'files', folder: 1, role: 'DR', spot: '#btn-intake', action: { label: 'Open the intake form', fn: function () { openIntake(); } } },
    { title: 'Katelyn Remote Work: Box 1, Box 2, Box 3', body: 'Katelyn picks the packet up, moves it to 02_Katelyn_Working, finishes it, then pushes it to 03_Ready_For_DelRio_Check with a ping to Del Rio in Posts.', tab: 'tracker', role: 'KW', spot: '#tracker-board', action: { label: 'Play Katelyn\'s moves', fn: playKatelyn } },
    { title: 'Del Rio Action #2: Check Box 3, Archive to Box 4', body: 'Del Rio checks Box 3, submits in GEARS or the unit channel, then moves it to 04_Submitted_Archive. Watch the Completed Projects ticker pick it up.', tab: 'files', folder: 3, role: 'DR', spot: '#files-table, #strip', action: { label: 'Check, submit, archive', fn: playDelRio } },
    { title: 'Build It Monday in 5 Minutes', body: 'The Monday Setup Guide walks Katelyn and Del Rio through making this exact workspace in Army 365. Copy the Ground Rules post with one click and pin it.', tab: 'monday', role: 'KW', spot: '#guide-copy' }
  ];
  var wt = { i: 0, open: false, busy: false };

  async function playKatelyn() {
    if (wt.busy) return; wt.busy = true; lockAction(true);
    try {
      var p = inBox(1)[0];
      if (!p) { var q = inBox(2)[0]; p = q || null; }
      if (!p && !inBox(3).length) { p = createPacket({ type: 'li', subject: 'PFC Demo, A.', file: '88M_LI_Packet_Sample_v1.pdf', note: TYPES.li.note, priority: 'Routine' }); render(); await delay(700); }
      if (p && p.box === 1) { movePacket(p.id, 2, 'KW'); await delay(1300); }
      if (p && p.box === 2) { movePacket(p.id, 3, 'KW'); }
    } finally { wt.busy = false; lockAction(false); }
  }
  async function playDelRio() {
    if (wt.busy) return;
    if (!inBox(3).length) { await playKatelyn(); await delay(900); }
    wt.busy = true; lockAction(true);
    try {
      var p = inBox(3)[0];
      if (p) { setTab('files', 3); await delay(700); movePacket(p.id, 4, 'DR'); await delay(500); ui.completedOpen = true; render(); await delay(2600); ui.completedOpen = false; render(); }
    } finally { wt.busy = false; lockAction(false); }
  }
  function lockAction(on) { var b = $('#dock-action'); if (b) b.disabled = on; }

  function applySpot() {
    $$('.wt-spot').forEach(function (e) { e.classList.remove('wt-spot'); });
    if (!wt.open) return;
    var s = STEPS[wt.i].spot;
    $$(s).forEach(function (e) { e.classList.add('wt-spot'); });
  }
  function showStep(i) {
    wt.i = Math.max(0, Math.min(STEPS.length - 1, i));
    var s = STEPS[wt.i];
    ui.role = s.role;
    ui.tab = s.tab; if (s.tab === 'files') ui.folder = s.folder === undefined ? null : s.folder;
    wt.open = true;
    document.body.classList.add('wt-open');
    $('#dock').hidden = false; $('#dock-pill').hidden = true;
    $('#dock-step').textContent = 'Step ' + (wt.i + 1) + ' of ' + STEPS.length;
    $('#dock-title').textContent = s.title;
    $('#dock-body').textContent = s.body;
    var a = $('#dock-action'); a.hidden = !s.action; if (s.action) a.textContent = s.action.label;
    $('#dock-back').disabled = wt.i === 0;
    var nx = $('#dock-next'); nx.textContent = wt.i === STEPS.length - 1 ? 'Finish' : 'Next';
    $('#dock-dots').innerHTML = STEPS.map(function (_, k) { return '<i class="' + (k === wt.i ? 'on' : k < wt.i ? 'past' : '') + '"></i>'; }).join('');
    render();
  }
  function closeWalk() {
    wt.open = false; document.body.classList.remove('wt-open');
    $('#dock').hidden = true;
    $('#dock-pill').hidden = false; $('#pill-n').textContent = (wt.i + 1) + '/' + STEPS.length;
    try { localStorage.setItem(LS_WALK, '1'); } catch (e) { /* ignore */ }
    applySpot();
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!t) {
      if (!e.target.closest('#flyout') && !$('#flyout').hidden) closeFlyout();
      $$('.menu').forEach(function (m) { m.hidden = true; });
      if (!e.target.closest('#completed-pop')) { /* keep open until toggled */ }
      return;
    }
    var a = t.dataset.act;
    if (a !== 'new-menu') $$('.menu').forEach(function (m) { m.hidden = true; });
    if (a === 'rail' ) { e.stopPropagation(); openFlyout(t.dataset.app); return; }
    if (!$('#flyout').hidden && a !== 'fly-go') closeFlyout();
    switch (a) {
      case 'tab': setTab(t.dataset.tab, t.dataset.tab === 'files' ? null : undefined); break;
      case 'tab-plus': toast('In real Teams, + opens the tab gallery: add Lists or Planner here (see Monday Setup Guide).'); break;
      case 'fake-chan': toast(t.dataset.name + ' is just scenery in this mockup. Admin Handoff is the working channel.'); break;
      case 'role': ui.role = t.dataset.role; render(); break;
      case 'intake': openIntake(); break;
      case 'intake-close': closeIntake(); break;
      case 'move': movePacket(t.dataset.id, +t.dataset.to); break;
      case 'open-box': setTab('files', +t.dataset.box); break;
      case 'folder': ui.folder = +t.dataset.box; render(); break;
      case 'folder-root': ui.folder = null; render(); break;
      case 'view': ui.view = t.dataset.v; renderTracker(); break;
      case 'new-menu': e.stopPropagation(); var m = t.parentNode.querySelector('.menu'); var was = m.hidden; $$('.menu').forEach(function (x) { x.hidden = true; }); m.hidden = !was; break;
      case 'fake-new': toast('In real Teams this creates a ' + t.dataset.what + ' here. This mockup only shows the layout.'); break;
      case 'quick': $('#comp-text').value = t.dataset.q; $('#comp-text').focus(); break;
      case 'send': sendComposer(); break;
      case 'completed-toggle': ui.completedOpen = !ui.completedOpen; renderStatus(); break;
      case 'ticker-pause': var tk = $('#ticker'); tk.classList.toggle('paused'); t.setAttribute('aria-pressed', String(tk.classList.contains('paused'))); t.textContent = tk.classList.contains('paused') ? 'Resume ticker' : 'Pause ticker'; break;
      case 'fly-go': closeFlyout(); setTab(t.dataset.tab, t.dataset.tab === 'files' ? null : undefined); break;
      case 'copy-rules': copyRules(); break;
      case 'copy-pa': copyText(PA_DROP, '#pa-copy-msg', 'Copied. Paste it into the Message box in Power Automate.'); break;
      case 'walk-start': showStep(0); break;
      case 'walk-open': showStep(wt.i); break;
      case 'walk-next': if (wt.i === STEPS.length - 1) closeWalk(); else showStep(wt.i + 1); break;
      case 'walk-back': showStep(wt.i - 1); break;
      case 'walk-close': closeWalk(); break;
      case 'walk-action': STEPS[wt.i].action.fn(); break;
      case 'reset': seed(); ui.folder = null; ui.completedOpen = false; ui.fresh = null; ui.lastEvSig = ''; ui.lastKpi = ''; render(); toast('Demo data reset.'); break;
      default: break;
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!$('#modal').hidden) closeIntake(); else if (!$('#flyout').hidden) closeFlyout(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('tr.rowlink')) { e.preventDefault(); e.target.click(); }
    if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'comp-text') { e.preventDefault(); sendComposer(); }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.matches('[data-act=move-select]') && t.value) movePacket(t.dataset.id, +t.value);
    if (t.matches('[data-act=guide-check]')) {
      var g = loadGuide(); g[t.dataset.i] = t.checked; saveGuide(g); renderMonday();
    }
    if (t.id === 'in-type' && !ui.fileTouched) { $('#in-filename').value = TYPES[t.value].file; $('#in-note').value = TYPES[t.value].note; }
    if (t.id === 'in-file' && t.files && t.files[0]) { $('#in-filename').value = t.files[0].name; ui.fileTouched = true; }
  });
  document.addEventListener('input', function (e) { if (e.target.id === 'in-filename') ui.fileTouched = true; });
  $('#intake-form').addEventListener('submit', submitIntake);
  $('#modal').addEventListener('mousedown', function (e) { if (e.target.id === 'modal') closeIntake(); });

  function sendComposer() {
    var v = $('#comp-text').value.trim(); if (!v) return;
    addPost(ui.role, v, null);
    $('#comp-text').value = '';
    ui.stickBottom = true; render();
  }
  var PA_DROP = 'NEW PACKET IN BOX 1: [File name with extension] dropped into 01_Drop_From_DelRio. Ready for SGT Wilcoxson to pull into Box 2.';
  var PA_DONE = 'COMPLETED / ARCHIVED: [File name with extension] moved to 04_Submitted_Archive.';
  function paCard() {
    return '<div class="card pa" id="pa-card"><h2>Optional Upgrade: Auto-Post Alerts with Power Automate (5 Minutes)</h2>' +
      '<p class="pa-skip">Skip this if unit IT restricts Power Automate. The 4 folders and Packet Tracker tab work 100% without it.</p>' +
      '<ol>' +
      '<li>Open <b>Workflows</b> in Teams (or <b>Power Automate</b> inside Army 365) and click <span class="kbd">+ New flow</span>, then <span class="kbd">Automated cloud flow</span>.</li>' +
      '<li>Choose the trigger <b>SharePoint - When a file is created (properties only)</b> and point it to the channel\'s SharePoint site, library <b>Documents</b>, and folder <b>Admin Handoff/01_Drop_From_DelRio</b>.</li>' +
      '<li>Add the action <b>Microsoft Teams - Post message in a chat or channel</b>, then select your <b>Admin Handoff</b> channel (or Group Chat).</li>' +
      '<li>Paste the message template below into the Message box. In Power Automate, replace <span class="kbd">[File name with extension]</span> with the <b>File name with extension</b> dynamic content from the trigger.<div class="rules-box" id="pa-drop"></div><button type="button" class="btn btn-primary" id="pa-copy" data-act="copy-pa">Copy Drop Alert Template</button> <span class="muted" id="pa-copy-msg" role="status"></span></li>' +
      '<li>Save the flow, then duplicate it for <b>04_Submitted_Archive</b>, so every finished packet automatically posts to the channel feed. In the copy, point the trigger folder to <b>Admin Handoff/04_Submitted_Archive</b> and change the message to:<div class="rules-box" id="pa-done"></div></li>' +
      '</ol>' +
      '<p class="small">Tip: the copy button copies the template text exactly as shown.</p></div>';
  }
  function copyText(text, msgSel, okText) {
    var msg = $(msgSel);
    function ok() { msg.textContent = okText; }
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); ok(); } catch (err) { msg.textContent = 'Select the text above and copy it by hand.'; }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
  }
  function copyRules() { copyText(RULES, '#copy-msg', 'Copied. Paste it into Posts in Army 365.'); }

  /* ---------- init ---------- */
  $$('[data-ico]').forEach(function (el) { el.innerHTML = icon(el.dataset.ico); });
  seed();
  render();
  var seen = false; try { seen = localStorage.getItem(LS_WALK) === '1'; } catch (e) { /* ignore */ }
  if (!seen) showStep(0); else { $('#dock-pill').hidden = false; $('#pill-n').textContent = ''; }
  // expose a tiny hook for tests
  window.__mock = { state: function () { return state; } };
})();
