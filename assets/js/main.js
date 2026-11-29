/* GRAIN & FORM — static site interactions */
(function () {
  'use strict';

  var CONTACT_EMAIL = 'hello@grainandform.studio'; // Replace with the studio's real inbox before launch.

  function setCanonical() {
    var url = window.location.href.split('#')[0];
    var canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.href = url;
    var og = document.querySelector('meta[property="og:url"]');
    if (og) og.setAttribute('content', url);
  }

  function initNav() {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.querySelector('.nav');
    if (toggle && nav) {
      toggle.addEventListener('click', function () {
        var open = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(open));
      });
      nav.addEventListener('click', function (e) {
        if (e.target.tagName === 'A') {
          nav.classList.remove('is-open');
          toggle.setAttribute('aria-expanded', 'false');
        }
      });
    }
    var current = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav a').forEach(function (link) {
      var href = link.getAttribute('href');
      if (href === current || (current === '' && href === 'index.html')) {
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { observer.observe(el); });
  }

  function initTicker() {
    var track = document.querySelector('.ticker-track');
    if (track && !track.dataset.doubled) {
      track.innerHTML += track.innerHTML;
      track.dataset.doubled = 'true';
    }
  }

  function initFilters() {
    var chips = document.querySelectorAll('.filter-chip');
    var products = document.querySelectorAll('.product-card[data-category]');
    var note = document.querySelector('.result-note');
    if (!chips.length || !products.length) return;
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var filter = chip.getAttribute('data-filter');
        chips.forEach(function (c) { c.classList.toggle('is-active', c === chip); });
        var count = 0;
        products.forEach(function (card) {
          var show = filter === 'all' || card.getAttribute('data-category') === filter;
          card.classList.toggle('is-hidden', !show);
          if (show) count++;
        });
        if (note) {
          note.textContent = 'Showing ' + count + (count === 1 ? ' mold' : ' molds') +
            (filter === 'all' ? ' / all collections' : ' / ' + chip.textContent.toLowerCase());
        }
      });
    });
  }

  function initForms() {
    document.querySelectorAll('form[data-mailto-form]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var subject = form.getAttribute('data-subject') || 'Website inquiry';
        var lines = [];
        var fields = form.querySelectorAll('input, select, textarea');
        fields.forEach(function (field) {
          if (!field.name) return;
          var label = field.getAttribute('data-label') || field.name;
          lines.push(label + ': ' + (field.value.trim() || '—'));
        });
        lines.push('', 'Sent from the GRAIN & FORM website.');
        var mailto = 'mailto:' + CONTACT_EMAIL +
          '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(lines.join('\n'));
        var status = form.querySelector('.form-status');
        if (status) status.textContent = 'Opening your email app… if nothing happens, write to ' + CONTACT_EMAIL;
        window.location.href = mailto;
      });
    });
  }

  function initYear() {
    var year = document.querySelector('[data-year]');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  setCanonical();
  initNav();
  initReveal();
  initTicker();
  initFilters();
  initForms();
  initYear();
})();
