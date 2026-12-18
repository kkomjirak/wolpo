(() => {
  const galleryItems = Array.from(document.querySelectorAll('[data-gallery-item]'));
  const groupsWrap = document.getElementById('photo-groups');
  const albumsPanel = document.getElementById('albums-panel');
  const viewButtons = Array.from(document.querySelectorAll('[data-view-btn]'));
  const albumTriggers = Array.from(document.querySelectorAll('[data-album-jump]'));
  const statusEl = document.getElementById('library-status');

  const dialog = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbTitle = document.getElementById('lightbox-title');
  const lbMeta = document.getElementById('lightbox-meta');
  const lbCount = document.getElementById('lightbox-count');
  const btnPrev = document.getElementById('lightbox-prev');
  const btnNext = document.getElementById('lightbox-next');
  const btnClose = document.getElementById('lightbox-close');
  const filmstrip = document.getElementById('lightbox-filmstrip');

  let currentIndex = 0;

  // Build filmstrip thumbnails inside lightbox (Apple Photos scrubber style)
  const stripButtons = [];
  if (filmstrip) {
    galleryItems.forEach((item, idx) => {
      const img = item.querySelector('img');
      const trigger = item.querySelector('[data-photo-trigger]');
      if (!img) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filmstrip__thumb';
      btn.setAttribute('aria-label', `${trigger?.dataset.title || '사진'} 보기`);
      const thumb = document.createElement('img');
      thumb.src = img.src;
      thumb.alt = '';
      thumb.width = 64;
      thumb.height = 48;
      thumb.loading = 'lazy';
      btn.appendChild(thumb);
      btn.addEventListener('click', () => renderLightbox(idx));
      filmstrip.appendChild(btn);
      stripButtons.push(btn);
    });
  }

  function renderLightbox(index) {
    if (!galleryItems.length || !lbImg) return;
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentIndex];
    const trigger = item.querySelector('[data-photo-trigger]');
    const img = item.querySelector('img');
    if (!img) return;

    lbImg.src = trigger?.dataset.fullSrc || img.currentSrc || img.src;
    lbImg.alt = img.alt;
    if (lbTitle) lbTitle.textContent = trigger?.dataset.title || '';
    if (lbMeta) lbMeta.textContent = trigger?.dataset.meta || '';
    if (lbCount) lbCount.textContent = `${currentIndex + 1} / ${galleryItems.length}`;

    stripButtons.forEach((btn, idx) => {
      const active = idx === currentIndex;
      btn.setAttribute('aria-current', active ? 'true' : 'false');
      if (active) {
        btn.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      }
    });
  }

  function openLightbox(item) {
    if (!dialog) return;
    const idx = galleryItems.indexOf(item);
    renderLightbox(idx >= 0 ? idx : 0);
    if (!dialog.open) {
      dialog.showModal();
    }
  }

  galleryItems.forEach((item) => {
    item.querySelectorAll('[data-photo-trigger]').forEach((trigger) => {
      trigger.addEventListener('click', () => openLightbox(item));
    });
  });

  if (btnPrev) btnPrev.addEventListener('click', () => renderLightbox(currentIndex - 1));
  if (btnNext) btnNext.addEventListener('click', () => renderLightbox(currentIndex + 1));
  if (btnClose && dialog) btnClose.addEventListener('click', () => dialog.close());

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

    // Safari fallback for browsers without native closedby="any" support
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

  function setViewMode(mode) {
    viewButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.viewBtn === mode));
    });

    if (mode === 'albums') {
      if (albumsPanel) albumsPanel.hidden = false;
      if (groupsWrap) groupsWrap.hidden = true;
      if (statusEl) statusEl.textContent = '계절 앨범 3묶음';
    } else {
      if (albumsPanel) albumsPanel.hidden = true;
      if (groupsWrap) {
        groupsWrap.hidden = false;
        groupsWrap.dataset.view = mode;
      }
      if (statusEl) {
        statusEl.textContent = mode === 'large'
          ? '크게 보기 모드, 전체 12점'
          : '모든 사진, 전체 12점';
      }
    }
  }

  viewButtons.forEach((btn) => {
    btn.addEventListener('click', () => setViewMode(btn.dataset.viewBtn));
  });

  albumTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.albumJump;
      setViewMode('all');
      const section = document.getElementById(targetId);
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
})();
