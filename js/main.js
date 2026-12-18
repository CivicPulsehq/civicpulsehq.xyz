(function () {
  const { escapeHtml, safeUrl, render: renderMarkdown } = window.CivicMarkdown;

  const state = {
    site: null,
    tiles: [],
    activeWing: 'All',
    aboutOpen: false
  };

  const els = {
    heroHeadline: document.getElementById('heroHeadline'),
    heroDesc: document.getElementById('heroDesc'),
    heroWho: document.getElementById('heroWho'),
    heroPin: document.getElementById('heroPin'),
    filters: document.getElementById('filters'),
    filterStatus: document.getElementById('filterStatus'),
    grid: document.getElementById('grid'),
    footerStatus: document.getElementById('footerStatus'),
    footerLocation: document.getElementById('footerLocation'),
    footerLinks: document.getElementById('footerLinks'),
    overlay: document.getElementById('overlay'),
    drawer: document.getElementById('drawer'),
    drawerContent: document.getElementById('drawerContent'),
    closeDrawer: document.getElementById('closeDrawer'),
    aboutLink: document.getElementById('aboutLink'),
    homeLink: document.getElementById('homeLink'),
    aboutOverlay: document.getElementById('aboutOverlay'),
    aboutContent: document.getElementById('aboutContent'),
    articleSheet: document.getElementById('articleSheet'),
    articleContent: document.getElementById('articleContent'),
    closeArticle: document.getElementById('closeArticle'),
    themeToggle: document.getElementById('themeToggle')
  };

  function updateBodyScroll() {
    const locked =
      state.aboutOpen ||
      els.drawer.classList.contains('open') ||
      els.articleSheet.classList.contains('open');
    document.body.style.overflow = locked ? 'hidden' : '';
  }

  function bindCopyButtons(scope) {
    scope.querySelectorAll('[data-copy-email]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        const email = btn.getAttribute('data-copy-email');
        const original = btn.textContent;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(email);
          } else {
            const ta = document.createElement('textarea');
            ta.value = email;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          btn.textContent = 'Copied ✓';
          setTimeout(function () {
            btn.textContent = original;
          }, 2000);
        } catch (e) {
          window.location.href = 'mailto:' + email;
        }
      });
    });
  }

  /* ---------- theme toggle ---------- */
  const root = document.documentElement;
  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    try {
      localStorage.setItem('cp-theme', t);
    } catch (e) {}
  }
  (function initTheme() {
    let initial = root.getAttribute('data-theme') || 'light';
    try {
      const saved = localStorage.getItem('cp-theme');
      initial =
        saved ||
        (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    } catch (e) {}
    applyTheme(initial);
    els.themeToggle.addEventListener('click', function () {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  })();

  /* ---------- site chrome & about ---------- */
  function renderSiteChrome(site) {
    if (site.meta && site.meta.title) {
      document.title = site.meta.title;
    }
    if (site.hero) {
      if (site.hero.headline) els.heroHeadline.textContent = site.hero.headline;
      if (site.hero.description) els.heroDesc.textContent = site.hero.description;
      if (site.hero.attribution) els.heroWho.textContent = site.hero.attribution;
      if (site.hero.pinTitle) els.heroPin.title = site.hero.pinTitle;
    }
    if (site.footer) {
      if (site.footer.status) els.footerStatus.textContent = site.footer.status;
      if (site.footer.location) els.footerLocation.textContent = site.footer.location;
      const footerParts = [];
      if (site.footer.email) {
        footerParts.push(
          '<a href="mailto:' + escapeHtml(site.footer.email) + '">Email ↗</a>'
        );
      }
      if (Array.isArray(site.footer.links)) {
        site.footer.links.forEach(function (l) {
          footerParts.push(
            '<a href="' +
              escapeHtml(safeUrl(l.url)) +
              '" target="_blank" rel="noopener noreferrer">' +
              escapeHtml(l.label) +
              ' ↗</a>'
          );
        });
      }
      els.footerLinks.innerHTML = footerParts.join('');
    }
    if (site.about) {
      renderAbout(site.about);
    }
  }

  function renderAbout(about) {
    const introHtml = (about.intro || [])
      .map(function (p) {
        return '<p class="about-lede">' + escapeHtml(p) + '</p>';
      })
      .join('');

    const wingsHtml = (about.wings || [])
      .map(function (w) {
        return (
          '<div class="flow-branch">' +
          '<div class="flow-branch-name">' + escapeHtml(w.name) + '</div>' +
          (w.role ? '<div class="flow-branch-role">' + escapeHtml(w.role) + '</div>' : '') +
          '<p>' + escapeHtml(w.description) + '</p>' +
          '</div>'
        );
      })
      .join('');

    const bioHtml = (about.founderBio || [])
      .map(function (p) {
        return '<p>' + escapeHtml(p) + '</p>';
      })
      .join('');

    const detailsHtml =
      Array.isArray(about.founderDetails) && about.founderDetails.length
        ? '<div class="meta about-meta">' +
          about.founderDetails
            .map(function (d) {
              return '<div><span>' + escapeHtml(d.label) + '</span><span>' + escapeHtml(d.value) + '</span></div>';
            })
            .join('') +
          '</div>'
        : '';

    const linkItems = [];
    if (about.email) {
      linkItems.push(
        '<a href="mailto:' + escapeHtml(about.email) + '">Email ↗</a>'
      );
      linkItems.push(
        '<button type="button" class="link-btn" data-copy-email="' + escapeHtml(about.email) + '">Copy ' + escapeHtml(about.email) + '</button>'
      );
    }
    if (Array.isArray(about.links)) {
      about.links.forEach(function (l) {
        linkItems.push(
          '<a href="' +
            escapeHtml(safeUrl(l.url)) +
            '" target="_blank" rel="noopener noreferrer">' +
            escapeHtml(l.label) +
            ' ↗</a>'
        );
      });
    }

    const photoHtml = about.photo
      ? '<img class="about-photo" src="' +
        escapeHtml(safeUrl(about.photo)) +
        '" alt="' +
        escapeHtml(about.photoAlt || '') +
        '" onerror="this.style.display=\'none\'">'
      : '';

    els.aboutContent.innerHTML =
      '<div class="about-topbar">' +
        '<div class="about-kicker">' + escapeHtml(about.kicker || 'CIVICPULSE · ABOUT') + '</div>' +
        '<button type="button" class="close" id="closeAbout" aria-label="Close About">×</button>' +
      '</div>' +
      '<h1 class="about-title">' + escapeHtml(about.title || '') + '</h1>' +
      '<section class="about-section">' +
        '<h2 class="about-h2">' + escapeHtml(about.introHeading || 'What is CivicPulse?') + '</h2>' +
        '<div class="about-intro-grid">' + introHtml + '</div>' +
      '</section>' +
      '<section class="about-section">' +
        '<h2 class="about-h2">' + escapeHtml(about.ecosystemHeading || 'Ecosystem') + '</h2>' +
        '<div class="flow-tree">' +
          '<div class="flow-root">' +
            '<div class="flow-root-title">' + escapeHtml(about.rootTitle || 'CivicPulse') + '</div>' +
            (about.rootSubtitle ? '<div class="flow-root-sub">' + escapeHtml(about.rootSubtitle) + '</div>' : '') +
          '</div>' +
          '<div class="flow-stem" aria-hidden="true"></div>' +
          '<div class="flow-branches">' + wingsHtml + '</div>' +
        '</div>' +
      '</section>' +
      '<section class="about-section">' +
        '<h2 class="about-h2">' + escapeHtml(about.founderHeading || 'Team') + '</h2>' +
        '<div class="team-grid">' +
          photoHtml +
          '<div class="about-founder">' +
            '<div class="team-head">' +
              (about.founderName ? '<div class="team-name">' + escapeHtml(about.founderName) + '</div>' : '') +
              (about.founderRole ? '<div class="team-role">' + escapeHtml(about.founderRole) + '</div>' : '') +
            '</div>' +
            bioHtml +
            detailsHtml +
            '<div class="contact-row links">' + linkItems.join('') + '</div>' +
          '</div>' +
        '</div>' +
      '</section>';

    const closeBtn = document.getElementById('closeAbout');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        closeAbout();
      });
    }
    bindCopyButtons(els.aboutContent);
  }

  /* ---------- filters & grid ---------- */
  function renderFilters() {
    const wings = (state.site && state.site.wings) || [
      { id: 'Lab', label: 'Lab' },
      { id: 'Intelligence', label: 'Intelligence' },
      { id: 'Studio', label: 'Studio' }
    ];
    const allWings = [{ id: 'All', label: 'All' }].concat(wings);

    els.filters.innerHTML = '';
    allWings.forEach(function (w) {
      const count =
        w.id === 'All'
          ? state.tiles.length
          : state.tiles.filter(function (t) {
              return (t.wing || '').toLowerCase() === w.id.toLowerCase();
            }).length;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', state.activeWing === w.id ? 'true' : 'false');
      if (state.activeWing === w.id) btn.classList.add('active');
      btn.innerHTML = escapeHtml(w.label) + ' <sup>' + count + '</sup>';
      btn.addEventListener('click', function () {
        state.activeWing = w.id;
        syncFiltersAndGrid();
      });
      els.filters.appendChild(btn);
    });
  }

  function tileMatches(tile) {
    return (
      state.activeWing === 'All' ||
      (tile.wing || '').toLowerCase() === state.activeWing.toLowerCase()
    );
  }

  function renderGrid() {
    els.grid.innerHTML = '';
    if (!state.tiles.length) {
      els.grid.innerHTML = '<div class="grid-empty">No projects or articles added yet.</div>';
      return;
    }

    state.tiles.forEach(function (tile, idx) {
      const num = String(idx + 1).padStart(2, '0');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tile' + (tile.image ? ' has-bg' : '');
      btn.dataset.wing = tile.wing || '';

      let bgHtml = '';
      if (tile.image) {
        bgHtml =
          '<img class="tile-bg" src="' +
          escapeHtml(safeUrl(tile.image)) +
          '" alt="" loading="lazy" onerror="this.remove()">' +
          '<span class="tile-scrim" aria-hidden="true"></span>';
      } else if (tile.logo) {
        const logoCls = 'tile-logo' + (tile.invertLogoInDark ? ' invert-in-dark' : '');
        bgHtml =
          '<img class="' + logoCls + '" src="' +
          escapeHtml(safeUrl(tile.logo)) +
          '" alt="" loading="lazy" onerror="this.remove()">';
      }

      btn.innerHTML =
        bgHtml +
        '<div class="top">' +
          '<span class="tag">' + escapeHtml(tile.wing || '') + '</span>' +
          '<span class="idx">' + num + '</span>' +
        '</div>' +
        '<div class="tile-mid">' +
          '<div class="title">' + escapeHtml(tile.title || '') + '</div>' +
          '<div class="subtitle">' + escapeHtml(tile.subtitle || '') + '</div>' +
        '</div>' +
        '<div class="media">[ ' + escapeHtml(tile.format || 'ITEM') + ' ]</div>';

      btn.addEventListener('click', function () {
        if (tile.type === 'article') {
          openArticle(tile);
        } else {
          openDrawer(tile);
        }
      });

      els.grid.appendChild(btn);
    });
  }

  function syncFiltersAndGrid() {
    renderFilters();

    const tileEls = els.grid.querySelectorAll('.tile');
    let visibleCount = 0;
    tileEls.forEach(function (el, idx) {
      const match = tileMatches(state.tiles[idx]);
      if (match) visibleCount++;
      el.classList.toggle('dim', !match);
    });

    if (visibleCount === 0) {
      const wingObj = ((state.site && state.site.wings) || []).find(function (w) {
        return w.id.toLowerCase() === state.activeWing.toLowerCase();
      });
      els.filterStatus.textContent =
        (wingObj && wingObj.emptyNote) || 'Nothing published under ' + state.activeWing + ' yet.';
      els.filterStatus.hidden = false;
    } else {
      els.filterStatus.hidden = true;
    }
  }

  function renderQuietTags(tags) {
    if (!Array.isArray(tags) || !tags.length) return '';
    return (
      '<div class="detail-tags">' +
      tags.map(function (t) { return '<span>#' + escapeHtml(t) + '</span>'; }).join('') +
      '</div>'
    );
  }

  /* ---------- project drawer ---------- */
  function openDrawer(tile, skipHash) {
    const previewSrc = tile.previewImage || tile.image || '';
    const imgClass = tile.invertLogoInDark ? ' class="invert-in-dark"' : '';
    const previewHtml = previewSrc
      ? '<div class="preview"><img' + imgClass + ' src="' +
        escapeHtml(safeUrl(previewSrc)) +
        '" alt="' +
        escapeHtml(tile.title) +
        '" onerror="this.parentElement.textContent=\'[ work in progress ]\'"></div>'
      : '<div class="preview">[ work in progress ]</div>';

    const links = Array.isArray(tile.links) ? tile.links : [];
    const linksHtml = links.length
      ? '<div class="links">' +
        links
          .map(function (l) {
            return (
              '<a href="' +
              escapeHtml(safeUrl(l.url)) +
              '" target="_blank" rel="noopener noreferrer">' +
              escapeHtml(l.label) +
              ' ↗</a>'
            );
          })
          .join('') +
        '</div>'
      : '<div class="wip-note">Links and artifacts will appear here as this project progresses.</div>';

    els.drawerContent.innerHTML =
      '<div class="badge">' + escapeHtml(tile.wing || '') + ' · ' + escapeHtml(tile.format || '') + '</div>' +
      '<h2>' + escapeHtml(tile.title || '') + '</h2>' +
      '<div class="dsub">' + escapeHtml(tile.subtitle || '') + '</div>' +
      renderQuietTags(tile.tags) +
      previewHtml +
      '<div class="desc">' + escapeHtml(tile.description || '') + '</div>' +
      '<div class="meta">' +
        (tile.status ? '<div><span>Status</span><span>' + escapeHtml(tile.status) + '</span></div>' : '') +
        (tile.stack ? '<div><span>Focus / Tools</span><span>' + escapeHtml(tile.stack) + '</span></div>' : '') +
      '</div>' +
      linksHtml;

    els.overlay.classList.add('open');
    els.drawer.classList.add('open');
    els.drawer.setAttribute('aria-hidden', 'false');
    updateBodyScroll();
    if (!skipHash && tile.slug) {
      history.replaceState(null, '', '#project/' + tile.slug);
    }
  }

  function closeDrawer(skipHash) {
    els.overlay.classList.remove('open');
    els.drawer.classList.remove('open');
    els.drawer.setAttribute('aria-hidden', 'true');
    updateBodyScroll();
    if (!skipHash && location.hash.startsWith('#project/')) {
      history.replaceState(null, '', '#');
    }
  }
  els.overlay.addEventListener('click', function () { closeDrawer(); });
  els.closeDrawer.addEventListener('click', function () { closeDrawer(); });

  /* ---------- article sheet ---------- */
  async function openArticle(tile, skipHash) {
    const metaParts = [tile.author, tile.publication, tile.date, tile.readTime].filter(Boolean);
    els.articleContent.innerHTML =
      '<div class="article-badge">' + escapeHtml(tile.wing || '') + ' · ' + escapeHtml(tile.format || 'ARTICLE') + '</div>' +
      '<h1 class="article-title">' + escapeHtml(tile.title || '') + '</h1>' +
      '<div class="article-meta">' + escapeHtml(metaParts.join(' · ')) + '</div>' +
      renderQuietTags(tile.tags) +
      '<div class="article-body"><p>Loading article…</p></div>';

    els.articleSheet.scrollTop = 0;
    els.articleSheet.classList.add('open');
    els.articleSheet.setAttribute('aria-hidden', 'false');
    updateBodyScroll();
    if (!skipHash && tile.slug) {
      history.replaceState(null, '', '#article/' + tile.slug);
    }

    const bodyEl = els.articleContent.querySelector('.article-body');
    try {
      if (tile.articleFile) {
        const res = await fetch(tile.articleFile);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const md = await res.text();
        bodyEl.innerHTML = renderMarkdown(md);
      } else if (Array.isArray(tile.body)) {
        bodyEl.innerHTML = tile.body
          .map(function (p) {
            return '<p>' + escapeHtml(p) + '</p>';
          })
          .join('');
      }
      bodyEl.querySelectorAll('img[data-fallback-src]').forEach(function (img) {
        img.addEventListener('error', function () {
          const box = document.createElement('div');
          box.className = 'article-img-missing';
          box.textContent = 'Image placeholder — place file at: ' + img.getAttribute('data-fallback-src');
          img.replaceWith(box);
        });
      });
    } catch (err) {
      bodyEl.innerHTML = '<p>Could not load article file. Make sure the site is served over HTTP.</p>';
    }
  }

  function closeArticle(skipHash) {
    els.articleSheet.classList.remove('open');
    els.articleSheet.setAttribute('aria-hidden', 'true');
    updateBodyScroll();
    if (!skipHash && location.hash.startsWith('#article/')) {
      history.replaceState(null, '', '#');
    }
  }
  els.closeArticle.addEventListener('click', function () { closeArticle(); });

  /* ---------- about overlay (smooth GPU transition) ---------- */
  function openAbout(skipHash) {
    if (state.aboutOpen) return;
    state.aboutOpen = true;
    els.aboutOverlay.scrollTop = 0;
    els.aboutOverlay.classList.add('active');
    els.aboutOverlay.setAttribute('aria-hidden', 'false');
    updateBodyScroll();

    if (!skipHash) {
      history.replaceState(null, '', '#about');
    }
  }

  function closeAbout(skipHash) {
    if (!state.aboutOpen) return;
    state.aboutOpen = false;
    els.aboutOverlay.classList.remove('active');
    els.aboutOverlay.setAttribute('aria-hidden', 'true');
    updateBodyScroll();

    if (!skipHash && location.hash === '#about') {
      history.replaceState(null, '', '#');
    }
  }

  els.aboutLink.addEventListener('click', function () {
    openAbout();
  });
  els.homeLink.addEventListener('click', function (e) {
    e.preventDefault();
    closeAbout();
    closeArticle();
    closeDrawer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeAbout();
      closeArticle();
      closeDrawer();
    }
  });

  /* ---------- hash routing ---------- */
  function handleHash() {
    const h = location.hash || '';
    if (h === '#about') {
      openAbout(true);
      return;
    }
    if (h.startsWith('#article/')) {
      const slug = h.slice('#article/'.length);
      const item = state.tiles.find(function (t) {
        return t.slug === slug && t.type === 'article';
      });
      if (item) openArticle(item, true);
      return;
    }
    if (h.startsWith('#project/')) {
      const slug = h.slice('#project/'.length);
      const item = state.tiles.find(function (t) {
        return t.slug === slug && t.type !== 'article';
      });
      if (item) openDrawer(item, true);
    }
  }
  window.addEventListener('hashchange', function () {
    if (!location.hash || location.hash === '#') {
      closeAbout(true);
      closeArticle(true);
      closeDrawer(true);
    } else {
      handleHash();
    }
  });

  /* ---------- bootstrap ---------- */
  async function init() {
    try {
      const [siteRes, tilesRes] = await Promise.all([
        fetch('/content/site.json'),
        fetch('/content/tiles.json')
      ]);
      if (!siteRes.ok || !tilesRes.ok) throw new Error('Content load failed');

      state.site = await siteRes.json();
      state.tiles = await tilesRes.json();

      renderSiteChrome(state.site);
      renderGrid();
      syncFiltersAndGrid();
      handleHash();
    } catch (err) {
      els.grid.innerHTML =
        '<div class="grid-empty">Could not load site content. Serve this folder via a local HTTP server (not file://) or GitHub Pages.</div>';
    }
  }

  init();
})();
