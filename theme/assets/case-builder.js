/* غلاف — case builder (vanilla JS, Shopify AJAX cart) */
(function () {
  var root = document.querySelector('[data-builder]');
  if (!root) return;

  var panel = root.querySelector('[data-panel]');
  var letter = root.querySelector('[data-letter]');
  var word = root.querySelector('[data-word]');
  var totalEl = root.querySelector('[data-total]');
  var caseEl = root.querySelector('[data-case]');
  var sheet = root.querySelector('[data-sheet]');

  var state = { price: Number(totalEl.textContent) || 0, base: Number(totalEl.textContent) || 0, patches: [] };

  function setTotal() {
    var sum = state.base + state.patches.reduce(function (n, p) { return n + p.price }, 0);
    totalEl.textContent = Math.round(sum);
  }

  // تبديل اللون
  root.querySelectorAll('[data-color]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      root.querySelectorAll('[data-color]').forEach(function (b) { b.classList.remove('on') });
      btn.classList.add('on');
      panel.style.background = btn.dataset.panel;
      letter.textContent = btn.dataset.letter;
      word.textContent = btn.dataset.name;
      state.base = Number(btn.dataset.price) || state.base;
      setTotal();
    });
  });

  // ميلان الكفر مع السحب
  if (caseEl) {
    var tilt = null;
    caseEl.addEventListener('pointerdown', function (e) { tilt = { x: e.clientX, y: e.clientY } });
    caseEl.addEventListener('pointermove', function (e) {
      if (!tilt) return;
      var dx = e.clientX - tilt.x, dy = e.clientY - tilt.y;
      caseEl.style.transform = 'perspective(1200px) rotateX(' + Math.max(-9, Math.min(9, -dy / 16)) + 'deg) rotateY(' + Math.max(-15, Math.min(15, dx / 11)) + 'deg)';
    });
    ['pointerup', 'pointerleave'].forEach(function (ev) {
      caseEl.addEventListener(ev, function () { tilt = null; caseEl.style.transform = '' });
    });
  }

  // شيت الباتشات
  function openSheet() { if (sheet) { sheet.hidden = false; document.body.style.overflow = 'hidden' } }
  function closeSheet() { if (sheet) { sheet.hidden = true; document.body.style.overflow = '' } }
  root.querySelector('[data-open-patches]').addEventListener('click', openSheet);
  root.querySelectorAll('[data-close-sheet]').forEach(function (b) { b.addEventListener('click', closeSheet) });

  root.querySelectorAll('[data-patch]').forEach(function (tile) {
    tile.addEventListener('click', function () {
      var id = tile.dataset.id;
      var idx = state.patches.findIndex(function (p) { return p.id === id });
      if (idx > -1) {
        state.patches.splice(idx, 1);
        tile.classList.remove('on');
        var el = caseEl.querySelector('[data-placed="' + id + '"]');
        if (el) el.remove();
      } else {
        if (state.patches.length >= 5) return;
        var p = { id: id, name: tile.dataset.name, price: Number(tile.dataset.price) || 0 };
        state.patches.push(p);
        tile.classList.add('on');
        var img = tile.querySelector('img');
        var dot = document.createElement('div');
        dot.setAttribute('data-placed', id);
        dot.className = 'placed-patch';
        dot.style.cssText = 'position:absolute;width:56px;height:56px;left:' + (34 + state.patches.length * 12) + '%;top:' + (34 + state.patches.length * 9) + '%;transform:translate(-50%,-50%);background-size:contain;background-repeat:no-repeat;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))';
        if (img) dot.style.backgroundImage = 'url(' + img.src + ')';
        caseEl.appendChild(dot);
      }
      setTotal();
    });
  });

  // إضافة للسلة عبر Shopify AJAX
  var addBtn = root.querySelector('[data-add-to-cart]');
  if (addBtn) {
    addBtn.addEventListener('click', function () {
      var active = root.querySelector('[data-color].on');
      var form = new FormData();
      if (!active || !active.dataset.variant) { window.location.href = '/collections/cases'; return }
      form.append('id', active.dataset.variant);
      form.append('quantity', 1);
      state.patches.forEach(function (p, i) {
        form.append('items[' + (i + 1) + '][id]', p.id);
        form.append('items[' + (i + 1) + '][quantity]', 1);
      });
      fetch('/cart/add.js', { method: 'POST', body: form })
        .then(function () { window.location.href = '/cart' })
        .catch(function () { window.location.href = '/cart' });
    });
  }
})();
