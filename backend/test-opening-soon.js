const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fetch = require('node-fetch');

const dbPath = path.join(__dirname, 'src/database/orderflow.db');
const db = new sqlite3.Database(dbPath);

console.log('🧪 Probando sistema "Abrimos en X horas"...');

const getCurrentTime = () => {
  const now = new Date();
  return {
    time: now.toTimeString().slice(0, 5),
    hours: now.getHours(),
    minutes: now.getMinutes()
  };
};

const testStatusAPI = async () => {
  try {
    const response = await fetch('http://localhost:3001/api/schedules/status');
    if (response.ok) {
      const data = await response.json();
      console.log('\n✅ Nueva respuesta de API:');
      console.log(JSON.stringify(data, null, 2));
      return data;
    }
  } catch (error) {
    console.log('❌ Error:', error.message);
  }
};

const main = async () => {
  const currentTime = getCurrentTime();
  console.log(`\n📍 Hora actual: ${currentTime.time}`);
  
  // Calcular hora de apertura en 1.5 horas
  const openHour = currentTime.hours + 1;
  const openMinute = currentTime.minutes + 30;
  
  let finalHour = openHour;
  let finalMinute = openMinute;
  
  if (finalMinute >= 60) {
    finalHour += 1;
    finalMinute -= 60;
  }
  
  const openTimeStr = `${finalHour.toString().padStart(2, '0')}:${finalMinute.toString().padStart(2, '0')}`;
  
  console.log(`\n1️⃣ Configurando para abrir en 1.5 horas (${openTimeStr})...`);
  
  // Actualizar horario de lunes para que abra en 1.5 horas
  await new Promise((resolve) => {
    const updateSQL = `
      UPDATE operating_hours 
      SET is_open = 1, open_time = ?, close_time = '23:59' 
      WHERE day_of_week = 1 AND service_type IN ('delivery', 'salon')
    `;
    
    db.run(updateSQL, [openTimeStr], (err) => {
      if (err) {
        console.error('❌ Error al actualizar:', err);
      } else {
        console.log(`✅ Horarios de lunes actualizados: ${openTimeStr} - 23:59`);
      }
      resolve();
    });
  });
  
  console.log('\n2️⃣ Probando nueva API con información de próxima apertura:');
  const status = await testStatusAPI();
  
  if (status && status.status) {
    const { delivery, salon } = status.status;
    
    if (delivery.next_opening) {
      console.log(`\n🚚 DELIVERY - Próxima apertura:`);
      console.log(`   📅 Día: ${delivery.next_opening.day_name}`);
      console.log(`   🕐 Hora: ${delivery.next_opening.open_time}`);
      console.log(`   ⏰ Faltan: ${delivery.next_opening.hours_until_open}h ${delivery.next_opening.minutes_until_open % 60}min`);
      console.log(`   📍 Es hoy: ${delivery.next_opening.is_today ? 'SÍ' : 'NO'}`);
    }
    
    if (salon.next_opening) {
      console.log(`\n🏪 SALÓN - Próxima apertura:`);
      console.log(`   📅 Día: ${salon.next_opening.day_name}`);
      console.log(`   🕐 Hora: ${salon.next_opening.open_time}`);
      console.log(`   ⏰ Faltan: ${salon.next_opening.hours_until_open}h ${salon.next_opening.minutes_until_open % 60}min`);
      console.log(`   📍 Es hoy: ${salon.next_opening.is_today ? 'SÍ' : 'NO'}`);
    }
  }
  
  console.log('\n3️⃣ ¡Ahora recarga la página principal!');
  console.log(`   Deberías ver: "Abrimos en 1h 30min" o similar`);
  console.log(`   También verás la tabla de horarios actualizada con ${openTimeStr}`);
  
  db.close();
};

main();