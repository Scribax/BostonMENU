const fetch = require('node-fetch');

console.log('🧪 PRUEBA FINAL: Toggle de delivery gratis funcionando');

const testCoordinates = [
  {
    name: 'Zona 1 - Centro (ACTIVA)',
    lat: -34.6158,
    lng: -68.3307,
    expected: '🟢 Debería mostrar delivery gratis habilitado',
    minimo: 8000
  },
  {
    name: 'Zona 2 - Intermedia (ACTIVA)', 
    lat: -34.614,
    lng: -68.328,
    expected: '🟢 Debería mostrar delivery gratis habilitado',
    minimo: 12000
  },
  {
    name: 'Zona 3 - Exterior (INACTIVA)',
    lat: -34.625,
    lng: -68.340,
    expected: '🔴 Debería mostrar delivery gratis DESHABILITADO',
    minimo: 15000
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
  console.log('\n🎯 RESULTADOS DE LA PRUEBA FINAL:');
  console.log('='.repeat(80));
  
  let allPassed = true;
  
  for (const coords of testCoordinates) {
    console.log(`\n🧪 ${coords.name}:`);
    console.log(`   📍 Coordenadas: ${coords.lat}, ${coords.lng}`);
    console.log(`   🎯 Esperado: ${coords.expected}`);
    
    const result = await testAPI(coords);
    
    if (result.success) {
      const zone = result.zone;
      const status = zone.free_delivery_enabled === 1 ? '🟢 ACTIVO' : '🔴 INACTIVO';
      const isCorrect = (
        (coords.name.includes('ACTIVA') && zone.free_delivery_enabled === 1) ||
        (coords.name.includes('INACTIVA') && zone.free_delivery_enabled === 0)
      );
      
      console.log(`   ✅ Respuesta de API:`);
      console.log(`      - Zona: ${zone.name} (ID: ${zone.id})`);
      console.log(`      - Delivery gratis: ${status} (${zone.free_delivery_enabled})`);
      console.log(`      - Costo: $${zone.delivery_cost}`);
      console.log(`      - Mínimo gratis: $${zone.free_delivery_minimum}`);
      console.log(`      - Distancia: ${result.distance}km`);
      console.log(`   🎯 Estado: ${isCorrect ? '✅ CORRECTO' : '❌ INCORRECTO'}`);
      
      if (!isCorrect) allPassed = false;
      
    } else {
      console.log(`   ❌ Error: ${result.error}`);
      allPassed = false;
    }
    
    await new Promise(resolve => setTimeout(resolve, 300));
  }
  
  console.log('\n' + '='.repeat(80));
  console.log(`🏁 RESULTADO FINAL: ${allPassed ? '✅ TODAS LAS PRUEBAS PASARON' : '❌ ALGUNAS PRUEBAS FALLARON'}`);
  
  if (allPassed) {
    console.log('\n🎉 ¡EL TOGGLE DE DELIVERY GRATIS ESTÁ FUNCIONANDO CORRECTAMENTE!');
    console.log('\n📋 Próximos pasos:');
    console.log('   1. Probar el admin panel para cambiar el toggle');
    console.log('   2. Probar el checkout del cliente con diferentes montos');
    console.log('   3. Verificar que los mensajes se muestren correctamente');
    
    console.log('\n🛒 Casos de prueba en el checkout:');
    console.log(`   • Agrega productos por menos de $8,000 → zona 1 debería mostrar "Agrega $X más"`);
    console.log(`   • Agrega productos por más de $8,000 → zona 1 debería mostrar "¡DELIVERY GRATIS!"`);
    console.log(`   • En zona 3 (exterior) → siempre debería mostrar "Costo fijo: $5,000"`);
  }
};

main();