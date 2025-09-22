const fetch = require('node-fetch');

console.log('🧪 Probando múltiples zonas para identificar la base de datos activa...');

const testCoordinates = [
  {
    name: 'Zona 1 (Centro)',
    lat: -34.6158,
    lng: -68.3307,
    expected: 'Zona 1 debería estar ACTIVA según nuestra BD'
  },
  {
    name: 'Zona 2 (Intermedia)', 
    lat: -34.614,
    lng: -68.328,
    expected: 'Zona 2 debería estar INACTIVA según nuestra BD'
  },
  {
    name: 'Zona 3 (Exterior)',
    lat: -34.62,
    lng: -68.34,
    expected: 'Zona 3 debería estar INACTIVA según nuestra BD'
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
      console.log(`❌ Error ${response.status} para ${coords.name}`);
      return null;
    }
  } catch (error) {
    console.log(`❌ Error de conexión para ${coords.name}:`, error.message);
    return null;
  }
};

const main = async () => {
  console.log('\n📊 Resultados de las pruebas:');
  console.log('='.repeat(70));
  
  for (const coords of testCoordinates) {
    console.log(`\n🎯 Probando ${coords.name}:`);
    console.log(`   Coordenadas: ${coords.lat}, ${coords.lng}`);
    console.log(`   Esperado: ${coords.expected}`);
    
    const result = await testAPI(coords);
    
    if (result && result.success) {
      const zone = result.zone;
      const status = zone.free_delivery_enabled === 1 ? '🟢 ACTIVO' : '🔴 INACTIVO';
      
      console.log(`   ✅ Resultado:`);
      console.log(`      - Zona: ${zone.name} (ID: ${zone.id})`);
      console.log(`      - Delivery gratis: ${status} (${zone.free_delivery_enabled})`);
      console.log(`      - Costo: $${zone.delivery_cost}`);
      console.log(`      - Mínimo gratis: $${zone.free_delivery_minimum}`);
      console.log(`      - Distancia: ${result.distance}km`);
    } else {
      console.log(`   ❌ No se pudo obtener respuesta válida`);
    }
    
    // Pequeña pausa entre requests
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  console.log('\n🔍 Análisis:');
  console.log('Si los valores de free_delivery_enabled no coinciden con lo esperado,');
  console.log('significa que el servidor está usando una base de datos diferente.');
  
  console.log('\n💡 Próximos pasos:');
  console.log('1. Verificar qué archivo de base de datos está usando el servidor');
  console.log('2. Actualizar la base de datos correcta');
  console.log('3. Probar el frontend del checkout');
};

main();