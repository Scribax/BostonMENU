const sqlite3 = require('sqlite3').verbose();
const path = require('path');

console.log('🧪 Script para probar toggle de delivery gratis...');

// Conectar a la base de datos
const dbPath = path.join(__dirname, 'database.sqlite');
console.log('📂 Conectando a:', dbPath);

const db = new sqlite3.Database(dbPath);

// Función para mostrar estado actual
const showZoneStatus = () => {
  return new Promise((resolve) => {
    db.all('SELECT id, name, free_delivery_enabled, free_delivery_minimum FROM delivery_zones ORDER BY id', (err, zones) => {
      if (err) {
        console.error('❌ Error al consultar zonas:', err);
        resolve();
        return;
      }

      console.log('\n📊 Estado actual de las zonas:');
      console.log('='.repeat(50));
      zones.forEach(zone => {
        const status = zone.free_delivery_enabled === 1 ? '🟢 ACTIVO' : '🔴 INACTIVO';
        console.log(`ID ${zone.id}: ${zone.name}`);
        console.log(`   📦 Delivery gratis: ${status}`);
        console.log(`   💰 Mínimo: $${zone.free_delivery_minimum || 'N/A'}`);
        console.log('');
      });
      resolve();
    });
  });
};

// Función para cambiar el estado de una zona
const toggleZone = (zoneId, newStatus) => {
  return new Promise((resolve) => {
    const statusValue = newStatus ? 1 : 0;
    const statusText = newStatus ? 'ACTIVADO' : 'DESACTIVADO';
    
    db.run(
      'UPDATE delivery_zones SET free_delivery_enabled = ? WHERE id = ?',
      [statusValue, zoneId],
      function(err) {
        if (err) {
          console.error(`❌ Error al actualizar zona ${zoneId}:`, err);
          resolve(false);
          return;
        }
        
        if (this.changes > 0) {
          console.log(`✅ Zona ${zoneId} ${statusText} correctamente`);
          resolve(true);
        } else {
          console.log(`⚠️ No se encontró zona con ID ${zoneId}`);
          resolve(false);
        }
      }
    );
  });
};

// Función principal
const main = async () => {
  try {
    console.log('\n1️⃣ Estado inicial:');
    await showZoneStatus();

    console.log('\n2️⃣ Desactivando zona ID 2 (Zona Intermedia)...');
    await toggleZone(2, false);

    console.log('\n3️⃣ Estado después del cambio:');
    await showZoneStatus();

    console.log('\n4️⃣ Probando API con zona desactivada...');
    
    // Hacer petición a la API
    const fetch = require('node-fetch');
    
    try {
      const response = await fetch('http://localhost:3001/api/calculate-delivery', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          latitude: -34.614,
          longitude: -68.328
        })
      });

      if (response.ok) {
        const data = await response.json();
        console.log('\n🎯 Respuesta de la API:');
        console.log('='.repeat(30));
        console.log(JSON.stringify(data, null, 2));
        
        if (data.zone) {
          console.log(`\n📋 Resumen:`);
          console.log(`   Zona: ${data.zone.name}`);
          console.log(`   Delivery gratis habilitado: ${data.zone.free_delivery_enabled === 1 ? 'SÍ' : 'NO'}`);
          console.log(`   Valor recibido: ${data.zone.free_delivery_enabled}`);
        }
      } else {
        console.log('❌ Error en la API:', response.status, response.statusText);
      }
    } catch (apiError) {
      console.log('❌ Error al conectar con la API:', apiError.message);
    }

  } catch (error) {
    console.error('❌ Error en el script:', error);
  } finally {
    db.close();
    console.log('\n📝 Recuerda: Puedes probar ahora el frontend y ver si respeta el estado desactivado');
  }
};

main();