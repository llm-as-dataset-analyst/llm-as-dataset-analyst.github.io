(() => {
  // 1. Subpopulation Explorer tabs (Cat / Dog / Stanford 40 criteria)
  const explorerBtns = document.querySelectorAll('[data-explorer-tab]');
  const explorerPanels = document.querySelectorAll('[data-explorer-panel]');
  explorerBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-explorer-tab');
      explorerBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      explorerPanels.forEach((p) => {
        p.classList.toggle('hidden', p.getAttribute('data-explorer-panel') !== target);
      });
    });
  });

  // 2. Results Benchmark tabs with URL hash routing
  const resultBtns = document.querySelectorAll('[data-result-tab]');
  const resultPanels = document.querySelectorAll('[data-result-panel]');
  function activateResultTab(tabId, updateHash) {
    let matched = false;
    resultBtns.forEach((b) => {
      const active = b.getAttribute('data-result-tab') === tabId;
      if (active) matched = true;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    if (!matched) return;
    resultPanels.forEach((p) => {
      p.classList.toggle('hidden', p.getAttribute('data-result-panel') !== tabId);
    });
    if (updateHash) {
      history.replaceState(null, '', '#tab-' + tabId);
    }
  }
  resultBtns.forEach((btn) => {
    btn.addEventListener('click', () => activateResultTab(btn.getAttribute('data-result-tab'), true));
  });
  const initialHash = window.location.hash;
  if (initialHash.startsWith('#tab-')) {
    activateResultTab(initialHash.slice(5), false);
  }

  // 3. Subpopulation Shift method category filter
  const shiftFilters = document.querySelectorAll('[data-shift-filter]');
  const shiftRows = document.querySelectorAll('#shift-table tbody tr');
  shiftFilters.forEach((chip) => {
    chip.addEventListener('click', () => {
      const cat = chip.getAttribute('data-shift-filter');
      shiftFilters.forEach((c) => c.classList.toggle('active', c === chip));
      shiftRows.forEach((row) => {
        const rowCat = row.getAttribute('data-cat');
        const show = cat === 'all' || rowCat === cat || rowCat === 'ours';
        row.classList.toggle('hidden', !show);
      });
    });
  });

  // 4. Figure Zoom Lightbox (<dialog>)
  const dialog = document.getElementById('figure-lightbox');
  const dialogBody = document.getElementById('lightbox-body');
  const dialogTitle = document.getElementById('lightbox-title');
  const closeBtn = document.getElementById('lightbox-close');
  document.querySelectorAll('[data-zoom-src]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      dialogBody.textContent = '';
      const img = document.createElement('img');
      img.className = 'lightbox-img';
      img.src = trigger.getAttribute('data-zoom-src');
      img.alt = trigger.getAttribute('data-zoom-alt') || '';
      dialogBody.appendChild(img);
      dialogTitle.textContent = trigger.getAttribute('data-zoom-title') || '';
      dialog.showModal();
    });
  });
  if (closeBtn && dialog) {
    closeBtn.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  // 5. Copy BibTeX button
  const copyBtn = document.getElementById('copy-bibtex');
  const bibEl = document.getElementById('bibtex-code');
  if (copyBtn && bibEl) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(bibEl.textContent.trim());
        copyBtn.textContent = 'Copied!';
        setTimeout(() => { copyBtn.textContent = 'Copy BibTeX'; }, 1800);
      } catch (_) {
        const range = document.createRange();
        range.selectNodeContents(bibEl);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    });
  }

  // 6. Scrollspy active nav highlight
  const sections = ['overview', 'method', 'explorer', 'results', 'future', 'citation']
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navLinks = new Map(
    Array.from(document.querySelectorAll('.nav-links a')).map((a) => [a.getAttribute('href').slice(1), a])
  );
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinks.forEach((a) => a.classList.remove('active'));
            const activeLink = navLinks.get(entry.target.id);
            if (activeLink) activeLink.classList.add('active');
          }
        });
      },
      { rootMargin: '-25% 0px -65% 0px' }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // 7. Click-to-play YouTube facade (avoids broken iframe cloud on restricted networks)
  const posterBtn = document.querySelector('[data-yt-id]');
  if (posterBtn) {
    posterBtn.addEventListener('click', () => {
      const ytId = posterBtn.getAttribute('data-yt-id');
      const slot = document.getElementById('yt-video-slot');
      if (!slot || !ytId) return;
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube.com/embed/' + encodeURIComponent(ytId) + '?autoplay=1&rel=0';
      iframe.title = 'LLM as Dataset Analyst — ECCV 2024 Video Presentation';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      slot.textContent = '';
      slot.appendChild(iframe);
    });
  }
})();
