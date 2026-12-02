// Agrandir les wireframes et rendus finaux : clic (ou Entrée) sur une image ouvre une visionneuse plein écran
(function () {
  var frames = [];
  document.querySelectorAll('.st-wf').forEach(function (fig) {
    var cap = fig.querySelector('figcaption strong');
    var title = cap ? cap.textContent.trim() : '';
    var cols = fig.querySelectorAll('.st-wf__col');
    var boxes = cols.length ? cols : [fig];
    boxes.forEach(function (box) {
      var img = Array.prototype.find.call(box.querySelectorAll('img'), function (i) {
        return !i.closest('.st-stick') && !i.classList.contains('st-stick-bottom');
      });
      if (!img) return;
      var lab = box.querySelector('.st-wf__label');
      var target = img.closest('.st-scroll') || img;
      frames.push({ img: img, target: target, label: title + (lab ? ' · ' + lab.textContent.trim() : '') });
    });
  });
  if (!frames.length) return;

  var lb = document.createElement('div');
  lb.className = 'lb'; lb.hidden = true;
  lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Image agrandie');
  lb.innerHTML =
    '<div class="lb__bar"><p class="lb__title"></p><span class="lb__count"></span>' +
    '<button type="button" class="lb__btn lb__close" aria-label="Fermer">✕</button></div>' +
    '<div class="lb__stage" tabindex="-1"><img class="lb__img" alt=""></div>' +
    '<button type="button" class="lb__btn lb__nav lb__prev" aria-label="Image précédente">←</button>' +
    '<button type="button" class="lb__btn lb__nav lb__next" aria-label="Image suivante">→</button>';
  document.body.appendChild(lb);
  var stage = lb.querySelector('.lb__stage'), big = lb.querySelector('.lb__img');
  var cur = 0, opener = null;

  function show(i) {
    cur = (i + frames.length) % frames.length;
    var f = frames[cur];
    big.src = f.img.currentSrc || f.img.src;
    big.alt = f.img.alt;
    big.style.maxWidth = (f.img.naturalWidth || f.img.width) + 'px';
    lb.querySelector('.lb__title').textContent = f.label;
    lb.querySelector('.lb__count').textContent = (cur + 1) + ' / ' + frames.length;
    stage.scrollTop = 0;
  }
  function open(i) {
    opener = document.activeElement;
    show(i); lb.hidden = false;
    document.body.classList.add('lb-open');
    lb.querySelector('.lb__close').focus();
  }
  function close() {
    lb.hidden = true; document.body.classList.remove('lb-open');
    if (opener && opener.focus) opener.focus();
  }

  frames.forEach(function (f, i) {
    f.target.classList.add('st-zoomable');
    f.target.setAttribute('title', 'Cliquer pour agrandir');
    // Un clic (pas un glissé pour faire défiler) ouvre l’image
    var sx, sy;
    f.target.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; });
    f.target.addEventListener('click', function (e) {
      if (sx !== undefined && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 6) return;
      open(i);
    });
    f.target.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); open(i); } });
  });

  lb.querySelector('.lb__close').addEventListener('click', close);
  lb.querySelector('.lb__prev').addEventListener('click', function () { show(cur - 1); });
  lb.querySelector('.lb__next').addEventListener('click', function () { show(cur + 1); });
  stage.addEventListener('click', function (e) { if (e.target === stage) close(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(cur - 1);
    else if (e.key === 'ArrowRight') show(cur + 1);
    else if (e.key === 'Tab') {
      var f = lb.querySelectorAll('button'), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
