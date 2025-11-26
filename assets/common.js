(() => {
  const API_BASE = '/api/inventory';
  const storageKey = 'infinity-auto-inventory-fallback';
  const sampleInventory = [
    {
      year: 2023,
      make: 'Porsche',
      model: '911',
      trim: 'Carrera S',
      price: 158000,
      mileage: 4800,
      color: 'GT Silver Metallic',
      drivetrain: 'RWD',
      transmission: '8-Speed PDK',
      fuel: 'Gasoline',
      location: 'Norfolk, VA',
      vin: 'WP0AB2A95PS123456',
      features: ['Sport Chrono', 'BOSE Audio', 'Premium Package', 'Heated/Ventilated Seats'],
      description: 'Highly optioned Carrera S with Sport Chrono, PASM, and Premium Package. Fresh service and paint protection film on the front clip.',
      photos: [
        'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1600&q=80',
        'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1600&q=80',
        'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1600&q=80'
      ]
    },
    {
      year: 2022,
      make: 'Mercedes-Benz',
      model: 'S 580',
      trim: '4MATIC',
      price: 112500,
      mileage: 12500,
      color: 'Obsidian Black',
      drivetrain: 'AWD',
      transmission: '9-Speed Automatic',
      fuel: 'Gasoline',
      location: 'Norfolk, VA',
      vin: 'W1K6G7GB3NA123456',
      features: ['Executive Rear Seat', 'Burmester 4D Audio', 'Driver Assistance', 'Soft-Close Doors'],
      description: 'Flagship S-Class with Executive Rear Seat and Driver Assistance. Meticulous condition, single owner, clean history.',
      photos: [
        'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1600&q=80',
        'https://images.unsplash.com/photo-1502877828070-33dc21bbe8f5?auto=format&fit=crop&w=1600&q=80',
        'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1600&q=80'
      ]
    },
    {
      year: 2021,
      make: 'BMW',
      model: 'X5',
      trim: 'xDrive40i M Sport',
      price: 68900,
      mileage: 22800,
      color: 'Mineral White',
      drivetrain: 'AWD',
      transmission: '8-Speed Automatic',
      fuel: 'Gasoline',
      location: 'Virginia Beach, VA',
      vin: '5UXCR6C09M9D12345',
      features: ['M Sport Package', 'Driving Assistance Pro', 'Air Suspension', 'Panoramic Roof'],
      description: 'M Sport X5 with air suspension and full driver assistance suite. Just serviced with fresh tires.',
      photos: [
        'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=1600&q=80',
        'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1600&q=80',
        'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1600&q=80'
      ]
    },
    {
      year: 2020,
      make: 'Tesla',
      model: 'Model Y',
      trim: 'Performance',
      price: 52900,
      mileage: 18500,
      color: 'Pearl White Multi-Coat',
      drivetrain: 'AWD',
      transmission: 'Single-Speed',
      fuel: 'EV',
      location: 'Chesapeake, VA',
      vin: '5YJYGDEF1LF012345',
      features: ['Performance Upgrade', 'Full Self-Driving Capability', '21" Uberturbine Wheels', 'Premium Interior'],
      description: 'Performance Model Y with FSD and Uberturbine wheels. Recent software update, dual-motor all-wheel drive.',
      photos: [
        'https://images.unsplash.com/photo-1619767886558-efdc259cde1d?auto=format&fit=crop&w=1600&q=80',
        'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1600&q=80',
        'https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?auto=format&fit=crop&w=1600&q=80'
      ]
    },
    {
      year: 2019,
      make: 'Audi',
      model: 'Q8',
      trim: 'Prestige',
      price: 55900,
      mileage: 29800,
      color: 'Daytona Gray Pearl',
      drivetrain: 'quattro AWD',
      transmission: '8-Speed Automatic',
      fuel: 'Gasoline',
      location: 'Norfolk, VA',
      vin: 'WA1EVAF18KD012345',
      features: ['Adaptive Air Suspension', 'Driver Assistance', 'Head-Up Display', 'Bang & Olufsen Audio'],
      description: 'Well-equipped Q8 Prestige with adaptive air and Bang & Olufsen. Detailed and inspected, ready for delivery.',
      photos: [
        'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1600&q=80',
        'https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=1600&q=80',
        'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1600&q=80'
      ]
    }
  ];

  const readLocal = () => {
    try {
      const data = localStorage.getItem(storageKey);
      return data ? JSON.parse(data) : [];
    } catch (err) {
      return [];
    }
  };

  const writeLocal = (items) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch (err) {
      console.error('Failed local write', err);
    }
  };

  const withFallback = async (fn, fallback) => {
    try {
      return await fn();
    } catch (err) {
      console.warn('Backend unavailable, falling back to local storage', err);
      return fallback();
    }
  };

  const list = () =>
    withFallback(
      async () => {
        const res = await fetch(API_BASE);
        if (!res.ok) throw new Error('list failed');
        return res.json();
      },
      () => readLocal()
    );

  const addMany = (items) =>
    withFallback(
      async () => {
        const res = await fetch(API_BASE, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(Array.isArray(items) ? items : [items])
        });
        if (!res.ok) throw new Error('add failed');
        return res.json();
      },
      () => {
        const current = readLocal();
        const next = [...items.map((i) => ({ ...i, createdAt: Date.now() })), ...current];
        writeLocal(next);
        return next;
      }
    );

  const clearAll = () =>
    withFallback(
      async () => {
        const res = await fetch(API_BASE, { method: 'DELETE' });
        if (!res.ok) throw new Error('delete failed');
        return [];
      },
      () => {
        writeLocal([]);
        return [];
      }
    );

  const removeOne = (id) =>
    withFallback(
      async () => {
        const res = await fetch(`${API_BASE}?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('delete failed');
        return true;
      },
      () => {
        const current = readLocal().filter((v) => v.id !== id);
        writeLocal(current);
        return true;
      }
    );

  const seedSamples = () =>
    withFallback(
      async () => {
        const res = await fetch(`${API_BASE}?seed=true`, { method: 'POST' });
        if (!res.ok) throw new Error('seed failed');
        return res.json();
      },
      () => {
        writeLocal(sampleInventory);
        return sampleInventory;
      }
    );

  window.InventoryStore = {
    list,
    addMany,
    clearAll,
    removeOne,
    seedSamples,
    sampleInventory
  };
})();
