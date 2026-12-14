(function () {
'use strict';
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var isMobile = function () { return window.matchMedia('(max-width:760px)').matches; };
var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- data (synthetic only) ---------- */
var BOX = [null,
  { n: 1, name: '1 Dropped', folder: 'Drop_From_DelRio', color: '#D13438', tint: '#FDE7E9', word: 'red', note: 'urgent' },
  { n: 2, name: '2 Working', folder: 'Katelyn_work-in-progress', color: '#E8B100', tint: '#FFF4CE', word: 'yellow', note: 'work in progress' },
  { n: 3, name: '3 Ready for Check', folder: 'Ready_For_DelRio_Check', color: '#13A10E', tint: '#DFF6DD', word: 'green', note: 'your check' },
  { n: 4, name: '4 Submitted', folder: 'Submitted_Archive', color: '#2B7CD3', tint: '#DDEBFB', word: 'blue', note: 'archive' }];
var PINNED = ['Box 1: Drop anything new here and walk away',
  'Box 2: Katelyn is completing work in progress (no action needed from Del Rio)',
  'Box 3: Ready for Del Rio check. Reply "good" or leave a note.',
  'Box 4: Submitted and done.',
  'Tracker tab: shows every packet and which box it is in.',
  'New duty or new workflow? Drop it in Box 1 with a one-line note.'];
var WHO = { DR: 'SGT Del Rio', KW: 'Katelyn' };
var INI = { DR: 'DR', KW: 'KA' };

function freshData() {
  return {
    files: [
      { id: 'f1', name: 'TEST Soldier packet.docx', folder: 1, mod: 'Dec 12', by: 'SGT Del Rio' },
      { id: 'f2', name: 'TEST Ops memo.docx', folder: 2, mod: 'Dec 12', by: 'Katelyn' },
      { id: 'f3', name: 'TEST LI packet.docx', folder: 3, mod: 'Dec 12', by: 'Katelyn' },
      { id: 'f4', name: 'TEST Other form.docx', folder: 4, mod: 'Dec 11', by: 'Katelyn' }],
    items: [
      { id: 't1', title: 'TEST Soldier packet', type: 'Soldier Packet', box: 1, due: '12/16/2026', note: 'Dropped by Del Rio' },
      { id: 't2', title: 'TEST Ops memo', type: 'Ops Memo', box: 2, due: '12/17/2026', note: 'Katelyn is drafting' },
      { id: 't3', title: 'TEST LI packet', type: 'LI/LEI', box: 3, due: '12/15/2026', note: 'Ready for Del Rio check' },
      { id: 't4', title: 'TEST Other form', type: 'Other', box: 4, due: '12/11/2026', note: 'Submitted' }],
    replies: [], posts: [], uploaded: false, collapsed: {}, composer: false
  };
}

var S = Object.assign({ role: 'DR', app: 'chat', open: true, tab: 'posts', folder: null, menu: null, dialog: null, boxMenu: null, navOpen: false, flash: null }, freshData());
var welcomeOpen = true;

/* ---------- icons ---------- */
var ICO = {
  activity: '<path d="M12 3a6 6 0 0 0-6 6v3l-2 3h16l-2-3V9a6 6 0 0 0-6-6zM10 19a2 2 0 0 0 4 0"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  files: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
  apps: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>'
};
var ico = function (k) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICO[k] + '</svg>'; };
var folderIco = function (n) { return '<svg class="fico" viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M2 6a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" fill="' + (n ? BOX[n].color : '#F4C84A') + '"/></svg>'; };
var fileIco = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 2h9l5 5v15H5z" fill="#2B7CD3"/><path d="M14 2v5h5" fill="#9CC8F2"/><path d="M8 12h8M8 15h8M8 18h5" stroke="#fff" stroke-width="1.4"/></svg>';
var lockIco = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
var pinIco = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M14 3l7 7-3 1-3 4 1 4-2 2-4-5-5 5-1-1 5-5-5-4 2-2 4 1 4-3z"/></svg>';
var dots = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>';
var listIco = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3" fill="#C23A7F"/><path d="M8 8h9M8 12h9M8 16h9" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>';
var star = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/></svg>';
var filterIco = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 5h18l-7 8v6l-4-2v-4z"/></svg>';
var sortIco = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3"/></svg>';

/* ---------- render ---------- */
function folderOf(n) { return BOX[n].folder; }
function countIn(n) { return S.files.filter(function (f) { return f.folder === n; }).length; }
function fake(msg, cls, label) { return '<button type="button" class="' + cls + '" data-act="fake" data-msg="' + esc(msg || 'Not part of this demo.') + '">' + label + '</button>'; }
function legendHtml() {
  return '<div class="legend" aria-label="Folder colors">' + [1, 2, 3, 4].map(function (n) {
    return '<span class="lg">' + folderIco(n) + '<span><strong>Box ' + n + '</strong> ' + BOX[n].word + ', ' + BOX[n].note + '</span></span>';
  }).join('') + '</div>';
}

function railHtml() {
  var apps = [['activity', 'Activity'], ['chat', 'Chat'], ['calendar', 'Calendar'], ['files', 'Files'], ['apps', 'Apps']];
  return apps.map(function (a) {
    var on = S.app === a[0];
    return '<button type="button" class="rail-btn' + (on ? ' active' : '') + '" data-act="rail" data-app="' + a[0] + '"' + (on ? ' aria-current="page"' : '') + '>' + ico(a[0]) + '<span class="rail-lbl">' + a[1] + '</span></button>';
  }).join('');
}

function sidebarHtml() {
  var row = function (label, ic) { return '<button type="button" class="sb-row" data-act="fake" data-msg="Not part of this demo.">' + ic + '<span>' + label + '</span></button>'; };
  var sec = function (label, body) { return '<div class="sb-sec"><div class="sb-sec-h"><span class="team-chev">&#8250;</span>' + label + '</div>' + (body || '') + '</div>'; };
  return '<div class="sb-head"><h2>Chat</h2><span class="sb-ic" aria-hidden="true">' + dots + '</span></div>' +
    '<div class="pills">' + ['Unread', 'Channels', 'Chats', 'Meeting chats'].map(function (p) { return '<button type="button" class="pill" data-act="fake" data-msg="Filters are not part of this demo.">' + p + '</button>'; }).join('') + '</div>' +
    '<div class="sb-scroll">' +
    row('Copilot', '<span class="sb-dot cop"></span>') + row('Quick views', '<span class="sb-dot"></span>') + row('Drafts', '<span class="sb-dot"></span>') +
    sec('Favorites') + sec('Chats', '<p class="sb-empty">No chats in this demo.</p>') +
    '<div class="sb-sec"><div class="sb-sec-h"><span class="team-chev">&#8964;</span>Teams and channels</div>' +
    '<div class="team"><button type="button" class="team-row" data-act="fake" data-msg="A placeholder team. Not part of this demo."><span class="team-chev">&#8250;</span><span class="team-icon gray">UT</span><span class="team-name">Unit Team (example)</span></button></div>' +
    '<div class="team ah" id="sb-ah"><div class="team-row"><span class="team-chev">&#8964;</span><span class="team-icon">AH</span><span class="team-name">Admin Handoff</span><span class="team-priv" title="Private team">' + lockIco + '</span></div>' +
    '<ul class="chan-list"><li><button type="button" class="chan' + (S.open ? ' selected' : '') + '" data-act="open-chan"><span class="chan-lock">' + lockIco + '</span>Admin Handoff</button></li></ul></div></div>' +
    '</div><div class="sb-note">Dummy data only. Nothing here is real.</div>';
}

function roleBanner() {
  var txt = S.role === 'DR' ? '<strong>You are SGT Del Rio.</strong> Job 1: drop anything new in Box 1. Job 2: check Box 3.' : '<strong>You are Katelyn (remote admin).</strong> Move files from Box 1 to 2 to 3 to 4, then update Box in the tracker.';
  return '<div class="pbar' + (S.role === 'KW' ? ' kw' : '') + '"><div class="pb-txt">' + txt + '</div><div class="pb-act"><button type="button" class="btn big primary" id="btn-start" data-act="tour-start">&#9654; Start walkthrough</button><button type="button" class="btn" data-act="welcome-open">Where to find it</button></div></div>';
}

function chanHeader() {
  var t = [['posts', 'Posts'], ['shared', 'Shared'], ['notes', 'Notes'], ['tracker', 'Packet Tracker']];
  return '<div class="chrow"><div class="ctitle"><span class="ah-sq">AH</span><h1>Admin Handoff</h1></div>' +
    '<div class="tabbar" role="tablist" aria-label="Channel tabs">' + t.map(function (x) {
      return '<button type="button" role="tab" class="tab" id="tab-' + x[0] + '" data-act="tab" data-tab="' + x[0] + '" aria-selected="' + (S.tab === x[0]) + '">' + x[1] + '</button>';
    }).join('') + '<button type="button" class="tab tab-plus" data-act="fake" data-msg="Tabs are already set up. Nothing to add." aria-label="Add a tab">+</button></div>' +
    '<div class="cr-right"><button type="button" class="btn meet" data-act="fake" data-msg="Not part of this demo.">Meet now</button><button type="button" class="more plain" data-act="fake" data-msg="Not part of this demo." aria-label="More options">' + dots + '</button></div></div>';
}

function avatar(by) { return '<span class="avatar ' + (by === 'DR' ? 'av-dr' : 'av-kw') + '">' + INI[by] + '</span>'; }
var REACT = '<div class="react" aria-hidden="true"><span>&#128077;</span><span>&#10084;&#65039;</span><span>&#128514;</span><span>&#128558;</span><span>&#128546;</span><span>&#128545;</span></div>';

function postsHtml() {
  var replies = S.replies.map(function (r) {
    return '<div class="reply">' + avatar(r.by) + '<div><strong>' + WHO[r.by] + '</strong> <span class="when">Just now</span><div>' + esc(r.text) + '</div></div></div>';
  }).join('');
  var posts = S.posts.map(function (p) {
    return '<article class="post">' + REACT + '<div class="post-head">' + avatar(p.by) + '<div><strong>' + WHO[p.by] + '</strong> <span class="when">Just now</span></div></div><div class="post-body">' + esc(p.text) + '</div></article>';
  }).join('');
  var comp = S.composer ?
    '<div class="rb-row"><input id="post-in" type="text" maxlength="140" placeholder="Type a one-line post, e.g. New request dropped in Box 1" aria-label="Type a post"><button type="button" class="btn primary" data-act="post">Post</button><button type="button" class="btn" data-act="composer-off">Cancel</button></div>' :
    '<button type="button" class="btn big primary pic" data-act="composer-on">Post in channel</button>';
  return '<article class="post">' + REACT + '<div class="post-head">' + avatar('KW') + '<div><strong>Katelyn</strong> <span class="when">Sat 12/12</span></div></div>' +
    '<div class="post-body">I added a tab at the top of this channel. Check it out!</div>' +
    '<button type="button" class="lcard" data-act="tab" data-tab="tracker">' + listIco + '<span><strong>Packet Tracker</strong><small>Lists</small></span></button></article>' +
    '<article class="post pinned" id="pinned">' + REACT + '<div class="pin-tag">' + pinIco + ' Pinned</div>' +
    '<div class="post-head">' + avatar('KW') + '<div><strong>Katelyn</strong> <span class="when">Sat 12/12</span></div></div>' +
    '<h3 class="post-subj">How This Channel Works</h3>' +
    '<div class="post-body">' + PINNED.map(function (l, k) { return '<div class="pl' + (k < 4 ? ' bx' + (k + 1) : '') + '">' + esc(l) + '</div>'; }).join('') + '</div>' +
    (replies ? '<div class="replies">' + replies + '</div>' : '') +
    '<div class="replybox"><div class="chips"><span class="chips-l">Quick reply:</span><button type="button" class="chip" data-act="chip" data-t="good">good</button><button type="button" class="chip" data-act="chip" data-t="Note: please check the due date.">leave a note</button></div>' +
    '<div class="rb-row"><input id="reply-in" type="text" maxlength="140" placeholder="Reply to this post" aria-label="Reply"><button type="button" class="btn primary" data-act="reply">Reply</button></div></div></article>' +
    posts + '<div class="compose-bar">' + comp + '</div>';
}

function sharedHtml() {
  var crumbs, tool, body;
  var cmd = fake('Not part of this demo.', 'cbtn', 'Share') + fake('Not part of this demo.', 'cbtn', 'Copy link') + fake('Not part of this demo.', 'cbtn', 'Add shortcut to OneDrive') + fake('Not part of this demo.', 'cbtn', 'Forms') + fake('Not part of this demo.', 'cbtn dotsb', dots);
  var views = '<div class="vpills"><span class="vp on">All Documents</span><span class="vp">In messages</span>' + fake('Not part of this demo.', 'vp add', '+ Add view') + '</div>';
  var create = fake('In real Teams this opens a menu to make a new file or folder. The 4 folders are already made.', 'btn primary create', '+ Create');
  if (S.folder === null) {
    crumbs = '<span class="crumb-now">' + folderIco(0) + ' Admin Handoff</span>';
    tool = '<div class="cmd2">' + cmd + '<span class="grow"></span>' + create + '</div>';
    body = '<div class="frow fhead"><span class="c-name">Name</span><span class="c-mod">Modified</span><span class="c-by">Modified By</span><span class="c-more"><span class="addcol">+ Add column</span></span></div>' +
      [1, 2, 3, 4].map(function (n) {
        return '<div class="frow" data-f="' + n + '"><span class="c-name">' + folderIco(n) + '<button type="button" class="link" data-act="open-folder" data-f="' + n + '">' + folderOf(n) + '</button></span><span class="c-mod">Dec 12</span><span class="c-by">Katelyn</span><span class="c-more"></span></div>';
      }).join('');
  } else {
    var n = S.folder;
    crumbs = '<button type="button" class="crumb" data-act="crumb-files">' + folderIco(0) + ' Admin Handoff</button><span class="sep">&#8250;</span><span class="crumb-now">' + folderIco(n) + ' ' + folderOf(n) + '</span>';
    tool = '<div class="cmd2"><button type="button" class="btn upl" data-act="upload">Upload</button>' + cmd + '<span class="grow"></span>' + create + '</div>';
    var rows = S.files.filter(function (f) { return f.folder === n; });
    body = '<div class="frow fhead"><span class="c-name">Name</span><span class="c-mod">Modified</span><span class="c-by">Modified By</span><span class="c-more"><span class="addcol">+ Add column</span></span></div>' +
      (rows.length ? rows.map(function (f) {
        return '<div class="frow' + (S.flash === f.id ? ' flash' : '') + '" data-id="' + f.id + '"><span class="c-name">' + fileIco + '<button type="button" class="link" data-act="fake" data-msg="Opens the file in real Teams. Not part of this demo.">' + esc(f.name) + '</button></span><span class="c-mod">' + f.mod + '</span><span class="c-by">' + f.by + '</span><span class="c-more"><button type="button" class="more" data-act="more" data-id="' + f.id + '" aria-label="More actions for ' + esc(f.name) + '" title="More actions">' + dots + '</button></span></div>';
      }).join('') : '<div class="empty">This folder is empty. Use Upload to drop a file here.</div>');
  }
  return '<div class="crumbs">' + crumbs + '</div>' + tool + views + '<div class="flist">' + body + '</div>' + legendHtml() +
    '<p class="honest">In real Teams the folders and the tracker are separate. Moving a file does not change the tracker. (An optional Power Automate flow could link them later.)</p>';
}

function trackerHtml() {
  var groups = [1, 2, 3, 4].map(function (n) {
    var its = S.items.filter(function (i) { return i.box === n; });
    if (!its.length) return '';
    var col = S.collapsed[n];
    return '<div class="grp" data-box="' + n + '"><button type="button" class="ghead" data-act="grp" data-box="' + n + '" aria-expanded="' + (!col) + '"><span class="chev">' + (col ? '&#8250;' : '&#8964;') + '</span>Box : ' + BOX[n].name + ' (' + its.length + ')</button>' +
      (col ? '' : its.map(function (i) {
        return '<div class="lrow' + (S.flash === i.id ? ' flash' : '') + '" data-id="' + i.id + '"><div class="c c-title">' + esc(i.title) + '</div><div class="c c-type"><span class="ptype">' + esc(i.type) + '</span></div><div class="c c-box"><button type="button" class="boxbtn b' + i.box + '" data-act="boxcell" data-id="' + i.id + '" aria-label="Change Box for ' + esc(i.title) + '">' + BOX[i.box].name + ' &#9662;</button></div><div class="c c-due"><span class="lbl">Due </span>' + i.due + '</div><div class="c c-note">' + esc(i.note) + '</div><div class="c c-add"></div></div>';
      }).join('')) + '</div>';
  }).join('');
  var f = function (l, cls) { return fake('Not part of this demo.', cls || 'lbtn', l); };
  return '<div class="lcmd">' + fake('Katelyn adds new rows. Not needed for Del Rio.', 'btn primary lnew', '+ Add new item') + f('Edit in grid view') + f('Undo') + f('Share') + f('Forms') + f('Automate &#9662;') + f(dots, 'lbtn dotsb') + '<span class="grow"></span>' + f('Details') + '</div>' +
    '<div class="ltitle"><h2>Packet Tracker <span class="star">' + star + '</span></h2><div class="lview">' + f(filterIco, 'lbtn ic') + f(sortIco, 'lbtn ic') + f('All Items &#9662;', 'lbtn') + f('+ Add view', 'lbtn') + '</div></div>' +
    '<div class="lhead lrow"><div class="c c-title">Title</div><div class="c c-type">Packet Type</div><div class="c c-box">Box</div><div class="c c-due">Due Date</div><div class="c c-note">Notes</div><div class="c c-add">+ Add column</div></div>' + groups + legendHtml() +
    '<p class="honest">Change an item\'s Box and it moves under the new heading. In real Teams this is a separate click from moving the file.</p>';
}

function notesHtml() {
  var rib = ['File', 'Home', 'Insert', 'Draw', 'View', 'Help'].map(function (r, i) { return '<button type="button" class="rib' + (i === 1 ? ' on' : '') + '" data-act="fake" data-msg="Not part of this demo.">' + r + '</button>'; }).join('');
  return '<div class="onenote"><div class="ribbon">' + rib + '<span class="grow"></span>' + fake('Not part of this demo.', 'rib edit', 'Editing &#9662;') + fake('Not part of this demo.', 'rib share', 'Share') + '</div>' +
    '<div class="onepage"><div class="op-title">Untitled page</div><div class="op-date">Sunday, December 13, 2026</div><div class="op-body"></div></div></div>' +
    '<p class="honest">Notes is an optional shared scratchpad (OneNote). Nothing is required here.</p>';
}

function channelHtml() {
  var panel = S.tab === 'posts' ? postsHtml() : S.tab === 'shared' ? sharedHtml() : S.tab === 'tracker' ? trackerHtml() : notesHtml();
  return roleBanner() + chanHeader() + '<div class="panel" id="panel" role="tabpanel">' + panel + '</div>';
}

function mainHtml() {
  if (S.app !== 'chat') return '<div class="blank"><h2>Not part of this demo</h2><p>Click <strong>Chat</strong> on the left to go back.</p></div>';
  if (!S.open) return '<div class="blank"><h2>Pick a channel</h2><p>Open the <strong>Admin Handoff</strong> channel from the list on the left.</p><button type="button" class="btn big primary" data-act="tour-start">&#9654; Start walkthrough</button></div>';
  return channelHtml();
}

function layerHtml() {
  var out = '';
  if (S.menu) {
    out += '<div class="pop menu" id="pop" data-for="more" data-id="' + S.menu + '" role="menu"><button type="button" role="menuitem" data-act="fake" data-msg="Not part of this demo.">Open</button><button type="button" role="menuitem" data-act="fake" data-msg="Not part of this demo.">Download</button><button type="button" role="menuitem" data-act="moveto">Move to</button><button type="button" role="menuitem" data-act="fake" data-msg="Not part of this demo.">Copy to</button><button type="button" role="menuitem" data-act="fake" data-msg="Not part of this demo.">Rename</button><button type="button" role="menuitem" data-act="fake" data-msg="Not part of this demo.">Delete</button></div>';
  }
  if (S.boxMenu) {
    var it = S.items.filter(function (i) { return i.id === S.boxMenu; })[0];
    out += '<div class="pop choice" id="pop" data-for="boxcell" data-id="' + S.boxMenu + '" role="menu"><div class="pop-t">Box</div>' + [1, 2, 3, 4].map(function (n) {
      return '<button type="button" role="menuitemradio" aria-checked="' + (it.box === n) + '" data-act="setbox" data-n="' + n + '" class="' + (it.box === n ? 'cur' : '') + '"><span class="boxbtn b' + n + '">' + BOX[n].name + '</span></button>';
    }).join('') + '</div>';
  }
  if (S.dialog) {
    var f = S.files.filter(function (x) { return x.id === S.dialog.file; })[0];
    out += '<div class="modal-back"><div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dlg-t"><h3 id="dlg-t">Move ' + esc(f.name) + '</h3>' +
      '<div class="crumbs small"><span class="crumb-now">' + folderIco(0) + ' Admin Handoff</span></div>' +
      '<p class="dlg-hint">Pick the folder to move it into. The grayed folder is where the file is now.</p><div class="dlg-list">' +
      [1, 2, 3, 4].map(function (n) {
        var cur = f.folder === n, pick = S.dialog.pick === n;
        return '<button type="button" class="dlg-row' + (cur ? ' disabled' : '') + (pick ? ' picked' : '') + '" data-act="pick" data-f="' + n + '"' + (cur ? ' aria-disabled="true"' : '') + '>' + folderIco(n) + '<span>' + folderOf(n) + '</span>' + (cur ? '<em>current</em>' : '') + '</button>';
      }).join('') + '</div><div class="dlg-foot"><button type="button" class="btn" data-act="dlg-cancel">Cancel</button><button type="button" class="btn primary" data-act="movehere"' + (S.dialog.pick ? '' : ' disabled') + '>Move here</button></div></div></div>';
  }
  return out;
}

function appTransform() {
  var m = getComputedStyle($('#app')).transform;
  if (!m || m === 'none') return { s: 1, tx: 0, ty: 0 };
  var v = m.match(/-?[\d.e-]+/g).map(Number);
  return { s: v[0], tx: v[4], ty: v[5] };
}
function layoutRect(el) {
  var t = appTransform(), r = el.getBoundingClientRect();
  return { x: (r.left - t.tx) / t.s, y: (r.top - t.ty) / t.s, w: r.width / t.s, h: r.height / t.s };
}

function placeLayer() {
  var pop = $('#pop');
  if (!pop) return;
  var a = $('[data-act="' + pop.dataset.for + '"][data-id="' + pop.dataset.id + '"]');
  if (!a) return;
  var r = layoutRect(a), W = $('#app').offsetWidth, H = $('#app').offsetHeight, pw = pop.offsetWidth, ph = pop.offsetHeight;
  var left = Math.min(Math.max(8, r.x + r.w - pw), W - pw - 8);
  var top = r.y + r.h + 4;
  var floor = H - (isMobile() ? 64 : 8);
  if (top + ph > floor) top = Math.max(56, r.y - ph - 4);
  pop.style.left = left + 'px';
  pop.style.top = top + 'px';
}

function render() {
  document.body.dataset.role = S.role;
  $$('[data-act=role]').forEach(function (b) { if (b.closest('.role-toggle')) b.setAttribute('aria-pressed', String(b.dataset.role === S.role)); });
  $('#rail').innerHTML = railHtml();
  var sb = $('#sidebar');
  sb.className = 'sidebar' + (S.navOpen ? ' open' : '');
  sb.innerHTML = sidebarHtml();
  $('#scrim').hidden = !S.navOpen;
  var main = $('#main'), keep = $('#panel') ? $('#panel').scrollTop : 0;
  main.innerHTML = mainHtml();
  if ($('#panel') && !S.flash) $('#panel').scrollTop = keep;
  $('#layer').innerHTML = layerHtml();
  placeLayer();
  if (S.flash) { var id = S.flash; setTimeout(function () { if (S.flash === id) S.flash = null; }, 1800); }
  renderWelcome();
}

/* ---------- toast ---------- */
var toastT;
function toast(msg) {
  var t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(function () { t.hidden = true; }, 3600);
}

/* ---------- welcome ---------- */
function renderWelcome() {
  var w = $('#welcome');
  w.hidden = !welcomeOpen;
  document.body.classList.toggle('w-open', welcomeOpen);
  if (!welcomeOpen) return;
  var dr = S.role === 'DR';
  var title = dr ? 'SGT Del Rio: your 2 jobs' : 'Katelyn: the remote admin side';
  var sub = dr ? 'Click through a practice copy of the Admin Handoff channel before Monday. It looks like the real Teams. Nothing here is real.' : 'The same practice copy, showing the admin side: move files from Box 1 to 2 to 3 to 4, then update Box in the tracker.';
  var jobs = dr ?
    '<div class="jobs"><div class="job red"><span class="jn">1</span><div><strong>Drop it in Box 1</strong><p>Upload a file into the red folder <code>Drop_From_DelRio</code>. Optional: add a one-line post. Then walk away.</p></div></div>' +
    '<div class="job green"><span class="jn">2</span><div><strong>Check Box 3</strong><p>Open <strong>Packet Tracker</strong>. Look at <strong>3 Ready for Check</strong> (green). Reply "good" or leave a note.</p></div></div></div>' :
    '<div class="jobs"><div class="job yellow"><span class="jn">1</span><div><strong>Move the file</strong><p>Shared, open the folder, then <strong>...</strong>, <strong>Move to</strong>, pick the folder, <strong>Move here</strong>.</p></div></div>' +
    '<div class="job blue"><span class="jn">2</span><div><strong>Update the tracker</strong><p>In Packet Tracker, change the item\'s <strong>Box</strong>. It jumps to the new heading.</p></div></div></div>';
  w.innerHTML = '<div class="w-card"><div class="w-tag">Admin Handoff · practice copy</div><h1 id="w-title">' + title + '</h1><p class="w-sub">' + sub + '</p>' +
    '<button type="button" class="btn big primary w-start" data-act="tour-start">&#9654; Start walkthrough <small>about 2 minutes</small></button>' +
    '<button type="button" class="btn w-look" data-act="welcome-close">Look around on my own</button>' + jobs +
    '<div class="where"><h2>Where to find it</h2><ol><li>Open <strong>Teams</strong>. On the left, find <strong>Teams and channels</strong>.</li><li>Open the team <strong>Admin Handoff</strong>.</li><li>Click the channel <strong>Admin Handoff</strong>.</li><li>The <strong>pinned post</strong> is in Posts.</li></ol></div>' +
    legendHtml() +
    '<p class="w-fine">Folders and the tracker are updated separately in real Teams, with no auto-sync. Optional later: a Power Automate alert when a file lands in Box 1. Synthetic dummy data only.</p>' +
    '<p class="w-sw">' + (dr ? 'Not Del Rio? <button type="button" class="link" data-act="role" data-role="KW">Show the admin side (Katelyn)</button>' : 'Looking for Del Rio\'s view? <button type="button" class="link" data-act="role" data-role="DR">Show SGT Del Rio\'s 2 jobs</button>') + '</p></div>';
}

/* ---------- tour ---------- */
var T = null;
var base = function () { return { app: 'chat', menu: null, dialog: null, boxMenu: null, navOpen: false, composer: false }; };
function stepsDR() {
  return [
    { tag: 'SGT DEL RIO · Find it', title: 'Open the channel', body: 'On the left, under Teams and channels, open the team Admin Handoff. Then click the channel Admin Handoff.', hint: 'Tap the glowing channel.',
      setup: function () { return { open: false, tab: 'posts', folder: null, navOpen: isMobile() }; }, sel: function () { return ['#sb-ah']; }, click: '[data-act=open-chan]' },
    { tag: 'SGT DEL RIO · Find it', title: 'Read the pinned post', body: 'This post stays at the top. It explains the 4 boxes. You only need Box 1 and Box 3.', hint: 'Press Next.',
      setup: function () { return { open: true, tab: 'posts', folder: null }; }, sel: function () { return ['#pinned']; } },
    { tag: 'SGT DEL RIO · Job 1 of 2', title: 'Go to Shared', body: 'Files live under the Shared tab at the top.', hint: 'Tap Shared.',
      setup: function () { return { open: true, tab: 'posts', folder: null }; }, sel: function () { return ['#tab-shared']; }, click: '#tab-shared' },
    { tag: 'SGT DEL RIO · Job 1 of 2', title: 'Open the red folder', body: 'Anything new for Katelyn goes in Drop_From_DelRio. Red means urgent.', hint: 'Tap the red folder.', color: 1,
      setup: function () { return { open: true, tab: 'shared', folder: null }; }, sel: function () { return ['.frow[data-f="1"] .c-name']; }, click: '[data-act=open-folder][data-f="1"]' },
    { tag: 'SGT DEL RIO · Job 1 of 2', title: 'Drop your file', body: 'Tap Upload and pick your file. Then walk away. Optional: add one line in Posts.', hint: 'Tap Upload.', color: 1,
      setup: function () { return { open: true, tab: 'shared', folder: 1 }; }, sel: function () { return ['[data-act=upload]']; }, click: '[data-act=upload]' },
    { tag: 'SGT DEL RIO · Job 2 of 2', title: 'Open Packet Tracker', body: 'This list shows every packet and which box it is in.', hint: 'Tap Packet Tracker.',
      setup: function () { return { open: true, tab: 'shared', folder: 1 }; }, sel: function () { return ['#tab-tracker']; }, click: '#tab-tracker' },
    { tag: 'SGT DEL RIO · Job 2 of 2', title: 'Check the green group', body: 'Anything under "Box : 3 Ready for Check" is waiting for you. Open the file in the green folder Ready_For_DelRio_Check, then reply "good" or leave a note in Posts.', hint: 'Press Next.', color: 3,
      setup: function () { return { open: true, tab: 'tracker', folder: null }; }, sel: function () { return ['.grp[data-box="3"]']; } },
    { end: true, title: 'That is it. Two jobs.', body: 'Red Box 1: drop it and walk away. Green Box 3: check it and reply "good". Everything else is Katelyn.',
      buttons: [['tour-posts', 'Try a reply in Posts', 'primary'], ['tour-replay', 'Play again', ''], ['tour-close', 'Close', 'ghost']] }
  ];
}
function stepsKW() {
  return [
    { tag: 'KATELYN · Move the file', title: 'Go to Shared', body: 'Open the Shared tab to see the 4 folders.', hint: 'Tap Shared.',
      setup: function () { return { open: true, tab: 'posts', folder: null }; }, sel: function () { return ['#tab-shared']; }, click: '#tab-shared' },
    { tag: 'KATELYN · Move the file', title: 'Open the red folder', body: 'A new file Del Rio dropped is waiting in Drop_From_DelRio.', hint: 'Tap the red folder.', color: 1,
      setup: function () { return { open: true, tab: 'shared', folder: null }; }, sel: function () { return ['.frow[data-f="1"] .c-name']; }, click: '[data-act=open-folder][data-f="1"]' },
    { tag: 'KATELYN · Move the file', title: 'Tap the ... button', body: 'The ... button is "More actions" for that file.', hint: 'Tap ...', color: 1,
      setup: function () { return { open: true, tab: 'shared', folder: 1 }; }, sel: function () { return ['[data-act=more][data-id=f1]']; }, click: '[data-act=more][data-id=f1]' },
    { tag: 'KATELYN · Move the file', title: 'Choose Move to', body: 'It is in the menu that opens.', hint: 'Tap Move to.',
      setup: function () { return { open: true, tab: 'shared', folder: 1, menu: 'f1' }; }, sel: function () { return ['[data-act=moveto]']; }, click: '[data-act=moveto]' },
    { tag: 'KATELYN · Move the file', title: 'Pick the yellow folder', body: 'Gray means "already here". Pick Katelyn_work-in-progress (yellow).', hint: 'Tap the yellow folder.', color: 2,
      setup: function () { return { open: true, tab: 'shared', folder: 1, dialog: { file: 'f1', pick: null } }; }, sel: function () { return ['.dlg [data-act=pick][data-f="2"]']; }, click: '.dlg [data-act=pick][data-f="2"]' },
    { tag: 'KATELYN · Move the file', title: 'Tap Move here', body: 'The file leaves the red folder and lands in the yellow one.', hint: 'Tap Move here.', color: 2,
      setup: function () { return { open: true, tab: 'shared', folder: 1, dialog: { file: 'f1', pick: 2 } }; }, sel: function () { return ['.dlg [data-act=movehere]']; }, click: '.dlg [data-act=movehere]' },
    { tag: 'KATELYN · Update the tracker', title: 'Open Packet Tracker', body: 'The tracker does not know the file moved. You tell it.', hint: 'Tap Packet Tracker.',
      setup: function () { return { open: true, tab: 'shared', folder: 1 }; }, sel: function () { return ['#tab-tracker']; }, click: '#tab-tracker' },
    { tag: 'KATELYN · Update the tracker', title: 'Change the Box', body: 'Tap the Box value on TEST Soldier packet.', hint: 'Tap the Box value.', color: 1,
      setup: function () { return { open: true, tab: 'tracker', folder: null }; }, sel: function () { return ['[data-act=boxcell][data-id=t1]']; }, click: '[data-act=boxcell][data-id=t1]' },
    { tag: 'KATELYN · Update the tracker', title: 'Pick 2 Working', body: 'Then the item jumps under the yellow heading.', hint: 'Tap 2 Working.', color: 2,
      setup: function () { return { open: true, tab: 'tracker', folder: null, boxMenu: 't1' }; }, sel: function () { return ['.pop [data-act=setbox][data-n="2"]']; }, click: '.pop [data-act=setbox][data-n="2"]' },
    { end: true, title: 'Both steps done.', body: 'Move the file, then change Box in the tracker. They are separate clicks in real Teams. Repeat for Box 2 to 3 and 3 to 4.',
      buttons: [['tour-replay', 'Play again', 'primary'], ['tour-switch', 'See Del Rio\'s 2 jobs', ''], ['tour-close', 'Close', 'ghost']] }
  ];
}

function startTour() {
  var keep = S.role;
  Object.assign(S, freshData(), { open: true, tab: 'posts', folder: null, flash: null, app: 'chat' });
  S.role = keep;
  welcomeOpen = false;
  T = { steps: S.role === 'DR' ? stepsDR() : stepsKW(), i: 0 };
  document.body.classList.add('touring');
  showStep(0, true);
}

function closeTour() {
  T = null;
  document.body.classList.remove('touring');
  ['#t-block', '#t-ring', '#t-card'].forEach(function (s) { $(s).hidden = true; });
  $('#app').style.transform = '';
  S.menu = null; S.dialog = null; S.boxMenu = null;
  render();
}

function showStep(i, first) {
  var st = T.steps[i];
  T.i = i; T.busy = false;
  var card = $('#t-card');
  card.hidden = false;
  var nSteps = T.steps.length - 1;
  if (st.end) {
    $('#t-block').hidden = true; $('#t-ring').hidden = true;
    $('#app').style.transform = '';
    S.menu = null; S.dialog = null; S.boxMenu = null; render();
    card.className = 't-card end';
    card.innerHTML = '<div class="tc-top"><span class="tc-tag">Done</span></div><h3>' + st.title + '</h3><p>' + st.body + '</p>' +
      '<p class="tc-fine">Folders and the tracker are updated separately in real Teams (no auto-sync).</p><div class="tc-nav end">' +
      st.buttons.map(function (b) { return '<button type="button" class="btn big ' + b[2] + '" data-act="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div>';
    return;
  }
  Object.assign(S, base(), st.setup());
  $('#toast').hidden = true;
  render();
  card.className = 't-card';
  card.innerHTML = '<div class="tc-top"><span class="tc-tag">' + st.tag + '</span><span class="tc-n">Step ' + (i + 1) + ' of ' + nSteps + '</span><button type="button" class="tc-x" data-act="tour-close" aria-label="Exit walkthrough">Exit</button></div>' +
    '<h3>' + st.title + '</h3><p>' + st.body + '</p><p class="tc-hint">' + st.hint + '</p>' +
    '<div class="tc-nav"><button type="button" class="btn big" data-act="tour-back"' + (i === 0 ? ' disabled' : '') + '>Back</button><button type="button" class="btn big primary" data-act="tour-next">Next</button></div>' +
    '<div class="dots" aria-hidden="true">' + T.steps.slice(0, nSteps).map(function (_, k) { return '<i class="' + (k === i ? 'on' : k < i ? 'done' : '') + '"></i>'; }).join('') + '</div>';
  $('#t-block').hidden = false; $('#t-ring').hidden = false;
  requestAnimationFrame(function () { layout(st, first); });
}

function layout(st, first) {
  if (!T || T.steps[T.i] !== st) return;
  var els = st.sel().map(function (s) { return $(s); }).filter(Boolean);
  var app = $('#app'), ring = $('#t-ring'), blk = $('#t-block'), card = $('#t-card');
  var vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
  if (first) { [app, ring, blk].forEach(function (e) { e.style.transition = 'none'; }); }
  if (!els.length) { app.style.transform = ''; ring.hidden = true; blk.style.clipPath = 'none'; return; }
  ring.hidden = false;
  ring.style.setProperty('--rc', st.color ? BOX[st.color].color : '#FFC83D');
  /* bring the first target into view inside its scroller (no transform involved) */
  els[0].scrollIntoView({ block: 'nearest', inline: 'nearest' });
  app.scrollTop = 0; app.scrollLeft = 0;
  var rs = els.map(layoutRect);
  var x0 = Math.min.apply(null, rs.map(function (r) { return r.x; })), y0 = Math.min.apply(null, rs.map(function (r) { return r.y; }));
  var x1 = Math.max.apply(null, rs.map(function (r) { return r.x + r.w; })), y1 = Math.max.apply(null, rs.map(function (r) { return r.y + r.h; }));
  var r = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  var mob = isMobile(), pad = 6;
  var cardH = card.offsetHeight + 12;
  var top = mob ? 54 : 12, bottom = vh - cardH - 8;
  var availH = Math.max(120, bottom - top);
  var maxS = mob ? 1.9 : 2.3;
  var s = Math.min(maxS, (mob ? 0.86 : 0.5) * vw / (r.w + 2 * pad), 0.7 * availH / (r.h + 2 * pad));
  s = Math.max(1, s);
  if (s < 1.12) s = 1;
  var tx, ty;
  function axis(pos, size, lo, hi, scale) {
    var mid = (lo + hi) / 2;
    if (size * scale > hi - lo - 12) return lo + 8 - pos * scale;
    return mid - (pos + size / 2) * scale;
  }
  if (s === 1 && r.y >= top && r.y + r.h <= bottom && r.x >= 0 && r.x + r.w <= vw) { tx = 0; ty = 0; }
  else { tx = axis(r.x, r.w, 8, vw - 8, s); ty = axis(r.y, r.h, top, bottom, s); }
  if (s === 1 && tx !== 0 && Math.abs(tx) < 2) tx = 0;
  app.style.transform = (tx || ty || s !== 1) ? 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + s.toFixed(3) + ')' : '';
  var fx = tx + s * r.x - pad, fy = ty + s * r.y - pad, fw = s * r.w + 2 * pad, fh = s * r.h + 2 * pad;
  ring.style.left = fx + 'px'; ring.style.top = fy + 'px'; ring.style.width = fw + 'px'; ring.style.height = fh + 'px';
  var o = 'M0 0H' + vw + 'V' + vh + 'H0Z';
  blk.style.clipPath = 'polygon(evenodd,0px 0px,' + vw + 'px 0px,' + vw + 'px ' + vh + 'px,0px ' + vh + 'px,0px 0px,' + fx + 'px ' + fy + 'px,' + fx + 'px ' + (fy + fh) + 'px,' + (fx + fw) + 'px ' + (fy + fh) + 'px,' + (fx + fw) + 'px ' + fy + 'px,' + fx + 'px ' + fy + 'px)';
  if (first) { void app.offsetWidth; [app, ring, blk].forEach(function (e) { e.style.transition = ''; }); }
  T.rect = { x: fx, y: fy, w: fw, h: fh, s: s };
}

function next() {
  if (!T) return;
  var st = T.steps[T.i];
  if (st.click) { var el = $(st.click); if (el) { el.click(); return; } }
  if (T.i < T.steps.length - 1) showStep(T.i + 1);
}
function back() { if (T && T.i > 0) showStep(T.i - 1); }

document.addEventListener('click', function (e) {
  if (!T || T.busy) return;
  var st = T.steps[T.i];
  if (st && st.click && e.target.closest && e.target.closest(st.click)) {
    T.busy = true;
    var from = T.i;
    setTimeout(function () { if (T && T.i === from) showStep(from + 1); }, reduce ? 50 : 420);
  }
}, true);

$('#t-block').addEventListener('click', function () {
  var r = $('#t-ring');
  r.classList.remove('nudge'); void r.offsetWidth; r.classList.add('nudge');
});

/* ---------- actions ---------- */
function closePops() { S.menu = null; S.boxMenu = null; }
function setRole(r) {
  var keep = r;
  Object.assign(S, freshData(), { role: keep, open: true, tab: 'posts', folder: null, menu: null, dialog: null, boxMenu: null, navOpen: false });
  if (T) { closeTour(); return; }
  render();
}

var acts = {
  role: function (el) { setRole(el.dataset.role); },
  rail: function (el) { if (el.dataset.app !== 'chat') { toast('Not part of this demo. Chat is where the channel lives.'); return; } S.navOpen = false; render(); },
  nav: function () { S.navOpen = !S.navOpen; render(); },
  fake: function (el) { toast(el.dataset.msg || 'Not part of this demo.'); },
  'open-chan': function () { S.open = true; S.tab = 'posts'; S.folder = null; S.navOpen = false; closePops(); render(); },
  tab: function (el) { S.tab = el.dataset.tab; S.folder = null; closePops(); render(); },
  'open-folder': function (el) { S.folder = Number(el.dataset.f); render(); },
  'crumb-files': function () { S.folder = null; closePops(); render(); },
  upload: function () {
    if (!S.uploaded) {
      S.files.push({ id: 'f5', name: 'TEST new request.docx', folder: 1, mod: 'Just now', by: WHO[S.role] });
      S.uploaded = true; S.flash = 'f5';
    }
    render();
    toast('Uploaded to Drop_From_DelRio. Optional: add a one-line post. Katelyn sees it in Box 1.');
  },
  more: function (el) { S.menu = S.menu === el.dataset.id ? null : el.dataset.id; render(); },
  moveto: function () { S.dialog = { file: S.menu, pick: null }; S.menu = null; render(); },
  pick: function (el) {
    var n = Number(el.dataset.f), f = S.files.filter(function (x) { return x.id === S.dialog.file; })[0];
    if (f.folder === n) { toast('Gray means the file is already in that folder. Pick a different one.'); return; }
    S.dialog.pick = n; render();
  },
  'dlg-cancel': function () { S.dialog = null; render(); },
  movehere: function () {
    if (!S.dialog || !S.dialog.pick) return;
    var f = S.files.filter(function (x) { return x.id === S.dialog.file; })[0];
    f.folder = S.dialog.pick; S.dialog = null; S.flash = null; render();
    toast('Moved to ' + folderOf(f.folder) + '. The tracker is separate: change Box there too.');
  },
  boxcell: function (el) { S.boxMenu = S.boxMenu === el.dataset.id ? null : el.dataset.id; render(); },
  setbox: function (el) {
    var it = S.items.filter(function (i) { return i.id === S.boxMenu; })[0];
    it.box = Number(el.dataset.n); S.boxMenu = null; S.flash = it.id; render();
    toast(it.title + ' moved under Box : ' + BOX[it.box].name + '.');
  },
  grp: function (el) { var n = el.dataset.box; S.collapsed[n] = !S.collapsed[n]; render(); },
  chip: function (el) { var i = $('#reply-in'); if (i) { i.value = el.dataset.t; i.focus(); } },
  reply: function () {
    var i = $('#reply-in'), v = i ? i.value.trim() : '';
    if (!v) { toast('Type a reply first, or tap "good".'); return; }
    S.replies.push({ by: S.role, text: v }); render(); toast('Reply posted (practice only).');
  },
  'composer-on': function () { S.composer = true; render(); var i = $('#post-in'); if (i) i.focus(); },
  'composer-off': function () { S.composer = false; render(); },
  post: function () {
    var i = $('#post-in'), v = i ? i.value.trim() : '';
    if (!v) { toast('Type one line first.'); return; }
    S.posts.push({ by: S.role, text: v }); S.composer = false; render(); toast('Posted (practice only).');
  },
  'welcome-open': function () { welcomeOpen = true; renderWelcome(); },
  'welcome-close': function () { welcomeOpen = false; renderWelcome(); },
  'tour-start': function () { startTour(); },
  'tour-next': function () { next(); },
  'tour-back': function () { back(); },
  'tour-close': function () { closeTour(); },
  'tour-replay': function () { startTour(); },
  'tour-switch': function () { var r = S.role === 'DR' ? 'KW' : 'DR'; closeTour(); setRole(r); welcomeOpen = false; startTour(); },
  'tour-posts': function () { closeTour(); S.tab = 'posts'; render(); var i = $('#reply-in'); if (i) { i.scrollIntoView({ block: 'center' }); i.focus(); } }
};

document.addEventListener('click', function (e) {
  var el = e.target.closest ? e.target.closest('[data-act]') : null;
  if ((S.menu || S.boxMenu) && !(e.target.closest && e.target.closest('.pop, [data-act=more], [data-act=boxcell], #t-card'))) { closePops(); if (!el) render(); }
  if (!el || el.disabled) return;
  var f = acts[el.dataset.act];
  if (f) f(el);
});

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    if (T) closeTour();
    else if (welcomeOpen) { welcomeOpen = false; renderWelcome(); }
    else if (S.menu || S.dialog || S.boxMenu) { S.menu = null; S.dialog = null; S.boxMenu = null; render(); }
  }
});

var rt;
window.addEventListener('resize', function () {
  clearTimeout(rt);
  rt = setTimeout(function () {
    if (!T) return;
    var st = T.steps[T.i];
    if (!st.end) { if (!isMobile() && S.navOpen) S.navOpen = false; layout(st); }
  }, 120);
});

render();
})();
