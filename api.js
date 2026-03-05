/* ═══════════════════════════════════════════════
   api.js  —  AJAX wrapper using Fetch + JWT
═══════════════════════════════════════════════ */
const API = (() => {
  const base = '/api';

  function token()  { return localStorage.getItem('sx_token'); }
  function user()   { return JSON.parse(localStorage.getItem('sx_user') || 'null'); }
  function saveSession(data) {
    localStorage.setItem('sx_token', data.token);
    localStorage.setItem('sx_user', JSON.stringify(data.user));
  }
  function clearSession() {
    localStorage.removeItem('sx_token');
    localStorage.removeItem('sx_user');
  }

  function headers(isForm) {
    const h = {};
    if (token()) h['Authorization'] = 'Bearer ' + token();
    if (!isForm)  h['Content-Type'] = 'application/json';
    return h;
  }

  async function req(method, path, body, isForm) {
    const opts = { method, headers: headers(isForm) };
    if (body) opts.body = isForm ? body : JSON.stringify(body);
    const res = await fetch(base + path, opts);
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.message || `HTTP ${res.status}`);
    return json;
  }

  return {
    // ── Auth
    login:   dto  => req('POST', '/auth/login',          dto),
    register:dto  => req('POST', '/auth/register',       dto),
    forgot:  dto  => req('POST', '/auth/forgot-password',dto),
    reset:   dto  => req('POST', '/auth/reset-password', dto),

    // ── Posts
    getFeed:      (page, size) => req('GET', `/posts?page=${page}&size=${size||10}`),
    getPost:      id           => req('GET', `/posts/${id}`),
    createPost:   form         => req('POST',`/posts`, form, true),
    updatePost:   (id, body)   => req('PUT', `/posts/${id}`, body),
    deletePost:   id           => req('DELETE', `/posts/${id}`),
    toggleLike:   id           => req('POST', `/posts/${id}/like`),
    getComments:  id           => req('GET',  `/posts/${id}/comments`),
    addComment:   (id, body)   => req('POST', `/posts/${id}/comments`, body),
    deleteComment:(pid, cid)   => req('DELETE',`/posts/${pid}/comments/${cid}`),

    // ── Users
    getMe:       () => req('GET', '/users/me'),
    updateMe:    dto => req('PUT', '/users/me', dto),
    uploadAvatar:form => req('POST','/users/me/avatar', form, true),
    getMyPosts:  () => req('GET', '/users/me/posts'),
    getAllUsers: () => req('GET', '/users/all'),

    // ── Session helpers
    saveSession, clearSession, token, user
  };
})();
