// Phepha MV Security Services — Interactive Enterprise Portal Logic
document.addEventListener('DOMContentLoaded', () => {
  /* ========================================================================
     1. Toast Notification Helper
     ======================================================================== */
  const showToast = (message) => {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3600);
  };

  /* ========================================================================
     2. Safe LocalStorage Helpers (Saved Roles)
     ======================================================================== */
  const STORAGE_KEY = 'phepha_saved_roles';

  const loadSavedRoles = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  };

  const persistSavedRoles = (set) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
    } catch {
      // Ignore storage quota / privacy mode errors gracefully
    }
  };

  const savedSet = loadSavedRoles();

  /* ========================================================================
     3. Accessible Mobile Navigation Toggle
     ======================================================================== */
  const toggleBtn = document.getElementById('mobileToggle');
  const navWrapper = document.getElementById('navWrapper');

  const closeMobileNav = () => {
    if (!toggleBtn || !navWrapper) return;
    navWrapper.classList.remove('open');
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.innerHTML = '&#9776;';
  };

  if (toggleBtn && navWrapper) {
    toggleBtn.addEventListener('click', () => {
      const isOpen = navWrapper.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      toggleBtn.innerHTML = isOpen ? '&times;' : '&#9776;';
    });

    navWrapper.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => {
        if (window.innerWidth <= 1080) closeMobileNav();
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navWrapper.classList.contains('open')) {
        closeMobileNav();
        toggleBtn.focus();
      }
    });
  }

  /* ========================================================================
     4. Solutions Page: Category Tabs + Live Keyword Search
     ======================================================================== */
  const solutionsGrid = document.getElementById('solutionsGrid');
  if (solutionsGrid) {
    const tabBtns = document.querySelectorAll('.tab-btn[data-filter]');
    const solutionCards = Array.from(solutionsGrid.querySelectorAll('[data-category]'));
    const solutionSearch = document.getElementById('solutionSearchInput');
    const solutionEmpty = document.getElementById('solutionsEmptyState');
    const resetSolutionsBtn = document.getElementById('resetSolutionsBtn');
    let activeCategory = 'all';

    const applySolutionFilters = () => {
      const query = (solutionSearch ? solutionSearch.value : '').toLowerCase().trim();
      let visibleCount = 0;

      solutionCards.forEach((card) => {
        const matchesCat = activeCategory === 'all' || card.getAttribute('data-category') === activeCategory;
        const matchesText = !query || card.textContent.toLowerCase().includes(query);
        const show = matchesCat && matchesText;
        card.style.display = show ? 'flex' : 'none';
        if (show) visibleCount += 1;
      });

      if (solutionEmpty) {
        solutionEmpty.classList.toggle('visible', visibleCount === 0);
      }
    };

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        tabBtns.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        activeCategory = btn.getAttribute('data-filter') || 'all';
        applySolutionFilters();
      });
    });

    if (solutionSearch) {
      solutionSearch.addEventListener('input', applySolutionFilters);
    }

    if (resetSolutionsBtn) {
      resetSolutionsBtn.addEventListener('click', () => {
        activeCategory = 'all';
        if (solutionSearch) solutionSearch.value = '';
        tabBtns.forEach((b) => {
          const isAll = b.getAttribute('data-filter') === 'all';
          b.classList.toggle('active', isAll);
          b.setAttribute('aria-pressed', String(isAll));
        });
        applySolutionFilters();
      });
    }

    // Ensure hash navigation (#guarding, #ict, etc.) shows the target card
    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) {
        activeCategory = 'all';
        applySolutionFilters();
      }
    }
  }

  /* ========================================================================
     5. Homepage Hero Search & Branch Filter (Divisions + Careers + Reset)
     ======================================================================== */
  const heroSearchForm = document.getElementById('heroSearchForm');
  if (heroSearchForm) {
    const keywordInput = document.getElementById('searchKeyword');
    const regionSelect = document.getElementById('searchRegion');
    const divisionCards = Array.from(document.querySelectorAll('#divisionsSection [data-category]'));
    const homeJobCards = Array.from(document.querySelectorAll('#careersSection .job-card'));
    const statusBar = document.getElementById('filterStatusBar');
    const statusText = document.getElementById('filterStatusText');
    const resetHeroBtn = document.getElementById('resetHeroFilterBtn');
    const divisionsEmpty = document.getElementById('divisionsEmptyState');
    const resetDivisionsEmptyBtn = document.getElementById('resetDivisionsEmptyBtn');

    const resetHomeSearch = () => {
      if (keywordInput) keywordInput.value = '';
      if (regionSelect) regionSelect.value = 'all';
      divisionCards.forEach((c) => { c.style.display = 'flex'; });
      homeJobCards.forEach((c) => { c.style.display = 'flex'; });
      if (statusBar) statusBar.classList.remove('visible');
      if (divisionsEmpty) divisionsEmpty.classList.remove('visible');
    };

    const runHomeSearch = () => {
      const keyword = (keywordInput ? keywordInput.value : '').toLowerCase().trim();
      const region = regionSelect ? regionSelect.value : 'all';

      let divisionMatches = 0;
      divisionCards.forEach((card) => {
        const show = !keyword || card.textContent.toLowerCase().includes(keyword);
        card.style.display = show ? 'flex' : 'none';
        if (show) divisionMatches += 1;
      });

      let careerMatches = 0;
      homeJobCards.forEach((card) => {
        const text = card.textContent.toLowerCase();
        const matchesKeyword = !keyword || text.includes(keyword);
        const matchesRegion = region === 'all' || text.includes(region.toLowerCase().replace(' hq', ''));
        const show = matchesKeyword && matchesRegion;
        card.style.display = show ? 'flex' : 'none';
        if (show) careerMatches += 1;
      });

      const hasActiveFilter = Boolean(keyword) || region !== 'all';
      if (statusBar && statusText) {
        if (hasActiveFilter) {
          const parts = [];
          if (keyword) parts.push(`keyword "${keywordInput.value.trim()}"`);
          if (region !== 'all') parts.push(`${region} regional branch coverage`);
          statusText.textContent = `Showing ${divisionMatches} division${divisionMatches === 1 ? '' : 's'} and ${careerMatches} open role${careerMatches === 1 ? '' : 's'} matching ${parts.join(' • ')}.`;
          statusBar.classList.add('visible');
        } else {
          statusBar.classList.remove('visible');
        }
      }

      if (divisionsEmpty) {
        divisionsEmpty.classList.toggle('visible', divisionMatches === 0);
      }

      // Scroll to whichever section has matches (prefers careers if only roles matched)
      const targetSection =
        divisionMatches === 0 && careerMatches > 0
          ? document.getElementById('careersSection')
          : document.getElementById('divisionsSection');
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: 'smooth' });
      }
    };

    heroSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      runHomeSearch();
    });

    if (resetHeroBtn) resetHeroBtn.addEventListener('click', resetHomeSearch);
    if (resetDivisionsEmptyBtn) resetDivisionsEmptyBtn.addEventListener('click', resetHomeSearch);
  }

  /* ========================================================================
     6. Saved Roles Bookmarking & Careers Page Filtering + Role Pre-select
     ======================================================================== */
  const saveBtns = document.querySelectorAll('.save-btn[data-job-id]');
  const savedCounters = document.querySelectorAll('.saved-count');
  const careersJobGrid = document.getElementById('careersJobsGrid');
  let showSavedOnly = false;

  const updateCareersFilter = () => {
    if (!careersJobGrid) return;
    const jobCards = Array.from(careersJobGrid.querySelectorAll('.job-card'));
    const emptySaved = document.getElementById('careersEmptyState');
    let visible = 0;

    jobCards.forEach((card) => {
      const id = card.getAttribute('data-job-id');
      const show = !showSavedOnly || savedSet.has(id);
      card.style.display = show ? 'flex' : 'none';
      if (show) visible += 1;
    });

    if (emptySaved) {
      emptySaved.classList.toggle('visible', visible === 0);
    }
  };

  const updateSavedUI = () => {
    savedCounters.forEach((el) => {
      el.textContent = String(savedSet.size);
    });
    saveBtns.forEach((btn) => {
      const id = btn.getAttribute('data-job-id');
      const isSaved = savedSet.has(id);
      btn.classList.toggle('saved', isSaved);
      btn.setAttribute('aria-pressed', String(isSaved));
      btn.textContent = isSaved ? '★ Saved' : '☆ Save for later';
    });
    updateCareersFilter();
  };

  saveBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-job-id');
      if (!id) return;
      if (savedSet.has(id)) {
        savedSet.delete(id);
        showToast('Role removed from Saved Roles.');
      } else {
        savedSet.add(id);
        showToast('Role saved! View saved roles anytime on the Careers page.');
      }
      persistSavedRoles(savedSet);
      updateSavedUI();
    });
  });

  // Careers page "All Roles" / "Saved Roles Only" filter tabs
  const careerFilterBtns = document.querySelectorAll('[data-career-filter]');
  const setCareerFilter = (mode) => {
    showSavedOnly = mode === 'saved';
    careerFilterBtns.forEach((b) => {
      const active = b.getAttribute('data-career-filter') === mode;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    updateCareersFilter();
  };

  careerFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setCareerFilter(btn.getAttribute('data-career-filter'));
    });
  });

  const resetCareersFilterBtn = document.getElementById('resetCareersFilterBtn');
  if (resetCareersFilterBtn) {
    resetCareersFilterBtn.addEventListener('click', () => setCareerFilter('all'));
  }

  // Activate saved filter if navigated via careers.html#saved
  if (careersJobGrid && window.location.hash === '#saved' && savedSet.size > 0) {
    setCareerFilter('saved');
  }

  // Pre-select application role when clicking Apply buttons or arriving via ?role=
  const roleSelect = document.getElementById('careerRoleSelect');
  const selectRoleInForm = (roleValue) => {
    if (!roleSelect || !roleValue) return;
    const match = Array.from(roleSelect.options).find(
      (opt) => opt.value === roleValue || opt.textContent.toLowerCase().includes(roleValue.toLowerCase())
    );
    if (match) roleSelect.value = match.value;
  };

  if (roleSelect) {
    const params = new URLSearchParams(window.location.search);
    if (params.get('role')) {
      selectRoleInForm(params.get('role'));
    }

    document.querySelectorAll('[data-apply-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectRoleInForm(btn.getAttribute('data-apply-role'));
      });
    });
  }

  updateSavedUI();

  /* ========================================================================
     7. Accessible Quote / Risk Assessment Modal
     ======================================================================== */
  const modal = document.getElementById('quoteModal');
  const modalTitle = document.getElementById('modalServiceTitle');
  const modalServiceInput = document.getElementById('modalServiceInput');
  const closeModalBtn = document.getElementById('closeModalBtn');
  let lastFocusedEl = null;

  const openModal = (serviceName, triggerEl) => {
    if (!modal) return;
    lastFocusedEl = triggerEl || document.activeElement;
    if (modalTitle) modalTitle.textContent = `Request Risk Assessment: ${serviceName}`;
    if (modalServiceInput) modalServiceInput.value = serviceName;
    const feedback = modal.querySelector('.form-feedback');
    if (feedback) feedback.classList.remove('visible');
    modal.classList.add('open');
    document.body.classList.add('modal-open');
    const firstInput = modal.querySelector('input:not([type="hidden"]), select, button');
    if (firstInput) setTimeout(() => firstInput.focus(), 40);
  };

  const closeModal = () => {
    if (!modal || !modal.classList.contains('open')) return;
    modal.classList.remove('open');
    document.body.classList.remove('modal-open');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  };

  document.querySelectorAll('[data-open-quote]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const serviceName = btn.getAttribute('data-open-quote') || 'Integrated Security Consultation';
      openModal(serviceName, btn);
    });
  });

  if (closeModalBtn && modal) {
    closeModalBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) {
        closeModal();
      }
    });
  }

  /* ========================================================================
     8. Enterprise Form Handling (Endpoint-Ready + Inline Confirmation + Mailto)
     ======================================================================== */
  const generateRef = () => {
    const code = Math.floor(1000 + Math.random() * 9000);
    return `PMV-${new Date().getFullYear()}-${code}`;
  };

  document.querySelectorAll('form.interactive-form').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.textContent : '';
      const refId = generateRef();
      const formTitle = form.getAttribute('data-form-title') || 'Website Enquiry';
      const endpoint = form.getAttribute('data-endpoint') || '';

      // Collect labeled field values for email / endpoint payload
      const fields = [];
      form.querySelectorAll('input, select, textarea').forEach((el) => {
        if (el.type === 'checkbox' || el.type === 'file' || el.type === 'submit') return;
        const labelEl = el.id ? form.querySelector(`label[for="${el.id}"]`) : null;
        const key = (labelEl ? labelEl.textContent : el.name || 'Field').replace(/\*/g, '').trim();
        const val = el.value.trim();
        if (val) fields.push(`${key}: ${val}`);
      });

      const fileInput = form.querySelector('input[type="file"]');
      const hasAttachment = fileInput && fileInput.files && fileInput.files.length > 0;
      if (hasAttachment) {
        fields.push(`Selected CV/Document: ${fileInput.files[0].name} (please attach to email if sending directly)`);
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
      }

      let deliveredViaEndpoint = false;
      if (endpoint) {
        try {
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: { Accept: 'application/json' },
            body: new FormData(form),
          });
          deliveredViaEndpoint = response.ok;
        } catch {
          deliveredViaEndpoint = false;
        }
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }

      const subject = encodeURIComponent(`[${refId}] ${formTitle} — Phepha MV Security`);
      const body = encodeURIComponent(
        `Reference: ${refId}\nSubmission Type: ${formTitle}\n\n${fields.join('\n')}\n\nSubmitted via Phepha MV Security Website.`
      );
      const mailtoHref = `mailto:info@phephasecurity.co.za?subject=${subject}&body=${body}`;

      let feedbackBox = form.parentElement.querySelector('.form-feedback');
      if (!feedbackBox) {
        feedbackBox = document.createElement('div');
        feedbackBox.className = 'form-feedback';
        feedbackBox.setAttribute('role', 'status');
        form.insertAdjacentElement('afterend', feedbackBox);
      }

      feedbackBox.innerHTML = deliveredViaEndpoint
        ? `
          <h4>Request Received — Ref: ${refId}</h4>
          <p>Thank you. Your ${formTitle.toLowerCase()} has been transmitted to Phepha MV Security Head Office (Malelane). A specialist engineer or branch manager will respond shortly.</p>
          <div class="feedback-actions">
            <a href="tel:0137900222" class="btn btn-navy btn-sm">Call 24/7 Control: 013 790 0222</a>
          </div>
        `
        : `
          <h4>Request Prepared — Ref: ${refId}</h4>
          <p>To deliver your details directly to Phepha MV Head Office right now, click <strong>Send via Email Client</strong> below${hasAttachment ? ' and attach your selected CV file' : ''}, or call our 24/7 Malelane Control Room for immediate dispatch.</p>
          <div class="feedback-actions">
            <a href="${mailtoHref}" class="btn btn-crimson btn-sm">Send via Email Client</a>
            <a href="tel:0137900222" class="btn btn-navy btn-sm">Call HQ: 013 790 0222</a>
          </div>
        `;

      feedbackBox.classList.add('visible');
      feedbackBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      showToast(`Reference ${refId} generated.`);
      form.reset();
    });
  });
});
