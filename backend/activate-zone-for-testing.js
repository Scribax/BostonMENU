const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'src/database/orderflow.db');
const db = new sqlite3.Database(dbPath);

console.log('🧪 Activando zona 2 para pruebas del checkout...');

const main = async () => {
  try {
    console.log('\n1️⃣ Activando delivery gratis en zona 2...');
    await new Promise((resolve) => {
      db.run('UPDATE delivery_zones SET free_delivery_enabled = 1 WHERE id = 2', function(err) {
        if (err) {
          console.error('❌ Error al activar zona:', err);
        } else if (this.changes > 0) {
          console.log('✅ Zona 2 activada correctamente');
        } else {
          console.log('⚠️ No se encontró zona con ID 2');
        }
        resolve();
      });
    });

    console.log('\n2️⃣ Estado actual de las zonas:');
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

    console.log('\n🚀 ¡Zona 2 activada! Ahora puedes probar:');
    console.log('   1. El checkout con direcciones que caigan en zona 2');
    console.log('   2. Verificar que muestre el mensaje de delivery gratis');
    console.log('   3. Probar con montos por debajo y por encima del mínimo ($12,000)');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    db.close();
  }
};

main();