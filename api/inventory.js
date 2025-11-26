export default async function handler(req, res) {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS'
  };

  if (req.method === 'OPTIONS') {
    res.writeHead(200, corsHeaders);
    res.end('ok');
    return;
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;

  const sampleData = [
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

  if (!url || !key) {
    res.writeHead(500, corsHeaders);
    res.end(JSON.stringify({ error: 'Supabase environment vars missing' }));
    return;
  }

  const table = `${url}/rest/v1/vehicles`;
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    Prefer: 'return=representation'
  };

  const respond = (statusCode, body) => {
    res.writeHead(statusCode, corsHeaders);
    res.end(JSON.stringify(body));
  };

  try {
    if (req.method === 'GET') {
      const response = await fetch(`${table}?select=*`, { headers });
      const data = await response.json();
      if (!response.ok) {
        console.error('GET /vehicles failed', response.status, data);
        throw new Error(JSON.stringify(data));
      }
      respond(200, data);
      return;
    }

    if (req.method === 'POST') {
      const seed = req.url.includes('seed=true');
      let payload = [];
      if (seed) {
        payload = sampleData;
      } else {
        const bodyText = req.body ? req.body.toString() : '';
        const body = bodyText ? JSON.parse(bodyText) : [];
        payload = Array.isArray(body) ? body : [body];
      }
      const withIds = payload.map((item) => ({
        ...item,
        id: item.id || (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString()),
        createdAt: item.createdAt || Date.now()
      }));
      const response = await fetch(table, {
        method: 'POST',
        headers,
        body: JSON.stringify(withIds)
      });
      const data = await response.json();
      if (!response.ok) {
        console.error('POST /vehicles failed', response.status, data);
        throw new Error(JSON.stringify(data));
      }
      respond(200, data);
      return;
    }

    if (req.method === 'DELETE') {
      const urlObj = new URL(req.url, `http://${req.headers.host}`);
      const id = urlObj.searchParams.get('id');
      if (id) {
        const response = await fetch(`${table}?id=eq.${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers
        });
        if (!response.ok) throw new Error('delete failed');
        respond(200, { ok: true, deleted: id });
        return;
      } else {
        const response = await fetch(table, { method: 'DELETE', headers });
        if (!response.ok) throw new Error('delete failed');
        respond(200, { ok: true });
        return;
      }
    }

    respond(405, { error: 'Method not allowed' });
  } catch (err) {
    console.error('Function error', err);
    respond(500, { error: err.message || 'Server error' });
  }
}
