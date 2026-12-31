/* KOURA site — small progressive enhancements. The site works without this file. */
(function () {
  'use strict';
  var doc = document;

  var y = doc.getElementById('year');
  if (y) { y.textContent = new Date().getFullYear(); }

  var burger = doc.querySelector('.burger');
  if (burger) {
    var close = function () {
      doc.body.classList.remove('menu-open');
      burger.setAttribute('aria-expanded', 'false');
    };
    burger.addEventListener('click', function () {
      var open = doc.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    doc.querySelectorAll('.drawer a').forEach(function (a) { a.addEventListener('click', close); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { close(); } });
  }

  /* Video placeholder: set data-video-url on .vidbox to turn it into a real player. */
  Array.prototype.forEach.call(doc.querySelectorAll('[data-video-url]'), function (box) {
    var url = String(box.getAttribute('data-video-url') || '').trim();
    var frame = box.querySelector('.vidbox__frame');
    if (!url || !frame) { return; }
    var v = doc.createElement('video');
    v.controls = true;
    v.preload = 'metadata';
    v.playsInline = true;
    v.src = url;
    frame.innerHTML = '';
    frame.appendChild(v);
    box.hidden = false;
  });

  /* Copy the visible email address */
  Array.prototype.forEach.call(doc.querySelectorAll('[data-copy]'), function (b) {
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-copy') || '';
      var label = b.textContent;
      var done = function () {
        b.textContent = b.getAttribute('data-copied') || 'Copied';
        b.classList.add('is-done');
        window.setTimeout(function () { b.textContent = label; b.classList.remove('is-done'); }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { selectFallback(); });
      } else { selectFallback(); }
      function selectFallback() {
        var target = b.previousElementSibling || b;
        var r = doc.createRange();
        r.selectNodeContents(target);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(r);
      }
    });
  });

  var items = doc.querySelectorAll('.reveal');
  if (items.length) {
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      items.forEach(function (el) { io.observe(el); });
    }
  }

  var links = Array.prototype.slice.call(doc.querySelectorAll('.nav a[href^="#"]'));
  var pairs = links.map(function (a) {
    var id = a.getAttribute('href').slice(1);
    return { link: a, el: id ? doc.getElementById(id) : null };
  }).filter(function (p) { return p.el; });
  if (pairs.length) {
    var setCurrent = function () {
      var y = window.scrollY + 140;
      var active = pairs[0];
      pairs.forEach(function (p) { if (p.el.offsetTop <= y) { active = p; } });
      pairs.forEach(function (p) {
        if (p === active) { p.link.setAttribute('aria-current', 'page'); }
        else { p.link.removeAttribute('aria-current'); }
      });
    };
    var raf = false;
    window.addEventListener('scroll', function () {
      if (raf) { return; }
      raf = true;
      window.requestAnimationFrame(function () { setCurrent(); raf = false; });
    }, { passive: true });
    setCurrent();
  }
})();

/* Qoura modal, start form and scope summary */
(function () {
  'use strict';
  var doc = document;
  var L = (doc.documentElement.lang || 'en').slice(0, 2) === 'ar' ? 'ar' : 'en';
  var T = {
    en: {
      msgHead: 'Hello KOURA, I would like to start a project.',
      type: 'Project type', size: 'Project size', lang: 'Languages',
      name: 'Name', wa: 'WhatsApp', details: 'Details',
      errName: 'Please write your name.',
      errWa: 'Please write a WhatsApp number we can reach you on.',
      okWa: 'WhatsApp is open with your message ready. Press send there and we reply the same day.',
      okForm: 'Your request is on its way. We reply within one working day.',
      fail: 'The message did not go through. Please send it on WhatsApp instead.',
      waBtn: 'Send on WhatsApp', formBtn: 'Send request'
    },
    ar: {
      msgHead: 'مرحبًا KOURA، أرغب في بدء مشروع.',
      type: 'نوع المشروع', size: 'حجم المشروع', lang: 'اللغات',
      name: 'الاسم', wa: 'واتساب', details: 'التفاصيل',
      errName: 'اكتب اسمك من فضلك.',
      errWa: 'اكتب رقم واتساب يمكننا الوصول إليه من خلاله.',
      okWa: 'فتحنا واتساب ورسالتك جاهزة. اضغط إرسال هناك ونرد عليك في نفس اليوم.',
      okForm: 'طلبك في الطريق إلينا. نرد خلال يوم عمل واحد.',
      fail: 'لم تصل الرسالة. أرسلها على واتساب من فضلك.',
      waBtn: 'أرسل على واتساب', formBtn: 'أرسل الطلب'
    }
  }[L];

  var WHATSAPP = 'https://wa.me/201145237482';

  /* ---- Qoura modal ---- */
  var modal = doc.getElementById('qoura-modal');
  if (modal) {
    var opener = null;
    var lastFocus = null;
    var open = function (trigger) {
      opener = trigger || null;
      lastFocus = doc.activeElement;
      modal.hidden = false;
      doc.body.classList.add('modal-open');
      window.requestAnimationFrame(function () { modal.classList.add('is-open'); });
      var x = modal.querySelector('.modal__x');
      if (x) { x.focus(); }
    };
    var close = function () {
      modal.classList.remove('is-open');
      doc.body.classList.remove('modal-open');
      window.setTimeout(function () { modal.hidden = true; }, 240);
      if (lastFocus && lastFocus.focus) { lastFocus.focus(); }
    };
    var shots = modal.querySelector('.modal__shots');
    var zoom = modal.querySelector('.screen-zoom');
    /* The zoomed image is built here on first use, so the page markup carries no
       <img> with an empty src (an empty src resolves to the page URL). */
    var zoomImage = null;
    var ensureZoomImage = function () {
      if (!zoom) { return null; }
      if (!zoomImage) {
        zoomImage = doc.createElement('img');
        zoomImage.className = 'screen-zoom__img';
        zoomImage.alt = '';
        zoom.appendChild(zoomImage);
      }
      return zoomImage;
    };
    var updateShots = function () {
      if (!shots) { return; }
      var available = false;
      Array.prototype.forEach.call(shots.querySelectorAll('.shot img'), function (img) {
        var button = img.closest('.shot');
        if (img.naturalWidth > 0) { button.hidden = false; available = true; }
        else { button.hidden = true; }
      });
      shots.hidden = !available;
    };
    if (shots) {
      Array.prototype.forEach.call(shots.querySelectorAll('.shot img'), function (img) {
        img.addEventListener('load', updateShots);
        img.addEventListener('error', updateShots);
        if (img.complete) { updateShots(); }
        img.closest('.shot').addEventListener('click', function () {
          if (!zoom || !img.naturalWidth) { return; }
          var z = ensureZoomImage();
          if (!z) { return; }
          z.src = img.currentSrc || img.src;
          z.alt = img.alt;
          zoom.showModal();
        });
      });
    }
    if (zoom) {
      var zoomClose = zoom.querySelector('.screen-zoom__close');
      if (zoomClose) { zoomClose.addEventListener('click', function () { zoom.close(); }); }
      zoom.addEventListener('click', function (e) { if (e.target === zoom) { zoom.close(); } });
      zoom.addEventListener('close', function () { if (zoomImage) { zoomImage.removeAttribute('src'); } });
    }
    Array.prototype.forEach.call(doc.querySelectorAll('[data-modal]'), function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        open(a);
      });
    });
    Array.prototype.forEach.call(modal.querySelectorAll('[data-close]'), function (el) {
      el.addEventListener('click', close);
    });
    doc.addEventListener('keydown', function (e) {
      if (modal.hidden || (zoom && zoom.open)) { return; }
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') { return; }
      var f = modal.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])');
      if (!f.length) { return; }
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---- start form + scope summary ---- */
  var form = doc.getElementById('start-form');
  if (!form) { return; }

  var val = function (id) { var el = doc.getElementById(id); return el ? String(el.value || '').trim() : ''; };
  var optText = function (id) {
    var el = doc.getElementById(id);
    return el && el.selectedIndex >= 0 ? String(el.options[el.selectedIndex].value) : '';
  };
  var optShort = function (id) {
    var el = doc.getElementById(id);
    if (!el || el.selectedIndex < 0) { return ''; }
    return el.options[el.selectedIndex].getAttribute('data-short') || el.options[el.selectedIndex].value;
  };

  var summary = function () {
    var line = doc.getElementById('est-line');
    if (!line) { return; }
    var parts = [optText('pf-type'), optShort('pf-size'), optShort('pf-lang')].filter(Boolean);
    line.textContent = parts.join(' · ');
  };
  /* Starting prices: one data-price per size option, one label on the select.
     EDIT: fill the three data-price values in the HTML, then set this to true.
     While it is false nothing placeholder is written into the page. */
  var SHOW_STARTING_PRICES = false;
  var sizeSel = doc.getElementById('pf-size');
  if (sizeSel && SHOW_STARTING_PRICES) {
    var priceLabel = sizeSel.getAttribute('data-price-label') || 'from EGP {p}';
    Array.prototype.forEach.call(sizeSel.options, function (o) {
      var p = o.getAttribute('data-price');
      if (!p || o.getAttribute('data-priced') === '1') { return; }
      o.textContent = priceLabel.replace('{p}', p) + ' · ' + o.textContent;
      o.setAttribute('data-priced', '1');
    });
  }

  ['pf-type', 'pf-size', 'pf-lang'].forEach(function (id) {
    var el = doc.getElementById(id);
    if (el) { el.addEventListener('change', summary); }
  });
  summary();

  /* "Request a quote" under a service: jump to the form with that type selected */
  var pickType = function (key) {
    var sel = doc.getElementById('pf-type');
    if (!sel || !key) { return null; }
    Array.prototype.forEach.call(sel.options, function (o) {
      if (o.value === key || o.getAttribute('data-quote') === key) { sel.value = o.value; }
    });
    summary();
    return sel;
  };
  Array.prototype.forEach.call(doc.querySelectorAll('[data-quote]'), function (el) {
    el.addEventListener('click', function () {
      var sel = pickType(el.getAttribute('data-quote'));
      if (!sel) { return; }
      window.setTimeout(function () {
        try { sel.focus({ preventScroll: true }); } catch (err) { sel.focus(); }
      }, 420);
    });
  });

  var normPhone = function (v) {
    var d = String(v || '').replace(/[^\d+]/g, '');
    if (d.charAt(0) === '+') { d = '+' + d.slice(1).replace(/\D/g, ''); }
    else { d = d.replace(/\D/g, ''); }
    if (d.indexOf('00') === 0) { d = '+' + d.slice(2); }
    if (d.charAt(0) === '+') { return d; }
    if (/^0\d+$/.test(d)) { return '+20' + d.slice(1); }
    if (/^1\d{9}$/.test(d)) { return '+20' + d; }
    return d;
  };
  var phoneOk = function (v) {
    var d = normPhone(v).replace(/\D/g, '');
    return d.length >= 10 && d.length <= 15;
  };

  var buildMessage = function () {
    var lines = [T.msgHead, ''];
    lines.push(T.type + ': ' + optText('pf-type'));
    lines.push(T.size + ': ' + optText('pf-size'));
    lines.push(T.lang + ': ' + optText('pf-lang'));
    var n = val('pf-name'), w = normPhone(val('pf-wa')), d = val('pf-details');
    if (n) { lines.push(T.name + ': ' + n); }
    if (w) { lines.push(T.wa + ': ' + w); }
    if (d) { lines.push(T.details + ': ' + d); }
    return lines.join('\n');
  };

  var sendRequest = function () {
    var err = doc.getElementById('pf-err');
    var ok = doc.getElementById('pf-ok');
    if (err) { err.textContent = ''; }
    if (ok) { ok.hidden = true; ok.textContent = ''; }

    var nameEl = doc.getElementById('pf-name');
    var waEl = doc.getElementById('pf-wa');
    if (val('pf-name').length < 2) {
      if (err) { err.textContent = T.errName; }
      if (nameEl) { nameEl.focus(); }
      return;
    }
    if (!phoneOk(val('pf-wa'))) {
      if (err) { err.textContent = T.errWa; }
      if (waEl) { waEl.focus(); }
      return;
    }

    var payload = {
      name: val('pf-name'),
      whatsapp: normPhone(val('pf-wa')),
      project_type: optText('pf-type'),
      project_size: optText('pf-size'),
      languages: optText('pf-lang'),
      details: val('pf-details'),
      locale: L,
      page_url: window.location.pathname,
      website: val('pf-hp') || (form.querySelector('.hp') ? String(form.querySelector('.hp').value || '') : '')
    };

    if (submitBtn) { submitBtn.setAttribute('aria-busy', 'true'); }
    /* Save the inquiry to Cloudflare D1 when the API is active; never block WhatsApp. */
    if (window.fetch) {
      fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(function () {}).finally(function () {
        if (submitBtn) { submitBtn.removeAttribute('aria-busy'); }
      });
    } else if (submitBtn) {
      submitBtn.removeAttribute('aria-busy');
    }

    var url = WHATSAPP + '?text=' + encodeURIComponent(buildMessage());
    var win = window.open(url, '_blank');
    if (win) {
      try { win.opener = null; } catch (err) {}
      if (ok) { ok.textContent = T.okWa; ok.hidden = false; }
      return;
    }
    window.location.href = url;
  };

  var submitBtn = doc.getElementById('pf-submit');
  if (submitBtn) {
    submitBtn.addEventListener('click', function (e) {
      e.preventDefault();
      sendRequest();
    });
  }
  form.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
      e.preventDefault();
      sendRequest();
    }
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    sendRequest();
  });
})();
