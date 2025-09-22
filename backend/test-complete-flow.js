const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fetch = require('node-fetch');

const dbPath = path.join(__dirname, 'src/database/orderflow.db');
const db = new sqlite3.Database(dbPath);

console.log('🧪 Prueba completa del flujo de delivery gratis...');

const main = async () => {
  try {
    console.log('\n1️⃣ Activando delivery gratis en zona 1...');
    await new Promise((resolve) => {
      db.run('UPDATE delivery_zones SET free_delivery_enabled = 1 WHERE id = 1', function(err) {
        if (err) {
          console.error('❌ Error al activar zona:', err);
        } else if (this.changes > 0) {
          console.log('✅ Zona 1 activada correctamente');
        } else {
          console.log('⚠️ No se encontró zona con ID 1');
        }
        resolve();
      });
    });

    console.log('\n2️⃣ Desactivando delivery gratis en zona 2...');
    await new Promise((resolve) => {
      db.run('UPDATE delivery_zones SET free_delivery_enabled = 0 WHERE id = 2', function(err) {
        if (err) {
          console.error('❌ Error al desactivar zona:', err);
        } else if (this.changes > 0) {
          console.log('✅ Zona 2 desactivada correctamente');
        } else {
          console.log('⚠️ No se encontró zona con ID 2');
        }
        resolve();
      });
    });

    console.log('\n3️⃣ Estado final de las zonas:');
    await new Promise((resolve) => {
      db.all('SELECT * FROM delivery_zones ORDER BY id', (err, zones) => {
        if (err) {
          console.error('❌ Error al consultar zonas:', err);
          resolve();
          return;
        }
        
        console.log('='.repeat(60));
        zones.forEach(zone => {
          const freeDeliveryStatus = zone.free_delivery_enabled === 1 ? '🟢 ACTIVO' : '🔴 INACTIVO';
          console.log(`ID ${zone.id}: ${zone.name}`);
          console.log(`   📦 Delivery gratis: ${freeDeliveryStatus} (${zone.free_delivery_enabled})`);
          console.log(`   💰 Costo: $${zone.delivery_cost}`);
          console.log(`   🎯 Mínimo para gratis: $${zone.free_delivery_minimum}`);
          console.log('');
        });
        resolve();
      });
    });

    console.log('\n4️⃣ Probando APIs una vez que inicies el servidor...');
    console.log('📋 Pruebas recomendadas:');
    console.log('   • Coordenadas para zona 1 (ACTIVA): -34.6158, -68.3307');
    console.log('   • Coordenadas para zona 2 (INACTIVA): -34.614, -68.328');
    
    console.log('\n🚀 Para probar:');
    console.log('   1. Inicia el servidor: npm run dev');
    console.log('   2. Prueba la API con: node test-delivery-api.js');
    console.log('   3. Verifica el frontend en el checkout');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    db.close();
  }
};

main();