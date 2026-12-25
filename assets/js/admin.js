(function () {
  'use strict';

  var STATUS_LABEL = {
    new: 'جديد',
    contacted: 'قيد المتابعة',
    won: 'تم الاتفاق',
    archived: 'مؤرشف',
  };

  var POST_LABEL = {
    draft: 'مسودة',
    published: 'منشور',
  };

  var state = {
    user: null,
    activeTab: 'overview',
    inquiries: [],
    posts: [],
    settings: {},
  };

  var $ = function (id) { return document.getElementById(id); };

  function escapeHtml(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(iso) {
    if (!iso) return '—';
    return String(iso).slice(0, 16).replace('T', ' ');
  }

  var toastTimer = null;
  function toast(msg, isError) {
    var el = $('toast');
    el.textContent = msg;
    el.className = 'toast' + (isError ? ' toast--error' : '');
    el.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.hidden = true; }, 3200);
  }

  function showAuthError(msg) {
    var el = $('auth-error');
    if (!msg) { el.hidden = true; el.textContent = ''; return; }
    el.textContent = msg;
    el.hidden = false;
  }

  async function api(url, opts) {
    var res = await fetch(url, {
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      ...opts,
    });
    var data = {};
    try { data = await res.json(); } catch {}
    if (!res.ok) {
      var err = new Error(data.error || ('HTTP ' + res.status));
      err.status = res.status;
      throw err;
    }
    return data;
  }

  /* Sidebar drawer on mobile */
  function setSidebarOpen(open) {
    $('sidebar').classList.toggle('is-open', open);
    $('sidebar-backdrop').hidden = !open;
    $('menu-toggle').setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  $('menu-toggle').addEventListener('click', function () {
    setSidebarOpen(!$('sidebar').classList.contains('is-open'));
  });
  $('sidebar-close').addEventListener('click', function () { setSidebarOpen(false); });
  $('sidebar-backdrop').addEventListener('click', function () { setSidebarOpen(false); });

  /* Tab navigation */
  var TAB_TITLES = {
    overview: 'نظرة عامة',
    inquiries: 'طلبات العملاء',
    posts: 'مقالات المدونة',
    settings: 'إعدادات الموقع',
  };

  function switchTab(tab) {
    state.activeTab = tab;
    $('page-title').textContent = TAB_TITLES[tab] || 'لوحة التحكم';
    document.querySelectorAll('.nav-item').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-tab') === tab);
    });
    document.querySelectorAll('.tab-panel').forEach(function (sec) {
      sec.hidden = sec.id !== 'tab-' + tab;
    });
    setSidebarOpen(false);
    refreshCurrentTab();
  }

  document.querySelectorAll('[data-tab]').forEach(function (btn) {
    btn.addEventListener('click', function () { switchTab(btn.getAttribute('data-tab')); });
  });
  document.querySelectorAll('[data-goto]').forEach(function (btn) {
    btn.addEventListener('click', function () { switchTab(btn.getAttribute('data-goto')); });
  });

  /* Rendering */
  function statusPill(status) {
    var cls = status === 'new' ? 'pill--new' : status === 'won' ? 'pill--ok' : status === 'contacted' ? 'pill--warn' : 'pill--muted';
    return '<span class="pill ' + cls + '">' + escapeHtml(STATUS_LABEL[status] || status) + '</span>';
  }

  function renderOverview(data) {
    var s = data.stats || {};
    $('kpi-total').textContent = String(s.totalInquiries || 0);
    $('kpi-new').textContent = String(s.newInquiries || 0);
    $('kpi-published').textContent = String(s.publishedPosts || 0);
    $('kpi-drafts').textContent = String(s.draftPosts || 0);

    var badge = $('nav-new-badge');
    if ((s.newInquiries || 0) > 0) {
      badge.textContent = String(s.newInquiries);
      badge.hidden = false;
    } else {
      badge.hidden = true;
    }

    var recent = data.recentInquiries || [];
    $('recent-inquiries').innerHTML = recent.length
      ? recent.map(function (item) {
          return '<div class="mini-row">'
            + '<div class="mini-row__main"><strong>' + escapeHtml(item.name) + '</strong>'
            + '<small>' + escapeHtml(item.project_type || 'استفسار عام') + ' · ' + escapeHtml(formatDate(item.created_at)) + '</small></div>'
            + statusPill(item.status)
            + '</div>';
        }).join('')
      : '<p class="empty">لا توجد طلبات بعد.</p>';

    var logs = data.recentLogs || [];
    $('recent-logs').innerHTML = logs.length
      ? logs.map(function (l) {
          return '<div class="mini-row">'
            + '<div class="mini-row__main"><strong>' + escapeHtml(l.action + ' · ' + l.entity) + '</strong>'
            + '<small>' + escapeHtml(l.detail || '—') + '</small></div>'
            + '<small>' + escapeHtml(formatDate(l.created_at)) + '</small>'
            + '</div>';
        }).join('')
      : '<p class="empty">لا يوجد نشاط مسجل بعد.</p>';
  }

  function renderInquiries() {
    var box = $('inquiries-list');
    if (!state.inquiries.length) {
      box.innerHTML = '<p class="empty">لا توجد طلبات مطابقة للبحث الحالي.</p>';
      return;
    }
    box.innerHTML = state.inquiries.map(function (inq) {
      var waDigits = String(inq.whatsapp || '').replace(/\D/g, '');
      var waHref = waDigits ? 'https://wa.me/' + waDigits : '#';
      return '<article class="inq-card" data-id="' + inq.id + '">'
        + '<div class="inq-card__top">'
        + '<h3>' + escapeHtml(inq.name) + '</h3>'
        + statusPill(inq.status)
        + '</div>'
        + '<div class="meta-row">'
        + '<span>واتساب: <strong dir="ltr">' + escapeHtml(inq.whatsapp) + '</strong></span>'
        + '<span>النوع: <strong>' + escapeHtml(inq.project_type || '—') + '</strong></span>'
        + '<span>الحجم: <strong>' + escapeHtml(inq.project_size || '—') + '</strong></span>'
        + '<span>اللغات: <strong>' + escapeHtml(inq.languages || '—') + '</strong></span>'
        + '<span>التاريخ: <strong>' + escapeHtml(formatDate(inq.created_at)) + '</strong></span>'
        + '</div>'
        + (inq.details ? '<p class="inq-details">' + escapeHtml(inq.details) + '</p>' : '')
        + '<div class="inq-controls">'
        + '<select class="input input--select js-inq-status" aria-label="حالة الطلب">'
        + ['new', 'contacted', 'won', 'archived'].map(function (st) {
            return '<option value="' + st + '"' + (inq.status === st ? ' selected' : '') + '>' + STATUS_LABEL[st] + '</option>';
          }).join('')
        + '</select>'
        + '<input class="input js-inq-notes" type="text" placeholder="ملاحظة داخلية..." value="' + escapeHtml(inq.notes || '') + '">'
        + '<div class="inq-actions">'
        + '<button class="btn btn--primary btn--sm js-inq-save" type="button">حفظ</button>'
        + (waDigits ? '<a class="btn btn--ghost btn--sm" href="' + waHref + '" target="_blank" rel="noopener">واتساب</a>' : '')
        + '<button class="btn btn--danger btn--sm js-inq-del" type="button">حذف</button>'
        + '</div>'
        + '</div>'
        + '</article>';
    }).join('');
  }

  function renderPosts() {
    var box = $('posts-list');
    if (!state.posts.length) {
      box.innerHTML = '<p class="empty">لا توجد مقالات بعد.</p>';
      return;
    }
    box.innerHTML = state.posts.map(function (p) {
      return '<article class="post-card" data-id="' + p.id + '">'
        + '<div class="post-card__top">'
        + '<h3>' + escapeHtml(p.title_ar) + '</h3>'
        + '<span class="pill ' + (p.status === 'published' ? 'pill--ok' : 'pill--warn') + '">' + escapeHtml(POST_LABEL[p.status] || p.status) + '</span>'
        + '</div>'
        + '<div class="meta-row">'
        + '<span>Slug: <strong dir="ltr">' + escapeHtml(p.slug) + '</strong></span>'
        + (p.published_at ? '<span>تاريخ النشر: <strong>' + escapeHtml(p.published_at) + '</strong></span>' : '')
        + '</div>'
        + (p.excerpt_ar ? '<p class="inq-details">' + escapeHtml(p.excerpt_ar) + '</p>' : '')
        + '<div class="post-actions">'
        + '<button class="btn btn--ghost btn--sm js-post-edit" type="button">تعديل</button>'
        + '<button class="btn btn--danger btn--sm js-post-del" type="button">حذف</button>'
        + '</div>'
        + '</article>';
    }).join('');
  }

  function fillSettings(s) {
    $('set-whatsapp').value = s.whatsapp || '';
    $('set-phone').value = s.phone_display || '';
    $('set-email').value = s.email || '';
    $('set-prices').value = s.show_starting_prices === 'true' ? 'true' : 'false';
    $('set-loc-ar').value = s.location_ar || '';
    $('set-loc-en').value = s.location_en || '';
    $('set-ann-ar').value = s.announcement_ar || '';
    $('set-ann-en').value = s.announcement_en || '';
  }

  /* Data loaders */
  async function loadOverview() {
    var data = await api('/api/admin/overview');
    renderOverview(data);
  }

  async function loadInquiries() {
    var params = new URLSearchParams();
    var q = $('inq-search').value.trim();
    var st = $('inq-filter').value;
    if (q) params.set('q', q);
    if (st) params.set('status', st);
    var data = await api('/api/admin/inquiries' + (params.toString() ? '?' + params.toString() : ''));
    state.inquiries = data.inquiries || [];
    renderInquiries();
  }

  async function loadPosts() {
    var data = await api('/api/admin/posts');
    state.posts = data.posts || [];
    renderPosts();
  }

  async function loadSettings() {
    var data = await api('/api/admin/settings');
    state.settings = data.settings || {};
    fillSettings(state.settings);
  }

  async function refreshCurrentTab() {
    try {
      if (state.activeTab === 'overview') await loadOverview();
      else if (state.activeTab === 'inquiries') await loadInquiries();
      else if (state.activeTab === 'posts') await loadPosts();
      else if (state.activeTab === 'settings') await loadSettings();
    } catch (err) {
      if (err.status === 401) {
        showAuthScreen(false);
        return;
      }
      toast(err.message || 'تعذّر تحميل البيانات', true);
    }
  }

  $('refresh-btn').addEventListener('click', refreshCurrentTab);

  /* Inquiry actions */
  $('inquiries-list').addEventListener('click', async function (e) {
    var card = e.target.closest('.inq-card');
    if (!card) return;
    var id = card.getAttribute('data-id');
    if (e.target.classList.contains('js-inq-save')) {
      try {
        await api('/api/admin/inquiries/' + id, {
          method: 'PATCH',
          body: JSON.stringify({
            status: card.querySelector('.js-inq-status').value,
            notes: card.querySelector('.js-inq-notes').value,
          }),
        });
        toast('تم تحديث الطلب بنجاح');
        await loadInquiries();
        loadOverview().catch(function () {});
      } catch (err) {
        toast(err.message, true);
      }
    } else if (e.target.classList.contains('js-inq-del')) {
      if (!window.confirm('هل أنت متأكد من حذف هذا الطلب؟')) return;
      try {
        await api('/api/admin/inquiries/' + id, { method: 'DELETE' });
        toast('تم حذف الطلب');
        await loadInquiries();
      } catch (err) {
        toast(err.message, true);
      }
    }
  });

  var searchTimer = null;
  $('inq-search').addEventListener('input', function () {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(loadInquiries, 260);
  });
  $('inq-filter').addEventListener('change', loadInquiries);

  $('export-csv-btn').addEventListener('click', function () {
    if (!state.inquiries.length) { toast('لا توجد طلبات للتصدير', true); return; }
    var cols = ['id', 'name', 'whatsapp', 'project_type', 'project_size', 'languages', 'status', 'details', 'notes', 'created_at'];
    var rows = [cols.join(',')].concat(state.inquiries.map(function (row) {
      return cols.map(function (c) {
        var v = String(row[c] ?? '').replace(/"/g, '""');
        return '"' + v + '"';
      }).join(',');
    }));
    var blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'koura-inquiries.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  });

  /* Post form & actions */
  function resetPostForm() {
    $('post-id').value = '';
    $('post-title-ar').value = '';
    $('post-slug').value = '';
    $('post-title-en').value = '';
    $('post-excerpt-ar').value = '';
    $('post-excerpt-en').value = '';
    $('post-status').value = 'draft';
    $('post-form-title').textContent = 'إضافة مقال جديد';
    $('post-reset-btn').hidden = true;
  }

  $('post-reset-btn').addEventListener('click', resetPostForm);

  $('post-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    var id = $('post-id').value;
    var payload = {
      title_ar: $('post-title-ar').value.trim(),
      slug: $('post-slug').value.trim(),
      title_en: $('post-title-en').value.trim(),
      excerpt_ar: $('post-excerpt-ar').value.trim(),
      excerpt_en: $('post-excerpt-en').value.trim(),
      status: $('post-status').value,
    };
    try {
      await api(id ? '/api/admin/posts/' + id : '/api/admin/posts', {
        method: id ? 'PATCH' : 'POST',
        body: JSON.stringify(payload),
      });
      toast(id ? 'تم تحديث المقال' : 'تمت إضافة المقال');
      resetPostForm();
      await loadPosts();
    } catch (err) {
      toast(err.message, true);
    }
  });

  $('posts-list').addEventListener('click', async function (e) {
    var card = e.target.closest('.post-card');
    if (!card) return;
    var id = Number(card.getAttribute('data-id'));
    if (e.target.classList.contains('js-post-edit')) {
      var post = state.posts.find(function (p) { return p.id === id; });
      if (!post) return;
      $('post-id').value = String(post.id);
      $('post-title-ar').value = post.title_ar || '';
      $('post-slug').value = post.slug || '';
      $('post-title-en').value = post.title_en || '';
      $('post-excerpt-ar').value = post.excerpt_ar || '';
      $('post-excerpt-en').value = post.excerpt_en || '';
      $('post-status').value = post.status || 'draft';
      $('post-form-title').textContent = 'تعديل المقال: ' + post.slug;
      $('post-reset-btn').hidden = false;
      $('post-title-ar').focus();
    } else if (e.target.classList.contains('js-post-del')) {
      if (!window.confirm('حذف هذا المقال من قاعدة البيانات؟')) return;
      try {
        await api('/api/admin/posts/' + id, { method: 'DELETE' });
        toast('تم حذف المقال');
        await loadPosts();
      } catch (err) {
        toast(err.message, true);
      }
    }
  });

  /* Settings form */
  $('settings-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    try {
      await api('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          settings: {
            whatsapp: $('set-whatsapp').value.trim(),
            phone_display: $('set-phone').value.trim(),
            email: $('set-email').value.trim(),
            show_starting_prices: $('set-prices').value,
            location_ar: $('set-loc-ar').value.trim(),
            location_en: $('set-loc-en').value.trim(),
            announcement_ar: $('set-ann-ar').value.trim(),
            announcement_en: $('set-ann-en').value.trim(),
          },
        }),
      });
      toast('تم حفظ إعدادات الموقع في D1');
    } catch (err) {
      toast(err.message, true);
    }
  });

  /* Auth UI switching */
  function showAuthScreen(needsSetup) {
    state.user = null;
    $('app-shell').hidden = true;
    $('auth-screen').hidden = false;
    $('login-form').hidden = !!needsSetup;
    $('setup-form').hidden = !needsSetup;
  }

  function showApp(user) {
    state.user = user;
    $('user-name').textContent = user.name || 'Admin';
    $('user-email').textContent = user.email || '';
    $('auth-screen').hidden = true;
    $('app-shell').hidden = false;
    switchTab('overview');
  }

  $('login-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    showAuthError('');
    var fd = new FormData(e.target);
    try {
      var data = await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: fd.get('email'), password: fd.get('password') }),
      });
      showApp(data.user);
    } catch (err) {
      showAuthError(err.message);
    }
  });

  $('setup-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    showAuthError('');
    var fd = new FormData(e.target);
    try {
      var data = await api('/api/auth/setup', {
        method: 'POST',
        body: JSON.stringify({
          name: fd.get('name'),
          email: fd.get('email'),
          password: fd.get('password'),
        }),
      });
      toast('تم إنشاء حساب الأدمن الأول');
      showApp(data.user);
    } catch (err) {
      showAuthError(err.message);
    }
  });

  $('logout-btn').addEventListener('click', async function () {
    try { await api('/api/auth/logout', { method: 'POST' }); } catch {}
    showAuthScreen(false);
  });

  /* Boot */
  async function boot() {
    var pill = $('health-pill');
    try {
      var health = await api('/api/health');
      if (!health.dbBound) {
        $('db-warning').hidden = false;
        pill.textContent = 'D1 غير مربوط';
        pill.className = 'pill pill--warn';
        showAuthScreen(false);
        return;
      }
      pill.textContent = 'D1 متصل';
      pill.className = 'pill pill--ok';
      var me = await api('/api/auth/me');
      if (me.authenticated && me.user) {
        showApp(me.user);
      } else {
        showAuthScreen(!!me.needsSetup);
      }
    } catch {
      $('db-warning').hidden = false;
      pill.textContent = 'وضع المعاينة المحلية';
      pill.className = 'pill pill--warn';
      showAuthScreen(false);
    }
  }

  boot();
})();
