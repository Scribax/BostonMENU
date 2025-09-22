const fetch = require('node-fetch');

console.log('🧪 Probando coordenadas extremas para llegar a zona 3 (INACTIVA)');

const extremeCoordinates = [
  {
    name: 'Muy lejos del centro',
    lat: -34.640,
    lng: -68.360,
    description: 'Coordenadas más alejadas del centro'
  },
  {
    name: 'Extremo sur',
    lat: -34.650,
    lng: -68.330,
    description: 'Más al sur de San Rafael'
  },
  {
    name: 'Extremo oeste',
    lat: -34.620,
    lng: -68.370,
    description: 'Más al oeste'
  }
];

const testAPI = async (coords) => {
  try {
    const response = await fetch('http://localhost:3001/api/zones/calculate-delivery', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        latitude: coords.lat,
        longitude: coords.lng
      })
    });

    if (response.ok) {
      const data = await response.json();
      return data;
    } else {
      return { success: false, error: `HTTP ${response.status}` };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const main = async () => {
  console.log('\n🎯 Probando coordenadas extremas:');
  
  for (const coords of extremeCoordinates) {
    console.log(`\n📍 ${coords.name}:`);
    console.log(`   Coordenadas: ${coords.lat}, ${coords.lng}`);
    console.log(`   ${coords.description}`);
    
    const result = await testAPI(coords);
    
    if (result.success) {
      const zone = result.zone;
      const status = zone.free_delivery_enabled === 1 ? '🟢 ACTIVO' : '🔴 INACTIVO';
      
      console.log(`   ✅ Resultado:`);
      console.log(`      - Zona: ${zone.name} (ID: ${zone.id})`);
      console.log(`      - Delivery gratis: ${status} (${zone.free_delivery_enabled})`);
      console.log(`      - Distancia: ${result.distance}km`);
      console.log(`      - Costo: $${zone.delivery_cost}`);
      
      if (zone.id === 3) {
        console.log(`   🎯 ¡ENCONTRAMOS ZONA 3! Estado: ${status}`);
        if (zone.free_delivery_enabled === 0) {
          console.log(`   ✅ Perfecto: Zona 3 está INACTIVA como esperamos`);
        }
      }
    } else {
      console.log(`   ❌ Error o fuera de rango: ${result.error || 'Sin zona disponible'}`);
      console.log(`   (Esto podría significar que está muy lejos para delivery)`);
    }
    
    await new Promise(resolve => setTimeout(resolve, 300));
  }
};

main();