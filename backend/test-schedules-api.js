const fetch = require('node-fetch');

console.log('🕒 Probando API de horarios...');

const testStatusAPI = async () => {
  try {
    const response = await fetch('http://localhost:3001/api/schedules/status', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (response.ok) {
      const data = await response.json();
      console.log('\n✅ Respuesta de /api/schedules/status:');
      console.log('='.repeat(50));
      console.log(JSON.stringify(data, null, 2));
      
      const { status } = data;
      console.log('\n📋 Resumen del estado:');
      console.log(`🕐 Hora actual: ${status.current_time}`);
      console.log(`📅 Día actual: ${status.current_day}`);
      console.log(`🚚 Delivery: ${status.delivery.is_open ? '🟢 ABIERTO' : '🔴 CERRADO'}`);
      console.log(`🏪 Salón: ${status.salon.is_open ? '🟢 ABIERTO' : '🔴 CERRADO'}`);
      
      if (status.delivery.today_schedule) {
        console.log(`   Horario delivery hoy: ${status.delivery.today_schedule.is_scheduled ? 
          `${status.delivery.today_schedule.open_time} - ${status.delivery.today_schedule.close_time}` : 
          'Cerrado programado'}`);
      }
      
      if (status.salon.today_schedule) {
        console.log(`   Horario salón hoy: ${status.salon.today_schedule.is_scheduled ? 
          `${status.salon.today_schedule.open_time} - ${status.salon.today_schedule.close_time}` : 
          'Cerrado programado'}`);
      }
      
    } else {
      console.log('❌ Error en la API:', response.status, response.statusText);
    }
  } catch (error) {
    console.log('❌ Error al conectar con la API:', error.message);
  }
};

const testAllSchedulesAPI = async () => {
  try {
    const response = await fetch('http://localhost:3001/api/schedules', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (response.ok) {
      const data = await response.json();
      console.log('\n✅ Respuesta de /api/schedules:');
      console.log('='.repeat(50));
      
      const { schedules } = data;
      const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      
      console.log('\n🚚 DELIVERY:');
      schedules.delivery.forEach(day => {
        const status = day.is_open ? `🟢 ${day.open_time} - ${day.close_time}` : '🔴 Cerrado';
        console.log(`   ${day.day_name}: ${status}`);
      });
      
      console.log('\n🏪 SALÓN:');
      schedules.salon.forEach(day => {
        const status = day.is_open ? `🟢 ${day.open_time} - ${day.close_time}` : '🔴 Cerrado';
        console.log(`   ${day.day_name}: ${status}`);
      });
      
    } else {
      console.log('❌ Error en la API:', response.status, response.statusText);
    }
  } catch (error) {
    console.log('❌ Error al conectar con la API:', error.message);
  }
};

const main = async () => {
  console.log('\n🧪 Prueba 1: Estado actual');
  await testStatusAPI();
  
  console.log('\n🧪 Prueba 2: Todos los horarios');
  await testAllSchedulesAPI();
  
  console.log('\n🎯 Pruebas completadas. Verifica que:');
  console.log('   1. El estado actual se calcule correctamente según la hora');
  console.log('   2. Los horarios se muestren correctamente organizados');
  console.log('   3. El frontend pueda consumir estos datos');
};

main();