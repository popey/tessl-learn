(function () {
  'use strict';

  var KEY = 'tessl-learn-progress';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}'); }
    catch (e) { return {}; }
  }

  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); }
    catch (e) { /* storage unavailable */ }
  }

  function icon(state) {
    if (state === 'complete') return '✓';
    if (state === 'started')  return '◑';
    return '';
  }

  function colour(state) {
    if (state === 'complete') return '#04dd7c';
    if (state === 'started')  return '#a1a1aa';
    return '';
  }

  function updateSidebar() {
    var data = load();
    document.querySelectorAll('.mod-status').forEach(function (el) {
      var id = el.id.replace('status-', '');
      var state = data[id];
      el.textContent = icon(state);
      el.style.color  = colour(state);
    });
  }

  function updateCards() {
    var data = load();
    document.querySelectorAll('.card-status').forEach(function (el) {
      var card = el.closest('.module-card');
      if (!card) return;
      var id = card.dataset.module;
      var state = data[id];
      el.textContent = icon(state);
      el.style.color  = colour(state);
    });
  }

  function markStarted(id) {
    var data = load();
    if (!data[id]) { data[id] = 'started'; save(data); }
  }

  function markComplete(id) {
    var data = load();
    data[id] = 'complete';
    save(data);
    updateSidebar();
    updateCards();
    var btn   = document.getElementById('complete-btn');
    var check = document.getElementById('complete-check');
    if (btn)   { btn.style.display = 'none'; }
    if (check) { check.style.display = 'inline'; }
  }

  function initCompletionButton() {
    var btn = document.getElementById('complete-btn');
    if (!btn) return;
    var id = btn.dataset.module;
    var data = load();
    if (data[id] === 'complete') {
      btn.style.display = 'none';
      var check = document.getElementById('complete-check');
      if (check) check.style.display = 'inline';
    }
    btn.addEventListener('click', function () { markComplete(id); });
  }

  function initMarkStarted() {
    var active = document.querySelector('.nav-module.active');
    if (active && active.dataset.module) {
      markStarted(active.dataset.module);
    }
  }

  function initMobileNav() {
    var burger  = document.getElementById('burger');
    var sidebar = document.getElementById('sidebar');
    if (!burger || !sidebar) return;
    burger.addEventListener('click', function (e) {
      e.stopPropagation();
      sidebar.classList.toggle('open');
    });
    document.addEventListener('click', function (e) {
      if (sidebar.classList.contains('open') &&
          !sidebar.contains(e.target) &&
          !burger.contains(e.target)) {
        sidebar.classList.remove('open');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    updateSidebar();
    updateCards();
    initCompletionButton();
    initMarkStarted();
    initMobileNav();
  });
}());
