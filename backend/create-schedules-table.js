const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'src/database/orderflow.db');
const db = new sqlite3.Database(dbPath);

console.log('🕒 Creando tabla de horarios de funcionamiento...');

const main = async () => {
  try {
    console.log('\n1️⃣ Creando tabla operating_hours...');
    
    // Crear tabla de horarios
    await new Promise((resolve, reject) => {
      const createTableSQL = `
        CREATE TABLE IF NOT EXISTS operating_hours (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          day_of_week INTEGER NOT NULL, -- 0=domingo, 1=lunes, ..., 6=sábado
          service_type VARCHAR(20) NOT NULL, -- 'delivery' o 'salon'
          is_open BOOLEAN DEFAULT 1,
          open_time TIME, -- formato HH:MM
          close_time TIME, -- formato HH:MM
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(day_of_week, service_type)
        )
      `;
      
      db.run(createTableSQL, (err) => {
        if (err) {
          console.error('❌ Error al crear tabla:', err);
          reject(err);
        } else {
          console.log('✅ Tabla operating_hours creada correctamente');
          resolve();
        }
      });
    });

    console.log('\n2️⃣ Insertando horarios por defecto...');
    
    // Horarios por defecto
    const defaultSchedules = [
      // DOMINGO - Cerrado
      { day: 0, service: 'delivery', open: 0, open_time: null, close_time: null },
      { day: 0, service: 'salon', open: 0, open_time: null, close_time: null },
      
      // LUNES - Cerrado  
      { day: 1, service: 'delivery', open: 0, open_time: null, close_time: null },
      { day: 1, service: 'salon', open: 0, open_time: null, close_time: null },
      
      // MARTES - Cerrado
      { day: 2, service: 'delivery', open: 0, open_time: null, close_time: null },
      { day: 2, service: 'salon', open: 0, open_time: null, close_time: null },
      
      // MIÉRCOLES - Abierto
      { day: 3, service: 'delivery', open: 1, open_time: '20:00', close_time: '00:00' },
      { day: 3, service: 'salon', open: 1, open_time: '20:00', close_time: '00:00' },
      
      // JUEVES - Abierto
      { day: 4, service: 'delivery', open: 1, open_time: '20:00', close_time: '00:00' },
      { day: 4, service: 'salon', open: 1, open_time: '20:00', close_time: '00:00' },
      
      // VIERNES - Abierto
      { day: 5, service: 'delivery', open: 1, open_time: '20:00', close_time: '00:00' },
      { day: 5, service: 'salon', open: 1, open_time: '20:00', close_time: '00:00' },
      
      // SÁBADO - Abierto  
      { day: 6, service: 'delivery', open: 1, open_time: '20:00', close_time: '00:00' },
      { day: 6, service: 'salon', open: 1, open_time: '20:00', close_time: '00:00' }
    ];

    for (const schedule of defaultSchedules) {
      await new Promise((resolve) => {
        const insertSQL = `
          INSERT OR REPLACE INTO operating_hours 
          (day_of_week, service_type, is_open, open_time, close_time) 
          VALUES (?, ?, ?, ?, ?)
        `;
        
        db.run(insertSQL, [
          schedule.day, 
          schedule.service, 
          schedule.open, 
          schedule.open_time, 
          schedule.close_time
        ], (err) => {
          if (err) {
            console.error(`❌ Error al insertar horario:`, err);
          }
          resolve();
        });
      });
    }

    console.log('✅ Horarios por defecto insertados');

    console.log('\n3️⃣ Verificando horarios creados...');
    await new Promise((resolve) => {
      const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      
      db.all('SELECT * FROM operating_hours ORDER BY day_of_week, service_type', (err, rows) => {
        if (err) {
          console.error('❌ Error al consultar horarios:', err);
          resolve();
          return;
        }
        
        console.log('='.repeat(70));
        console.log('📅 HORARIOS DE FUNCIONAMIENTO');
        console.log('='.repeat(70));
        
        for (let day = 0; day <= 6; day++) {
          console.log(`\n📅 ${days[day]}:`);
          
          const deliverySchedule = rows.find(r => r.day_of_week === day && r.service_type === 'delivery');
          const salonSchedule = rows.find(r => r.day_of_week === day && r.service_type === 'salon');
          
          if (deliverySchedule) {
            const deliveryStatus = deliverySchedule.is_open 
              ? `🟢 ${deliverySchedule.open_time} - ${deliverySchedule.close_time}`
              : '🔴 Cerrado';
            console.log(`   🚚 Delivery: ${deliveryStatus}`);
          }
          
          if (salonSchedule) {
            const salonStatus = salonSchedule.is_open 
              ? `🟢 ${salonSchedule.open_time} - ${salonSchedule.close_time}`
              : '🔴 Cerrado';
            console.log(`   🏪 Salón: ${salonStatus}`);
          }
        }
        
        resolve();
      });
    });

  } catch (error) {
    console.error('❌ Error en el script:', error);
  } finally {
    db.close();
    console.log('\n✅ Tabla de horarios creada exitosamente');
    console.log('📋 Próximo paso: Crear endpoints de API para horarios');
  }
};

main();