/* ═══════════════════════════════════════════════
   app.js  —  SocialX complete frontend logic
   Uses Bootstrap 5 + vanilla JS + AJAX (api.js)
═══════════════════════════════════════════════ */

/* ────────────────────────────────────────────
   HELPERS
──────────────────────────────────────────── */
const $ = id => document.getElementById(id);
const avUrl = u => u?.avatarPath
  ? u.avatarPath
  : `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(u?.fullName||'U')}&backgroundColor=1c183a&textColor=a78bfa&fontSize=38`;

function ago(d) {
  const s = Math.floor((Date.now() - new Date(d)) / 1000);
  if (s < 60)   return s + 's';
  if (s < 3600) return Math.floor(s/60)  + 'm';
  if (s < 86400)return Math.floor(s/3600)+ 'h';
  return Math.floor(s/86400) + 'd';
}

function showToast(msg, type = 'success') {
  $('toast-msg').textContent = msg;
  const t = $('toast');
  t.className = `toast border-0 ${type}`;
  bootstrap.Toast.getOrCreateInstance(t, { delay: 3200 }).show();
}

function setLoading(btnId, loading) {
  const btn = $(btnId);
  btn.querySelector('.btxt').classList.toggle('d-none', loading);
  btn.querySelector('.bspin').classList.toggle('d-none', !loading);
  btn.disabled = loading;
}

/* ────────────────────────────────────────────
   PAGE ROUTING
──────────────────────────────────────────── */
function showPage(id) {
  document.querySelectorAll('.auth-page').forEach(p => p.classList.remove('active-page'));
  const pg = $(id);
  if (pg) pg.classList.add('active-page');
}

function showTab(id) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active-tab'));
  document.querySelectorAll('.nb').forEach(b => b.classList.remove('active'));
  $('tab-' + id)?.classList.add('active-tab');
  document.querySelector(`.nb[data-tab="${id}"]`)?.classList.add('active');
}

/* ────────────────────────────────────────────
   AUTH — LOGIN
──────────────────────────────────────────── */
$('li-btn').addEventListener('click', async () => {
  const email = $('li-email').value.trim();
  const pass  = $('li-pass').value;
  let ok = true;
  $('li-email-err').textContent = '';
  $('li-pass-err').textContent  = '';
  $('li-err').textContent       = '';
  if (!email) { $('li-email-err').textContent = 'Email required.'; ok = false; }
  if (!pass)  { $('li-pass-err').textContent  = 'Password required.'; ok = false; }
  if (!ok) return;
  setLoading('li-btn', true);
  try {
    const data = await API.login({ email, password: pass });
    API.saveSession(data);
    initApp();
  } catch (e) {
    $('li-err').textContent = e.message;
  } finally { setLoading('li-btn', false); }
});
$('li-pass').addEventListener('keydown', e => e.key === 'Enter' && $('li-btn').click());

/* ── REGISTER ── */
$('rg-btn').addEventListener('click', async () => {
  const name  = $('rg-name').value.trim();
  const uname = $('rg-user').value.trim();
  const email = $('rg-email').value.trim();
  const pass  = $('rg-pass').value;
  let ok = true;
  ['rg-name-err','rg-user-err','rg-email-err','rg-pass-err','rg-err'].forEach(id => $(id).textContent = '');
  if (!name)         { $('rg-name-err').textContent = 'Full name required.'; ok = false; }
  if (!uname)        { $('rg-user-err').textContent = 'Username required.'; ok = false; }
  if (!email)        { $('rg-email-err').textContent = 'Email required.'; ok = false; }
  if (pass.length<6) { $('rg-pass-err').textContent = 'Min 6 characters.'; ok = false; }
  if (!ok) return;
  setLoading('rg-btn', true);
  try {
    const data = await API.register({ fullName: name, username: uname, email, password: pass });
    API.saveSession(data);
    initApp();
  } catch (e) {
    $('rg-err').textContent = e.message;
  } finally { setLoading('rg-btn', false); }
});

/* ── FORGOT PASSWORD ── */
let fpEmail = '';
$('fp-btn1').addEventListener('click', async () => {
  const email = $('fp-email').value.trim();
  $('fp-email-err').textContent = '';
  if (!email) { $('fp-email-err').textContent = 'Email required.'; return; }
  setLoading('fp-btn1', true);
  try {
    const data = await API.forgot({ email });
    fpEmail = email;
    $('fp-tok-val').textContent = data.token;
    $('fp-tok').value = data.token;
    document.querySelectorAll('.fp-step').forEach(s => s.classList.remove('active-step'));
    $('fp-s2').classList.add('active-step');
  } catch (e) { $('fp-email-err').textContent = e.message; }
  finally { setLoading('fp-btn1', false); }
});

$('fp-tok-box').addEventListener('click', () => {
  navigator.clipboard?.writeText($('fp-tok-val').textContent);
  showToast('Token copied!', 'info');
});

$('fp-btn2').addEventListener('click', async () => {
  const tok = $('fp-tok').value.trim();
  const np  = $('fp-np').value;
  let ok = true;
  ['fp-tok-err','fp-np-err','fp-err'].forEach(id => $(id).textContent = '');
  if (!tok)     { $('fp-tok-err').textContent = 'Token required.'; ok = false; }
  if (np.length<6){ $('fp-np-err').textContent = 'Min 6 characters.'; ok = false; }
  if (!ok) return;
  setLoading('fp-btn2', true);
  try {
    await API.reset({ email: fpEmail, token: tok, newPassword: np });
    document.querySelectorAll('.fp-step').forEach(s => s.classList.remove('active-step'));
    $('fp-s3').classList.add('active-step');
  } catch (e) { $('fp-err').textContent = e.message; }
  finally { setLoading('fp-btn2', false); }
});

$('fp-btn3').addEventListener('click', () => goToLogin());
$('fp-back').addEventListener('click', e => { e.preventDefault(); goToLogin(); });

function goToLogin() {
  $('auth-section').classList.remove('d-none');
  $('app-section').classList.add('d-none');
  showPage('page-login');
  document.querySelectorAll('.fp-step').forEach(s => s.classList.remove('active-step'));
  $('fp-s1').classList.add('active-step');
}

/* ── NAV LINKS ── */
$('go-register').addEventListener('click', e => { e.preventDefault(); showPage('page-register'); });
$('go-login').addEventListener('click',    e => { e.preventDefault(); showPage('page-login'); });
$('go-forgot').addEventListener('click',   e => { e.preventDefault(); showPage('page-forgot'); });

/* Strength bar */
$('rg-pass').addEventListener('input', () => {
  const v = $('rg-pass').value;
  let s = 0;
  if (v.length >= 6) s++;
  if (v.length >= 10) s++;
  if (/[A-Z]/.test(v)) s++;
  if (/[0-9]/.test(v)) s++;
  if (/[^A-Za-z0-9]/.test(v)) s++;
  const bar = $('sbar');
  bar.style.width = (s * 20) + '%';
  bar.style.background = ['','#dc2626','#d97706','#d97706','#059669','#059669'][s];
});

/* ────────────────────────────────────────────
   APP INIT
──────────────────────────────────────────── */
function initApp() {
  const u = API.user();
  if (!u) return;
  $('auth-section').classList.add('d-none');
  $('app-section').classList.remove('d-none');

  // Sidebar user
  $('sb-av').src    = avUrl(u);
  $('sb-name').textContent   = u.fullName;
  $('sb-handle').textContent = '@' + u.username;

  // Compose avatar
  $('compose-av').src = avUrl(u);

  loadFeed(1);
  loadStats();
  loadMembers();
}

/* ── NAV ── */
document.querySelectorAll('.nb[data-tab]').forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    showTab(tab);
    if (tab === 'profile') loadProfile();
  });
});

$('nav-compose').addEventListener('click', () => {
  showTab('feed');
  $('compose-ta').focus();
});

$('nav-logout').addEventListener('click', () => {
  API.clearSession();
  $('app-section').classList.add('d-none');
  $('auth-section').classList.remove('d-none');
  feedPage = 1; allLoaded = false; $('feed-list').innerHTML = '';
  showPage('page-login');
  showToast('Logged out!', 'info');
});

/* ────────────────────────────────────────────
   COMPOSE / MEDIA UPLOAD
──────────────────────────────────────────── */
let selectedMedia = null;

$('compose-ta').addEventListener('input', () => {
  $('cc').textContent = $('compose-ta').value.length + ' / 500';
  $('cc').style.color = $('compose-ta').value.length > 460 ? 'var(--amber)' : 'var(--text3)';
});
$('compose-ta').addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); submitPost(); }
});

function setMedia(file) {
  if (!file) return;
  const isImg = file.type.startsWith('image/');
  const isVid = file.type.startsWith('video/');
  if (!isImg && !isVid) { showToast('Only images or videos supported.', 'error'); return; }
  if (selectedMedia?.url) URL.revokeObjectURL(selectedMedia.url);
  const url = URL.createObjectURL(file);
  selectedMedia = { file, url, type: isImg ? 'image' : 'video' };

  $('cprev').classList.remove('d-none');
  $('drop-zone').classList.add('d-none');
  $('cprev-badge').textContent = isImg ? '🖼 Photo' : '🎬 Video';

  if (isImg) {
    $('cprev-img').src = url;
    $('cprev-img').classList.remove('d-none');
    $('cprev-vid').classList.add('d-none');
  } else {
    $('cprev-vid').src = url;
    $('cprev-vid').classList.remove('d-none');
    $('cprev-img').classList.add('d-none');
  }

  $('photo-btn').classList.toggle('active-img', isImg);
  $('video-btn').classList.toggle('active-vid', !isImg);
}

function removeMedia() {
  if (selectedMedia?.url) URL.revokeObjectURL(selectedMedia.url);
  selectedMedia = null;
  $('cprev').classList.add('d-none');
  $('drop-zone').classList.remove('d-none');
  $('cprev-img').src = ''; $('cprev-vid').src = '';
  $('cprev-img').classList.add('d-none');
  $('cprev-vid').classList.add('d-none');
  $('img-inp').value = '';
  $('vid-inp').value = '';
  $('photo-btn').classList.remove('active-img');
  $('video-btn').classList.remove('active-vid');
}

$('photo-btn').addEventListener('click', () => selectedMedia?.type === 'image' ? removeMedia() : $('img-inp').click());
$('video-btn').addEventListener('click', () => selectedMedia?.type === 'video' ? removeMedia() : $('vid-inp').click());
$('rm-media').addEventListener('click', removeMedia);
$('img-inp').addEventListener('change', e => setMedia(e.target.files[0]));
$('vid-inp').addEventListener('change', e => setMedia(e.target.files[0]));

const dz = $('drop-zone');
dz.addEventListener('click', () => $('img-inp').click());
dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('drag-over'); });
dz.addEventListener('dragleave', () => dz.classList.remove('drag-over'));
dz.addEventListener('drop', e => {
  e.preventDefault(); dz.classList.remove('drag-over');
  setMedia(e.dataTransfer.files[0]);
});

async function submitPost() {
  const content = $('compose-ta').value.trim();
  if (!content && !selectedMedia) return;

  const form = new FormData();
  if (content) form.append('content', content);
  if (selectedMedia) form.append('media', selectedMedia.file);

  $('post-btn').disabled = true;
  try {
    const post = await API.createPost(form);
    $('compose-ta').value = '';
    $('cc').textContent = '0 / 500';
    removeMedia();
    prependPost(post);
    loadStats();
    showToast('Post published! ✨');
  } catch (e) { showToast(e.message, 'error'); }
  finally { $('post-btn').disabled = false; }
}
$('post-btn').addEventListener('click', submitPost);

/* ────────────────────────────────────────────
   FEED
──────────────────────────────────────────── */
let feedPage = 1, totalPosts = 0, allLoaded = false;

async function loadFeed(page) {
  if (page === 1) { $('feed-list').innerHTML = ''; allLoaded = false; }
  $('feed-spin').classList.remove('d-none');
  $('load-more-wrap').classList.add('d-none');
  try {
    const data = await API.getFeed(page, 10);
    totalPosts = data.total;
    data.posts.forEach(p => appendPost(p));
    feedPage = page;
    const shown = document.querySelectorAll('.post-card').length;
    if (shown < totalPosts) $('load-more-wrap').classList.remove('d-none');
    else allLoaded = true;
  } catch (e) { showToast(e.message, 'error'); }
  finally { $('feed-spin').classList.add('d-none'); }
}

$('load-more-btn').addEventListener('click', () => loadFeed(feedPage + 1));

function buildPostCard(p) {
  const div = document.createElement('div');
  div.className = 'post-card';
  div.dataset.id = p.id;
  div.innerHTML = `
    <div class="pc-head">
      <img src="${avUrl(p.author)}" class="pav pav-md" alt=""/>
      <div class="flex-grow-1">
        <div style="font-family:'Syne',sans-serif;font-size:14px;font-weight:700">${p.author.fullName}</div>
        <div class="small text-muted">@${p.author.username} · ${ago(p.createdAt)} ago</div>
      </div>
      ${p.isOwner ? `
      <div class="own-acts">
        <button class="ac-btn btn-sm" title="Edit" onclick="openEditPost(event,${p.id},${JSON.stringify(p.content).replace(/"/g,'&quot;')})">
          <i class="bi bi-pencil"></i>
        </button>
        <button class="ac-btn btn-sm" style="color:var(--red)" title="Delete" onclick="doDeletePost(event,${p.id})">
          <i class="bi bi-trash"></i>
        </button>
      </div>` : ''}
    </div>
    ${p.content ? `<div class="pc-body">${escHtml(p.content)}</div>` : ''}
    ${p.mediaPath ? buildMediaHtml(p) : ''}
    <div class="pc-acts">
      <button class="ac-btn ${p.isLiked?'liked':''}" onclick="toggleLike(event,${p.id},this)">
        <i class="bi ${p.isLiked?'bi-heart-fill':'bi-heart'}"></i> <span class="lc">${p.likeCount}</span>
      </button>
      <button class="ac-btn" onclick="openPost(event,${p.id})">
        <i class="bi bi-chat"></i> <span>${p.commentCount}</span>
      </button>
      <button class="ac-btn" style="cursor:default">
        <i class="bi bi-eye"></i> <span>${p.viewCount}</span>
      </button>
      ${p.mediaPath ? `<span class="ms-auto small">${p.mediaType==='image'?'🖼':'🎬'}</span>` : ''}
    </div>`;
  div.addEventListener('click', e => {
    if (!e.target.closest('button') && !e.target.closest('video')) openPost(e, p.id);
  });
  return div;
}

function buildMediaHtml(p) {
  if (p.mediaType === 'image') return `
    <div class="post-media" onclick="openLightbox('${p.mediaPath}');event.stopPropagation()">
      <span class="media-tag mt-img">🖼 Photo</span>
      <img src="${p.mediaPath}" alt="post image" loading="lazy"/>
    </div>`;
  return `
    <div class="post-media">
      <span class="media-tag mt-vid">🎬 Video</span>
      <video src="${p.mediaPath}" controls preload="metadata" onclick="event.stopPropagation()"></video>
    </div>`;
}

function appendPost(p) {
  $('feed-list').appendChild(buildPostCard(p));
}
function prependPost(p) {
  $('feed-list').insertBefore(buildPostCard(p), $('feed-list').firstChild);
}

/* ── LIKE ── */
async function toggleLike(e, postId, btn) {
  e.stopPropagation();
  try {
    const res = await API.toggleLike(postId);
    btn.classList.toggle('liked', res.liked);
    btn.querySelector('i').className = `bi ${res.liked?'bi-heart-fill':'bi-heart'}`;
    btn.querySelector('.lc').textContent = res.count;
    // sync in modal
    const pmLike = document.querySelector('#pm-body .like-btn');
    if (pmLike && parseInt(pmLike.dataset.id) === postId) {
      pmLike.classList.toggle('liked', res.liked);
      pmLike.querySelector('.lc').textContent = res.liked ? 'Unlike' : 'Like';
    }
    loadStats();
  } catch (e) { showToast(e.message, 'error'); }
}

/* ── DELETE POST ── */
async function doDeletePost(e, postId) {
  e.stopPropagation();
  if (!confirm('Delete this post?')) return;
  try {
    await API.deletePost(postId);
    document.querySelector(`.post-card[data-id="${postId}"]`)?.remove();
    document.querySelector(`#prof-posts .post-card[data-id="${postId}"]`)?.remove();
    showToast('Post deleted.', 'info');
    loadStats();
    totalPosts--;
  } catch (e) { showToast(e.message, 'error'); }
}

/* ── EDIT POST MODAL ── */
function openEditPost(e, postId, content) {
  e.stopPropagation();
  $('edit-ta').value = content;
  $('edit-pid').value = postId;
  bootstrap.Modal.getOrCreateInstance($('editPostModal')).show();
}

$('edit-save-btn').addEventListener('click', async () => {
  const pid = parseInt($('edit-pid').value);
  const content = $('edit-ta').value.trim();
  if (!content) return;
  try {
    await API.updatePost(pid, { content });
    // Update in feed
    const card = document.querySelector(`.post-card[data-id="${pid}"] .pc-body`);
    if (card) card.textContent = content;
    bootstrap.Modal.getInstance($('editPostModal')).hide();
    showToast('Post updated!');
  } catch (e) { showToast(e.message, 'error'); }
});

/* ────────────────────────────────────────────
   POST DETAIL MODAL
──────────────────────────────────────────── */
let currentPostId = null, replyTo = null;

async function openPost(e, postId) {
  e?.stopPropagation();
  currentPostId = postId; replyTo = null;
  $('reply-hint').classList.add('d-none');
  $('comment-ta').value = '';
  try {
    const p = await API.getPost(postId);
    const me = API.user();
    $('pm-av').src = avUrl(p.author);
    $('pm-name').textContent = p.author.fullName;
    $('pm-meta').textContent = `@${p.author.username} · ${ago(p.createdAt)} ago`;
    $('pm-me-av').src = avUrl(me);

    let html = '';
    if (p.content) html += `<p style="font-size:15px;line-height:1.8;color:#d0d0ea">${escHtml(p.content)}</p>`;
    if (p.mediaPath) {
      html += `<div class="modal-media">`;
      if (p.mediaType === 'image') html += `<img src="${p.mediaPath}" alt="" onclick="openLightbox('${p.mediaPath}')"/>`;
      else html += `<video src="${p.mediaPath}" controls></video>`;
      html += `</div>`;
    }
    const cc = (p.comments || []).reduce((a, c) => a + 1 + (c.replies?.length || 0), 0);
    html += `
      <div class="stats-bar">
        <div class="stat-item"><span class="stat-icon" style="color:var(--pink)">♥</span>
          <div><div class="stat-num">${p.likeCount}</div><div class="stat-lbl-sm">Likes</div></div></div>
        <div class="stat-item"><span class="stat-icon" style="color:#60a5fa">💬</span>
          <div><div class="stat-num">${cc}</div><div class="stat-lbl-sm">Comments</div></div></div>
        <div class="stat-item"><span class="stat-icon" style="color:#34d399">👁</span>
          <div><div class="stat-num">${p.viewCount}</div><div class="stat-lbl-sm">Views</div></div></div>
        <button class="btn btn-sm ms-auto ${p.isLiked?'btn-danger':'btn-outline-secondary'} like-btn"
          data-id="${p.id}" onclick="toggleLike(event,${p.id},this)">
          <span class="lc">${p.isLiked?'Unlike':'Like'}</span>
        </button>
      </div>
      <div style="font-size:11px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.08em;margin-bottom:14px">
        Comments (${cc})
      </div>`;

    if (!p.comments || p.comments.length === 0) {
      html += `<p class="small text-muted">No comments yet. Be the first!</p>`;
    } else {
      p.comments.forEach(c => { html += buildCommentHtml(c, p.id); });
    }
    $('pm-body').innerHTML = html;
    bootstrap.Modal.getOrCreateInstance($('postModal')).show();

    // Update view count in feed
    const vc = document.querySelector(`.post-card[data-id="${postId}"] .ac-btn:last-of-type span`);
    if (vc) vc.textContent = p.viewCount;
  } catch (e) { showToast(e.message, 'error'); }
}

function buildCommentHtml(c, postId) {
  const me = API.user();
  let html = `
    <div class="ci" id="ci-${c.id}">
      <img src="${avUrl(c.user)}" class="pav pav-xs" alt=""/>
      <div class="flex-grow-1">
        <span style="font-family:'Syne',sans-serif;font-size:13px;font-weight:700">${c.user.fullName}</span>
        <span class="small text-muted ms-2">${ago(c.createdAt)} ago</span>
        <div style="font-size:13px;color:var(--text2);line-height:1.55;margin-top:3px">${escHtml(c.content)}</div>
        <div class="d-flex gap-2 mt-1">
          <button class="btn btn-xs btn-ghost" onclick="setReply(${c.id},'${escHtml(c.user.fullName)}')">↩ Reply</button>
          ${c.user.id === me?.id ? `<button class="btn btn-xs btn-ghost" style="color:var(--red)" onclick="doDeleteComment(${postId},${c.id})">Delete</button>` : ''}
        </div>`;
  if (c.replies && c.replies.length > 0) {
    html += `<div class="reply-thread">`;
    c.replies.forEach(r => {
      html += `
        <div class="ci" id="ci-${r.id}">
          <img src="${avUrl(r.user)}" class="pav pav-xs" alt=""/>
          <div class="flex-grow-1">
            <span style="font-family:'Syne',sans-serif;font-size:13px;font-weight:700">${r.user.fullName}</span>
            <span class="small text-muted ms-2">${ago(r.createdAt)} ago</span>
            <div style="font-size:13px;color:var(--text2);line-height:1.55;margin-top:3px">${escHtml(r.content)}</div>
            ${r.user.id === me?.id ? `<button class="btn btn-xs btn-ghost mt-1" style="color:var(--red)" onclick="doDeleteComment(${postId},${r.id})">Delete</button>` : ''}
          </div>
        </div>`;
    });
    html += `</div>`;
  }
  html += `</div></div>`;
  return html;
}

function setReply(commentId, name) {
  replyTo = commentId;
  $('rh-txt').textContent = `↩ Replying to ${name}`;
  $('reply-hint').classList.remove('d-none');
  $('comment-ta').focus();
}
$('cancel-reply').addEventListener('click', () => {
  replyTo = null;
  $('reply-hint').classList.add('d-none');
});

$('send-comment-btn').addEventListener('click', sendComment);
$('comment-ta').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendComment(); }
});

async function sendComment() {
  const content = $('comment-ta').value.trim();
  if (!content || !currentPostId) return;
  try {
    const c = await API.addComment(currentPostId, { content, parentCommentId: replyTo || null });
    const me = API.user();
    $('comment-ta').value = '';
    replyTo = null;
    $('reply-hint').classList.add('d-none');

    // Refresh post modal
    openPost(null, currentPostId);
    // Update comment count in feed card
    const ccSpan = document.querySelector(`.post-card[data-id="${currentPostId}"] .ac-btn:nth-of-type(2) span`);
    if (ccSpan) ccSpan.textContent = parseInt(ccSpan.textContent) + 1;
    showToast('Comment posted!');
  } catch (e) { showToast(e.message, 'error'); }
}

async function doDeleteComment(postId, commentId) {
  if (!confirm('Delete this comment?')) return;
  try {
    await API.deleteComment(postId, commentId);
    openPost(null, currentPostId);
    showToast('Comment deleted.', 'info');
  } catch (e) { showToast(e.message, 'error'); }
}

/* ────────────────────────────────────────────
   PROFILE
──────────────────────────────────────────── */
async function loadProfile() {
  try {
    const [me, posts] = await Promise.all([API.getMe(), API.getMyPosts()]);
    const u = API.user();
    $('prof-av').src   = avUrl(me);
    $('prof-name').textContent   = me.fullName;
    $('prof-handle').textContent = '@' + me.username;
    $('prof-bio').textContent    = me.bio || '';
    $('ps-posts').textContent    = me.postCount;
    $('ps-likes').textContent    = me.likeCount;
    $('ps-views').textContent    = me.viewCount;
    $('ps-comments').textContent = me.commentCount;
    $('ep-av').src  = avUrl(me);
    $('ep-name').value = me.fullName;
    $('ep-bio').value  = me.bio || '';

    const list = $('prof-posts');
    list.innerHTML = '';
    if (!posts.length) {
      list.innerHTML = '<div class="empty-state"><div class="ei">✦</div><p>No posts yet.</p></div>';
    } else {
      posts.forEach(p => list.appendChild(buildPostCard(p)));
    }
  } catch (e) { showToast(e.message, 'error'); }
}

$('edit-prof-btn').addEventListener('click', () => {
  bootstrap.Modal.getOrCreateInstance($('editProfileModal')).show();
});

$('ep-save-btn').addEventListener('click', async () => {
  const fullName = $('ep-name').value.trim();
  const bio      = $('ep-bio').value.trim();
  if (!fullName) return;
  try {
    const u = await API.updateMe({ fullName, bio });
    const stored = API.user();
    stored.fullName = u.fullName; stored.bio = u.bio;
    API.saveSession({ token: API.token(), user: stored });
    $('sb-name').textContent = u.fullName;
    $('sb-av').src = avUrl(u);
    $('compose-av').src = avUrl(u);
    bootstrap.Modal.getInstance($('editProfileModal')).hide();
    loadProfile();
    showToast('Profile updated!');
  } catch (e) { showToast(e.message, 'error'); }
});

$('av-inp').addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file) return;
  const form = new FormData();
  form.append('file', file);
  try {
    const res = await API.uploadAvatar(form);
    const stored = API.user();
    stored.avatarPath = res.avatarPath;
    API.saveSession({ token: API.token(), user: stored });
    $('ep-av').src = res.avatarPath;
    $('sb-av').src = res.avatarPath;
    $('compose-av').src = res.avatarPath;
    $('prof-av').src = res.avatarPath;
    showToast('Avatar updated!');
  } catch (e) { showToast(e.message, 'error'); }
});

/* ────────────────────────────────────────────
   STATS & MEMBERS (right sidebar)
──────────────────────────────────────────── */
async function loadStats() {
  try {
    const me = await API.getMe();
    $('ws-posts').textContent    = me.postCount;
    $('ws-likes').textContent    = me.likeCount;
    $('ws-views').textContent    = me.viewCount;
    $('ws-comments').textContent = me.commentCount;
  } catch {}
}

async function loadMembers() {
  try {
    const users = await API.getAllUsers();
    const me = API.user();
    $('members-list').innerHTML = users.map(u => `
      <div class="member-row">
        <img src="${avUrl(u)}" class="pav pav-xs" alt=""/>
        <div>
          <div style="font-size:13px;font-weight:600;color:var(--text);line-height:1.2">${u.fullName}</div>
          <div style="font-size:11px;color:var(--text3)">@${u.username}</div>
        </div>
        ${u.id === me?.id ? `<span class="ms-auto badge" style="background:#1c183a;color:var(--accent2);font-size:10px">You</span>` : ''}
      </div>`).join('');
  } catch {}
}

/* ────────────────────────────────────────────
   LIGHTBOX
──────────────────────────────────────────── */
function openLightbox(src) {
  $('lb-img').src = src;
  $('lightbox').classList.remove('d-none');
}
$('lb-close').addEventListener('click', () => $('lightbox').classList.add('d-none'));
$('lightbox').addEventListener('click', e => { if (e.target === $('lightbox')) $('lightbox').classList.add('d-none'); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('lightbox').classList.add('d-none'); });

/* ────────────────────────────────────────────
   UTILS
──────────────────────────────────────────── */
function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* ── Auto-init if session exists ── */
if (API.token() && API.user()) {
  showPage('page-login');
  initApp();
} else {
  showPage('page-login');
}
