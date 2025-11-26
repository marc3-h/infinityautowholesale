(() => {
  const inventoryGrid = document.getElementById('inventoryGrid');
  const searchInput = document.getElementById('searchInput');
  const sortSelect = document.getElementById('sortSelect');
  const contactForm = document.getElementById('contactForm');
  const contactStatus = document.getElementById('contactStatus');
  const modal = document.getElementById('vehicleModal');
  const closeModal = document.getElementById('closeModal');
  const modalImage = document.getElementById('modalImage');
  const modalThumbs = document.getElementById('modalThumbs');
  const modalTitle = document.getElementById('modalTitle');
  const modalPrice = document.getElementById('modalPrice');
  const modalSubtitle = document.getElementById('modalSubtitle');
  const modalSpecs = document.getElementById('modalSpecs');
  const modalDescription = document.getElementById('modalDescription');
  const modalFeatures = document.getElementById('modalFeatures');
  const yearSpan = document.getElementById('year');
  const financePrice = document.getElementById('financePrice');
  const financeDown = document.getElementById('financeDown');
  const financeTerm = document.getElementById('financeTerm');
  const financeApr = document.getElementById('financeApr');
  const calcPaymentBtn = document.getElementById('calcPayment');
  const requestQuoteBtn = document.getElementById('requestQuote');
  const makeOfferBtn = document.getElementById('makeOffer');
  const calcResult = document.getElementById('calcResult');
  const quoteOfferForm = document.getElementById('quoteOfferForm');
  const quoteOfferIntent = document.getElementById('quoteOfferIntent');
  const quoteOfferVehicle = document.getElementById('quoteOfferVehicle');
  const quoteOfferStatus = document.getElementById('quoteOfferStatus');
  const quoteOfferCancel = document.getElementById('quoteOfferCancel');

  const money = (value) =>
    Number(value).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  const mileageFormat = (value) => `${Number(value).toLocaleString()} mi`;

  const renderEmpty = () => {
    inventoryGrid.innerHTML = `
      <div class="empty-card">
        <div class="badge">Live status</div>
        <h3>Inventory arriving</h3>
        <p>Vehicles will display here as soon as they are added to the admin portal.</p>
      </div>
    `;
    inventoryGrid.classList.add('empty-state');
  };

  const buildCard = (item) => {
    const image = item.photos?.[0];
    const feature = item.features?.[0];
    const chipList = [
      item.mileage ? mileageFormat(item.mileage) : null,
      item.drivetrain,
      item.transmission,
      item.fuel,
      item.location
    ].filter(Boolean);

    const card = document.createElement('article');
    card.className = 'vehicle-card';
    card.innerHTML = `
      <div class="vehicle-media">${image ? `<img src="${image}" alt="${item.make} ${item.model}">` : ''}</div>
      <div class="vehicle-body">
        <div class="vehicle-title">${item.year} ${item.make} ${item.model} ${item.trim || ''}</div>
        <div class="vehicle-price">${item.price ? money(item.price) : 'Call for price'}</div>
        <div class="specs">
          ${chipList.map((c) => `<span class="chip">${c}</span>`).join('')}
        </div>
        ${feature ? `<div class="muted tiny">${feature}</div>` : ''}
      </div>
    `;

    card.addEventListener('click', () => openModal(item));
    return card;
  };

  const renderInventory = async () => {
    const query = searchInput.value.toLowerCase().trim();
    const sort = sortSelect.value;
    const items = await window.InventoryStore.list();

    const filtered = items
      .filter((item) => {
        const text = `${item.year} ${item.make} ${item.model} ${item.trim || ''}`.toLowerCase();
        return text.includes(query);
      })
      .sort((a, b) => {
        if (sort === 'newest') return b.createdAt - a.createdAt;
        if (sort === 'priceLow') return (a.price || 0) - (b.price || 0);
        if (sort === 'priceHigh') return (b.price || 0) - (a.price || 0);
        if (sort === 'mileageLow') return (a.mileage || 0) - (b.mileage || 0);
        return 0;
      });

    if (!filtered.length) {
      renderEmpty();
      return;
    }

    inventoryGrid.innerHTML = '';
    inventoryGrid.classList.remove('empty-state');
    filtered.forEach((item) => inventoryGrid.appendChild(buildCard(item)));
  };

  const openModal = (item) => {
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    const photos = item.photos && item.photos.length ? item.photos : [];
    modalTitle.textContent = `${item.year} ${item.make} ${item.model} ${item.trim || ''}`.trim();
    modalPrice.textContent = item.price ? money(item.price) : 'Call for price';
    modalSubtitle.textContent = [item.drivetrain, item.transmission, item.location].filter(Boolean).join(' | ');
    modalDescription.textContent = item.description || '';
    modalSpecs.innerHTML = '';
    [
      item.mileage ? mileageFormat(item.mileage) : null,
      item.fuel,
      item.vin ? `VIN: ${item.vin}` : null
    ]
      .filter(Boolean)
      .forEach((spec) => {
        const li = document.createElement('li');
        li.textContent = spec;
        modalSpecs.appendChild(li);
      });

    modalFeatures.innerHTML = '';
    (item.features || []).forEach((feat) => {
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.textContent = feat;
      modalFeatures.appendChild(chip);
    });

    modalThumbs.innerHTML = '';
    if (photos.length) {
      modalImage.src = photos[0];
      photos.forEach((src) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.innerHTML = `<img src="${src}" alt="Vehicle photo thumbnail">`;
        btn.addEventListener('click', () => (modalImage.src = src));
        modalThumbs.appendChild(btn);
      });
    } else {
      modalImage.removeAttribute('src');
      modalThumbs.innerHTML = '<p class="muted tiny">No photos yet.</p>';
    }

    if (financePrice) financePrice.value = item.price || '';
    if (financeDown) financeDown.value = 0;
    if (financeTerm) financeTerm.value = 60;
    if (financeApr) financeApr.value = 6.9;
    if (calcResult) calcResult.textContent = '';
    if (quoteOfferForm) quoteOfferForm.hidden = true;
    requestQuoteBtn?.setAttribute('data-title', modalTitle.textContent);
    makeOfferBtn?.setAttribute('data-title', modalTitle.textContent);
  };

  const closeModalHandler = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
  };

  const handlePaymentCalc = () => {
    const price = Number(financePrice?.value || 0);
    const down = Number(financeDown?.value || 0);
    const term = Number(financeTerm?.value || 0);
    const apr = Number(financeApr?.value || 0);
    if (!price || !term) {
      calcResult.textContent = 'Enter price and term to calculate.';
      return;
    }
    const principal = Math.max(price - down, 0);
    const monthlyRate = apr > 0 ? apr / 100 / 12 : 0;
    const monthly =
      monthlyRate === 0
        ? principal / term
        : (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -term));
    calcResult.textContent = `Estimated monthly: ${money(monthly)} (excludes taxes/fees)`;
  };

  const handleQuickLink = (type) => {
    const title = requestQuoteBtn?.getAttribute('data-title') || '';
    if (quoteOfferForm) {
      quoteOfferForm.hidden = false;
      quoteOfferIntent.value = type;
      quoteOfferVehicle.value = title;
      quoteOfferStatus.textContent = '';
    }
  };

  const submitNetlifyForm = async (formEl, statusEl) => {
    const formData = new FormData(formEl);
    const encoded = new URLSearchParams(formData).toString();
    try {
      await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: encoded
      });
      if (statusEl) statusEl.textContent = 'Sent. We will reply shortly.';
      formEl.reset();
    } catch (err) {
      if (statusEl) statusEl.textContent = 'There was an issue sending. Please try again.';
    }
  };

  const handleContactSubmit = (event) => {
    event.preventDefault();
    submitNetlifyForm(contactForm, contactStatus);
  };

  const handleQuoteOfferSubmit = (event) => {
    event.preventDefault();
    submitNetlifyForm(quoteOfferForm, quoteOfferStatus);
    quoteOfferForm.hidden = true;
  };

  const attachEvents = () => {
    searchInput.addEventListener('input', renderInventory);
    sortSelect.addEventListener('change', renderInventory);
    closeModal.addEventListener('click', closeModalHandler);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModalHandler();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) closeModalHandler();
    });
    contactForm?.addEventListener('submit', handleContactSubmit);
    calcPaymentBtn?.addEventListener('click', handlePaymentCalc);
    requestQuoteBtn?.addEventListener('click', () => handleQuickLink('quote'));
    makeOfferBtn?.addEventListener('click', () => handleQuickLink('offer'));
    quoteOfferForm?.addEventListener('submit', handleQuoteOfferSubmit);
    quoteOfferCancel?.addEventListener('click', () => {
      quoteOfferForm.hidden = true;
      quoteOfferStatus.textContent = '';
    });
  };

  const init = async () => {
    yearSpan.textContent = new Date().getFullYear();
    modal.hidden = true;
    const current = await window.InventoryStore.list();
    if (!current.length) {
      await window.InventoryStore.seedSamples();
    }
    await renderInventory();
    attachEvents();
  };

  init();
})();
