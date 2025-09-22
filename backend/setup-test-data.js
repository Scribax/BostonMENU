const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'src/database/orderflow.db');
const db = new sqlite3.Database(dbPath);

console.log('🧪 Configurando datos de prueba para el toggle de delivery gratis...');

const main = async () => {
  try {
    console.log('\n1️⃣ Configurando estados de prueba:');
    
    // Zona 1: ACTIVADA (para probar con coordenadas del centro)
    await new Promise((resolve) => {
      db.run('UPDATE delivery_zones SET free_delivery_enabled = 1 WHERE id = 1', function(err) {
        if (err) {
          console.error('❌ Error al activar zona 1:', err);
        } else {
          console.log('✅ Zona 1 (Centro): ACTIVADA');
        }
        resolve();
      });
    });
    
    // Zona 2: ACTIVADA (para probar con coordenadas intermedias)
    await new Promise((resolve) => {
      db.run('UPDATE delivery_zones SET free_delivery_enabled = 1 WHERE id = 2', function(err) {
        if (err) {
          console.error('❌ Error al activar zona 2:', err);
        } else {
          console.log('✅ Zona 2 (Intermedia): ACTIVADA');
        }
        resolve();
      });
    });
    
    // Zona 3: DESACTIVADA (para probar el comportamiento cuando está deshabilitado)
    await new Promise((resolve) => {
      db.run('UPDATE delivery_zones SET free_delivery_enabled = 0 WHERE id = 3', function(err) {
        if (err) {
          console.error('❌ Error al desactivar zona 3:', err);
        } else {
          console.log('✅ Zona 3 (Exterior): DESACTIVADA');
        }
        resolve();
      });
    });

    console.log('\n2️⃣ Estado final de las zonas:');
    await new Promise((resolve) => {
      db.all('SELECT * FROM delivery_zones ORDER BY id', (err, zones) => {
        if (err) {
          console.error('❌ Error al consultar zonas:', err);
          resolve();
          return;
        }
        
        console.log('='.repeat(70));
        zones.forEach(zone => {
          const freeDeliveryStatus = zone.free_delivery_enabled === 1 ? '🟢 ACTIVO' : '🔴 INACTIVO';
          console.log(`ID ${zone.id}: ${zone.name}`);
          console.log(`   📦 Delivery gratis: ${freeDeliveryStatus} (valor: ${zone.free_delivery_enabled})`);
          console.log(`   📍 Radio: ${zone.radius_km}km`);
          console.log(`   💰 Costo: $${zone.delivery_cost}`);
          console.log(`   🎯 Mínimo para gratis: $${zone.free_delivery_minimum}`);
          console.log('');
        });
        resolve();
      });
    });

    console.log('\n🧪 Coordenadas para pruebas:');
    console.log('📍 Para zona 1 (ACTIVA): -34.6158, -68.3307');
    console.log('📍 Para zona 2 (ACTIVA): -34.614, -68.328');
    console.log('📍 Para zona 3 (INACTIVA): necesitamos coordenadas más lejanas');
    
    console.log('\n🎯 Casos de prueba en el checkout:');
    console.log('1. Zona activa + subtotal < mínimo → Mostrar "Agrega $X para delivery gratis"');
    console.log('2. Zona activa + subtotal ≥ mínimo → Mostrar "¡DELIVERY GRATIS!"');
    console.log('3. Zona inactiva → Mostrar "Costo fijo de delivery: $X"');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    db.close();
    console.log('\n✅ Configuración completada. Los servidores ya están usando estos datos.');
  }
};

main();