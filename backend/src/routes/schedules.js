const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Conexión a la base de datos
const dbPath = process.env.DB_PATH || path.join(__dirname, '../database/orderflow.db');
const db = new sqlite3.Database(dbPath);

// Función para verificar si está abierto en tiempo real
const isCurrentlyOpen = (daySchedules) => {
  const now = new Date();
  const currentDay = now.getDay(); // 0 = domingo
  const currentTime = now.toTimeString().slice(0, 5); // HH:MM format
  
  const todaySchedule = daySchedules.find(s => s.day_of_week === currentDay);
  
  if (!todaySchedule || !todaySchedule.is_open) {
    return false;
  }
  
  const openTime = todaySchedule.open_time;
  const closeTime = todaySchedule.close_time;
  
  // Manejar caso especial de cierre a medianoche (00:00)
  if (closeTime === '00:00') {
    // Si cierra a medianoche, verificar si estamos antes de medianoche
    return currentTime >= openTime || currentTime < closeTime;
  }
  
  // Caso normal
  if (openTime <= closeTime) {
    return currentTime >= openTime && currentTime <= closeTime;
  } else {
    // Caso cuando cruza medianoche (ej: 22:00 - 02:00)
    return currentTime >= openTime || currentTime <= closeTime;
  }
};

// GET /api/schedules - Obtener todos los horarios
router.get('/', (req, res) => {
  const query = `
    SELECT day_of_week, service_type, is_open, open_time, close_time
    FROM operating_hours 
    ORDER BY day_of_week, service_type
  `;
  
  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener horarios' });
    }
    
    // Organizar por tipo de servicio
    const schedules = {
      delivery: [],
      salon: []
    };
    
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    
    for (let day = 0; day <= 6; day++) {
      const deliverySchedule = rows.find(r => r.day_of_week === day && r.service_type === 'delivery');
      const salonSchedule = rows.find(r => r.day_of_week === day && r.service_type === 'salon');
      
      schedules.delivery.push({
        day_of_week: day,
        day_name: days[day],
        is_open: deliverySchedule?.is_open || 0,
        open_time: deliverySchedule?.open_time || null,
        close_time: deliverySchedule?.close_time || null
      });
      
      schedules.salon.push({
        day_of_week: day,
        day_name: days[day],
        is_open: salonSchedule?.is_open || 0,
        open_time: salonSchedule?.open_time || null,
        close_time: salonSchedule?.close_time || null
      });
    }
    
    res.json({ schedules });
  });
});

// Función para encontrar próxima apertura
const getNextOpening = (schedules) => {
  const now = new Date()
  const currentDay = now.getDay()
  const currentTime = now.getHours() * 60 + now.getMinutes() // minutos desde medianoche
  
  // Buscar en los próximos 7 días
  for (let daysAhead = 0; daysAhead < 7; daysAhead++) {
    const checkDay = (currentDay + daysAhead) % 7
    const daySchedule = schedules.find(s => s.day_of_week === checkDay && s.is_open === 1)
    
    if (daySchedule && daySchedule.open_time) {
      const [openHours, openMinutes] = daySchedule.open_time.split(':').map(Number)
      const openTimeMinutes = openHours * 60 + openMinutes
      
      // Si es hoy, verificar que sea en el futuro
      if (daysAhead === 0) {
        if (openTimeMinutes > currentTime) {
          const minutesUntilOpen = openTimeMinutes - currentTime
          return {
            day_name: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][checkDay],
            open_time: daySchedule.open_time,
            minutes_until_open: minutesUntilOpen,
            hours_until_open: Math.floor(minutesUntilOpen / 60),
            is_today: true
          }
        }
      } else {
        // Es otro día
        const hoursUntilOpen = (daysAhead * 24) + openHours - now.getHours() + (openMinutes - now.getMinutes()) / 60
        return {
          day_name: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][checkDay],
          open_time: daySchedule.open_time,
          minutes_until_open: Math.floor(hoursUntilOpen * 60),
          hours_until_open: Math.floor(hoursUntilOpen),
          is_today: false
        }
      }
    }
  }
  
  return null
}

// GET /api/schedules/status - Obtener estado actual (abierto/cerrado)
router.get('/status', (req, res) => {
  const query = `
    SELECT day_of_week, service_type, is_open, open_time, close_time
    FROM operating_hours 
    ORDER BY day_of_week, service_type
  `
  
  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener estado' })
    }
    
    const deliverySchedules = rows.filter(r => r.service_type === 'delivery')
    const salonSchedules = rows.filter(r => r.service_type === 'salon')
    
    const now = new Date()
    const currentDay = now.getDay()
    const currentTime = now.toTimeString().slice(0, 5)
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
    
    const deliveryOpen = isCurrentlyOpen(deliverySchedules)
    const salonOpen = isCurrentlyOpen(salonSchedules)
    
    // Obtener horario de hoy
    const todayDelivery = deliverySchedules.find(s => s.day_of_week === currentDay)
    const todaySalon = salonSchedules.find(s => s.day_of_week === currentDay)
    
    // Obtener próximas aperturas
    const nextDeliveryOpening = getNextOpening(deliverySchedules)
    const nextSalonOpening = getNextOpening(salonSchedules)
    
    const status = {
      current_time: currentTime,
      current_day: days[currentDay],
      delivery: {
        is_open: deliveryOpen,
        today_schedule: todayDelivery ? {
          is_scheduled: todayDelivery.is_open === 1,
          open_time: todayDelivery.open_time,
          close_time: todayDelivery.close_time
        } : null,
        next_opening: nextDeliveryOpening
      },
      salon: {
        is_open: salonOpen,
        today_schedule: todaySalon ? {
          is_scheduled: todaySalon.is_open === 1,
          open_time: todaySalon.open_time,
          close_time: todaySalon.close_time
        } : null,
        next_opening: nextSalonOpening
      }
    }
    
    res.json({ status })
  })
})

// PUT /api/schedules - Actualizar horarios
router.put('/', [
  body('schedules').isObject().withMessage('Horarios requeridos'),
  body('schedules.delivery').isArray().withMessage('Horarios de delivery requeridos'),
  body('schedules.salon').isArray().withMessage('Horarios de salón requeridos')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { schedules } = req.body;
  
  db.serialize(() => {
    db.run('BEGIN TRANSACTION');
    
    let hasError = false;
    let completed = 0;
    const totalUpdates = schedules.delivery.length + schedules.salon.length;
    
    // Actualizar horarios de delivery
    schedules.delivery.forEach(schedule => {
      const query = `
        UPDATE operating_hours 
        SET is_open = ?, open_time = ?, close_time = ?, updated_at = datetime('now')
        WHERE day_of_week = ? AND service_type = 'delivery'
      `;
      
      db.run(query, [
        schedule.is_open ? 1 : 0,
        schedule.is_open ? schedule.open_time : null,
        schedule.is_open ? schedule.close_time : null,
        schedule.day_of_week
      ], (err) => {
        if (err) {
          hasError = true;
          console.error('Error updating delivery schedule:', err);
        }
        
        completed++;
        if (completed === totalUpdates) {
          if (hasError) {
            db.run('ROLLBACK');
            return res.status(500).json({ error: 'Error al actualizar horarios' });
          } else {
            db.run('COMMIT');
            return res.json({ 
              success: true, 
              message: 'Horarios actualizados correctamente' 
            });
          }
        }
      });
    });
    
    // Actualizar horarios de salón
    schedules.salon.forEach(schedule => {
      const query = `
        UPDATE operating_hours 
        SET is_open = ?, open_time = ?, close_time = ?, updated_at = datetime('now')
        WHERE day_of_week = ? AND service_type = 'salon'
      `;
      
      db.run(query, [
        schedule.is_open ? 1 : 0,
        schedule.is_open ? schedule.open_time : null,
        schedule.is_open ? schedule.close_time : null,
        schedule.day_of_week
      ], (err) => {
        if (err) {
          hasError = true;
          console.error('Error updating salon schedule:', err);
        }
        
        completed++;
        if (completed === totalUpdates) {
          if (hasError) {
            db.run('ROLLBACK');
            return res.status(500).json({ error: 'Error al actualizar horarios' });
          } else {
            db.run('COMMIT');
            return res.json({ 
              success: true, 
              message: 'Horarios actualizados correctamente' 
            });
          }
        }
      });
    });
  });
});

module.exports = router;