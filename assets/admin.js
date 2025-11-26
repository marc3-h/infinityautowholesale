(() => {
  const vehicleForm = document.getElementById('vehicleForm');
  const adminStatus = document.getElementById('adminStatus');
  const inventoryGrid = document.getElementById('adminInventory');
  const clearSample = document.getElementById('clearSample');
  const importFile = document.getElementById('importFile');
  const exportData = document.getElementById('exportData');

  const money = (value) =>
    Number(value).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const mileageFormat = (value) => `${Number(value).toLocaleString()} mi`;

  const toArray = (value) =>
    value
      .split(/\r?\n|,/)
      .map((v) => v.trim())
      .filter(Boolean);

  const handlePhotoUploads = async (files) => {
    if (!files?.length) return [];
    const readers = [...files].map(
      (file) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        })
    );
    return Promise.all(readers);
  };

  const buildCard = (item) => {
    const image = item.photos?.[0];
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
        <div class="actions">
          <button class="btn ghost" data-action="remove">Remove</button>
        </div>
      </div>
    `;
    card.querySelector('[data-action="remove"]').addEventListener('click', async () => {
      await window.InventoryStore.removeOne(item.id);
      renderInventory();
      adminStatus.textContent = 'Vehicle removed.';
    });
    return card;
  };

  const renderInventory = async () => {
    const items = await window.InventoryStore.list();
    inventoryGrid.innerHTML = '';
    if (!items.length) {
      inventoryGrid.innerHTML = '<div class="empty-card"><div class="badge">Empty</div><p>No vehicles stored yet.</p></div>';
      return;
    }
    items.forEach((item) => inventoryGrid.appendChild(buildCard(item)));
  };

  const handleVehicleSubmit = async (event) => {
    event.preventDefault();
    adminStatus.textContent = '';

    const formData = new FormData(vehicleForm);
    const uploads = await handlePhotoUploads(formData.getAll('photoUpload'));

    const features = toArray(formData.get('features') || '');
    const photos = [
      ...toArray(formData.get('photos') || ''),
      ...uploads
    ].filter(Boolean);

    const newVehicle = {
      createdAt: Date.now(),
      year: formData.get('year'),
      make: formData.get('make'),
      model: formData.get('model'),
      trim: formData.get('trim'),
      price: Number(formData.get('price')) || null,
      mileage: Number(formData.get('mileage')) || null,
      color: formData.get('color'),
      drivetrain: formData.get('drivetrain'),
      transmission: formData.get('transmission'),
      fuel: formData.get('fuel'),
      location: formData.get('location'),
      vin: formData.get('vin'),
      features,
      description: formData.get('description'),
      photos
    };

    await window.InventoryStore.addMany([newVehicle]);
    renderInventory();
    vehicleForm.reset();
    adminStatus.textContent = 'Vehicle added. Check the public site to confirm.';
  };

  const handleClearSample = async () => {
    await window.InventoryStore.clearAll();
    renderInventory();
    adminStatus.textContent = 'All inventory cleared. Add your vehicles now.';
  };

  const handleExport = async () => {
    const data = await window.InventoryStore.list();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'inventory-export.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) throw new Error('Invalid format');
      await window.InventoryStore.addMany(parsed);
      renderInventory();
      adminStatus.textContent = 'Inventory imported. Public site will reflect it.';
    } catch (err) {
      adminStatus.textContent = 'Import failed. Ensure this is a valid JSON export.';
    } finally {
      event.target.value = '';
    }
  };

  const init = async () => {
    await renderInventory();
    vehicleForm.addEventListener('submit', handleVehicleSubmit);
    clearSample.addEventListener('click', handleClearSample);
    exportData.addEventListener('click', handleExport);
    importFile.addEventListener('change', handleImport);
  };

  init();
})();
