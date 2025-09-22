const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fetch = require('node-fetch');

const dbPath = path.join(__dirname, 'src/database/orderflow.db');
const db = new sqlite3.Database(dbPath);

console.log('🧪 Prueba en vivo: Cambiando horarios para ver efectos inmediatos...');

const getCurrentTime = () => {
  const now = new Date();
  return now.toTimeString().slice(0, 5);
};

const testStatusAPI = async () => {
  try {
    const response = await fetch('http://localhost:3001/api/schedules/status');
    if (response.ok) {
      const data = await response.json();
      const { status } = data;
      console.log(`🕐 ${status.current_time} | 🚚 Delivery: ${status.delivery.is_open ? '🟢 ABIERTO' : '🔴 CERRADO'} | 🏪 Salón: ${status.salon.is_open ? '🟢 ABIERTO' : '🔴 CERRADO'}`);
      return status;
    }
  } catch (error) {
    console.log('❌ Error:', error.message);
  }
};

const main = async () => {
  const currentTime = getCurrentTime();
  console.log(`\n📍 Hora actual: ${currentTime}`);
  
  console.log('\n1️⃣ Estado inicial:');
  await testStatusAPI();
  
  console.log('\n2️⃣ Configurando delivery y salón para abrir AHORA (desde las 18:00)...');
  
  // Cambiar horario de lunes para que esté abierto desde las 18:00
  await new Promise((resolve) => {
    const updateSQL = `
      UPDATE operating_hours 
      SET is_open = 1, open_time = '18:00', close_time = '23:59' 
      WHERE day_of_week = 1 AND service_type IN ('delivery', 'salon')
    `;
    
    db.run(updateSQL, (err) => {
      if (err) {
        console.error('❌ Error al actualizar:', err);
      } else {
        console.log('✅ Horarios de lunes actualizados: 18:00 - 23:59');
      }
      resolve();
    });
  });
  
  console.log('\n3️⃣ Estado después del cambio:');
  await testStatusAPI();
  
  console.log('\n4️⃣ ¡Ahora recarga la página principal y deberías ver "Disponible ahora"!');
  console.log('   También recarga el admin panel para ver los cambios guardados.');
  
  console.log('\n5️⃣ Para restaurar el estado original, ejecuta:');
  console.log('   node create-schedules-table.js');
  
  db.close();
};

main();