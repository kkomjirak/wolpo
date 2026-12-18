(() => {
  const galleryItems = Array.from(document.querySelectorAll('[data-gallery-item]'));
  const dialog = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbTitle = document.getElementById('lightbox-title');
  const lbMeta = document.getElementById('lightbox-meta');
  const lbCount = document.getElementById('lightbox-count');
  const btnPrev = document.getElementById('lightbox-prev');
  const btnNext = document.getElementById('lightbox-next');
  const btnClose = document.getElementById('lightbox-close');

  let visibleItems = galleryItems.slice();
  let currentIndex = 0;

  function renderLightbox(index) {
    if (!visibleItems.length || !lbImg) return;
    currentIndex = (index + visibleItems.length) % visibleItems.length;
    const item = visibleItems[currentIndex];
    const trigger = item.querySelector('[data-photo-trigger]');
    const img = item.querySelector('img');
    if (!img) return;

    const fullSrc = trigger?.dataset.fullSrc || img.currentSrc || img.src;
    const title = trigger?.dataset.title || item.dataset.title || '';
    const meta = trigger?.dataset.meta || item.dataset.meta || '';

    lbImg.src = fullSrc;
    lbImg.alt = img.alt;
    if (lbTitle) lbTitle.textContent = title;
    if (lbMeta) lbMeta.textContent = meta;
    if (lbCount) lbCount.textContent = `${currentIndex + 1} / ${visibleItems.length}`;
  }

  function openLightbox(item) {
    if (!dialog) return;
    visibleItems = galleryItems.filter((el) => !el.hidden);
    const idx = visibleItems.indexOf(item);
    renderLightbox(idx >= 0 ? idx : 0);
    if (!dialog.open) {
      dialog.showModal();
    }
  }

  galleryItems.forEach((item) => {
    const triggers = item.querySelectorAll('[data-photo-trigger]');
    triggers.forEach((trigger) => {
      trigger.addEventListener('click', () => openLightbox(item));
    });
  });

  if (btnPrev) {
    btnPrev.addEventListener('click', () => renderLightbox(currentIndex - 1));
  }
  if (btnNext) {
    btnNext.addEventListener('click', () => renderLightbox(currentIndex + 1));
  }
  if (btnClose && dialog) {
    btnClose.addEventListener('click', () => dialog.close());
  }

  if (dialog) {
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        renderLightbox(currentIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        renderLightbox(currentIndex + 1);
      }
    });

    // Fallback for browsers without native closedby="any" support (e.g. Safari)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isInside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!isInside) {
          dialog.close();
        }
      });
    }
  }

  // Category filter buttons
  const filterButtons = Array.from(document.querySelectorAll('[data-filter]'));
  const statusEl = document.getElementById('gallery-status');
  if (filterButtons.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.filter;
        filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        let shown = 0;
        galleryItems.forEach((item) => {
          const match = cat === 'all' || item.dataset.category === cat;
          item.hidden = !match;
          if (match) shown += 1;
        });
        visibleItems = galleryItems.filter((el) => !el.hidden);
        if (statusEl) {
          statusEl.textContent = `${btn.textContent.trim()} 사진 ${shown}점`;
        }
      });
    });
  }

  // Optional density toggle (e.g. 3 columns vs 2 large columns)
  const densityButtons = Array.from(document.querySelectorAll('[data-density-btn]'));
  const gridTarget = document.querySelector('[data-density-target]');
  if (densityButtons.length && gridTarget) {
    densityButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.densityBtn;
        gridTarget.dataset.density = mode;
        densityButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });
  }

  // Optional tone toggle for Darkroom (Monochrome print vs Original colour)
  const toneButtons = Array.from(document.querySelectorAll('[data-tone-btn]'));
  const toneTarget = document.querySelector('[data-tone-target]');
  if (toneButtons.length && toneTarget) {
    toneButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const tone = btn.dataset.toneBtn;
        toneTarget.dataset.tone = tone;
        toneButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });
  }
})();
