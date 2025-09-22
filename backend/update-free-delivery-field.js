const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Usar la base de datos correcta
const dbPath = path.join(__dirname, 'src/database/orderflow.db');
console.log('🔧 Actualizando base de datos:', dbPath);

const db = new sqlite3.Database(dbPath);

// Función principal
const main = async () => {
  try {
    console.log('\n1️⃣ Verificando estructura actual...');
    
    // Verificar si la columna ya existe
    await new Promise((resolve) => {
      db.all("PRAGMA table_info(delivery_zones)", (err, rows) => {
        if (err) {
          console.error('❌ Error al obtener info de tabla:', err);
          resolve();
          return;
        }
        
        const hasColumn = rows.some(row => row.name === 'free_delivery_enabled');
        console.log('\n📊 Columnas actuales de delivery_zones:');
        rows.forEach(row => {
          console.log(`   - ${row.name}: ${row.type} ${row.notnull ? '(NOT NULL)' : ''} ${row.dflt_value ? `DEFAULT ${row.dflt_value}` : ''}`);
        });
        
        if (hasColumn) {
          console.log('\n✅ La columna free_delivery_enabled ya existe');
          resolve();
        } else {
          console.log('\n⚠️ La columna free_delivery_enabled NO existe, agregándola...');
          
          // Agregar la columna
          db.run('ALTER TABLE delivery_zones ADD COLUMN free_delivery_enabled INTEGER DEFAULT 1', (err) => {
            if (err) {
              console.error('❌ Error al agregar columna:', err);
            } else {
              console.log('✅ Columna free_delivery_enabled agregada correctamente');
            }
            resolve();
          });
        }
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
          console.log(`   📍 Radio: ${zone.radius_km}km`);
          console.log(`   💰 Costo: $${zone.delivery_cost}`);
          console.log(`   🎯 Mínimo delivery gratis: $${zone.free_delivery_minimum || 'N/A'}`);
          console.log(`   📦 Delivery gratis: ${freeDeliveryStatus} (${zone.free_delivery_enabled})`);
          console.log(`   ⏱️ Tiempo: ${zone.estimated_time_min}-${zone.estimated_time_max} min`);
          console.log('');
        });
        resolve();
      });
    });
    
    console.log('\n3️⃣ Probando desactivar zona ID 2...');
    await new Promise((resolve) => {
      db.run('UPDATE delivery_zones SET free_delivery_enabled = 0 WHERE id = 2', function(err) {
        if (err) {
          console.error('❌ Error al actualizar zona:', err);
        } else if (this.changes > 0) {
          console.log('✅ Zona 2 desactivada correctamente');
        } else {
          console.log('⚠️ No se encontró zona con ID 2');
        }
        resolve();
      });
    });
    
    console.log('\n4️⃣ Estado final de las zonas:');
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
          console.log('');
        });
        resolve();
      });
    });
    
  } catch (error) {
    console.error('❌ Error en el script:', error);
  } finally {
    db.close();
    console.log('\n📝 Base de datos actualizada. Ahora puedes iniciar el servidor backend.');
  }
};

main();