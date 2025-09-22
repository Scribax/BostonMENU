import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

// Configurar axios con base URL
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

/**
 * Obtener el estado actual de los servicios (abierto/cerrado)
 * @returns {Promise<Object>} Estado actual de delivery y salón
 */
export const getCurrentStatus = async () => {
  try {
    console.log('🕒 Consultando estado actual de horarios...')
    
    const response = await api.get('/schedules/status')
    
    console.log('✅ Estado obtenido:', response.data)
    return response.data
  } catch (error) {
    console.error('❌ Error al obtener estado:', error)
    
    // Return fallback status in case of error
    return {
      status: {
        current_time: new Date().toTimeString().slice(0, 5),
        current_day: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][new Date().getDay()],
        delivery: {
          is_open: false,
          today_schedule: null
        },
        salon: {
          is_open: false,
          today_schedule: null
        }
      },
      error: error.response?.data?.error || 'Error al consultar horarios'
    }
  }
}

/**
 * Obtener todos los horarios configurados
 * @returns {Promise<Object>} Horarios completos de delivery y salón
 */
export const getAllSchedules = async () => {
  try {
    const response = await api.get('/schedules')
    return response.data
  } catch (error) {
    console.error('❌ Error al obtener horarios:', error)
    
    // Return fallback schedules
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
    const defaultSchedules = {
      delivery: [],
      salon: []
    }
    
    for (let day = 0; day <= 6; day++) {
      // Miércoles a sábado abierto de 20:00 a 00:00
      const isOpen = day >= 3 && day <= 6
      
      defaultSchedules.delivery.push({
        day_of_week: day,
        day_name: days[day],
        is_open: isOpen ? 1 : 0,
        open_time: isOpen ? '20:00' : null,
        close_time: isOpen ? '00:00' : null
      })
      
      defaultSchedules.salon.push({
        day_of_week: day,
        day_name: days[day],
        is_open: isOpen ? 1 : 0,
        open_time: isOpen ? '20:00' : null,
        close_time: isOpen ? '00:00' : null
      })
    }
    
    return { schedules: defaultSchedules }
  }
}

/**
 * Actualizar horarios (solo admin)
 * @param {Object} schedules - Horarios a actualizar
 * @returns {Promise<Object>} Resultado de la actualización
 */
export const updateSchedules = async (schedules) => {
  try {
    const response = await api.put('/schedules', { schedules })
    return response.data
  } catch (error) {
    console.error('❌ Error al actualizar horarios:', error)
    throw new Error(error.response?.data?.error || 'Error al actualizar horarios')
  }
}

/**
 * Generar mensaje de estado dinámico
 * @param {Object} status - Estado actual obtenido de la API
 * @returns {Object} Mensaje formateado para mostrar al usuario
 */
export const generateStatusMessage = (status) => {
  if (!status || !status.status) {
    return {
      text: 'Consultando horarios...',
      type: 'loading',
      color: 'text-gray-500'
    }
  }
  
  const { delivery, salon, current_time, current_day } = status.status
  
  // Si ambos están abiertos
  if (delivery.is_open && salon.is_open) {
    const closeTime = delivery.today_schedule?.close_time
    return {
      text: 'Disponible ahora',
      type: 'open',
      color: 'text-success-500',
      detail: closeTime ? `Delivery y salón hasta ${closeTime}` : 'Delivery y salón abiertos'
    }
  }
  
  // Solo delivery está abierto
  if (delivery.is_open && !salon.is_open) {
    const closeTime = delivery.today_schedule?.close_time
    return {
      text: 'Delivery disponible',
      type: 'delivery_only',
      color: 'text-success-500',
      detail: closeTime ? `Hasta las ${closeTime}` : 'Delivery abierto'
    }
  }
  
  // Solo salón está abierto
  if (!delivery.is_open && salon.is_open) {
    const closeTime = salon.today_schedule?.close_time
    return {
      text: 'Salón abierto',
      type: 'salon_only',
      color: 'text-success-500',
      detail: closeTime ? `Hasta las ${closeTime}` : 'Solo retiro en local'
    }
  }
  
  // Ambos están cerrados - verificar próximas aperturas
  if (!delivery.is_open && !salon.is_open) {
    // Obtener la próxima apertura más cercana
    const nextDelivery = delivery.next_opening
    const nextSalon = salon.next_opening
    
    let nextOpening = null
    
    if (nextDelivery && nextSalon) {
      // Elegir la que abra primero
      nextOpening = nextDelivery.minutes_until_open <= nextSalon.minutes_until_open ? nextDelivery : nextSalon
    } else {
      nextOpening = nextDelivery || nextSalon
    }
    
    if (nextOpening) {
      const hoursUntil = nextOpening.hours_until_open
      const minutesUntil = nextOpening.minutes_until_open
      
      // Si falta 2 horas o menos
      if (hoursUntil <= 2 && nextOpening.is_today) {
        if (hoursUntil === 0) {
          return {
            text: `Abrimos en ${minutesUntil} min`,
            type: 'opening_soon',
            color: 'text-amber-600',
            detail: `${nextOpening.day_name} a las ${nextOpening.open_time}`
          }
        } else {
          const remainingMinutes = minutesUntil % 60
          const timeText = remainingMinutes > 0 ? `${hoursUntil}h ${remainingMinutes}min` : `${hoursUntil}h`
          return {
            text: `Abrimos en ${timeText}`,
            type: 'opening_soon',
            color: 'text-amber-600',
            detail: `${nextOpening.day_name} a las ${nextOpening.open_time}`
          }
        }
      }
      
      // Si es hoy pero falta más de 2 horas
      if (nextOpening.is_today) {
        return {
          text: `Abrimos a las ${nextOpening.open_time}`,
          type: 'closed_today',
          color: 'text-amber-600',
          detail: `${nextOpening.day_name} • Delivery y salón`
        }
      }
      
      // Si es otro día
      return {
        text: 'Cerrado hoy',
        type: 'closed',
        color: 'text-red-600',
        detail: `Abrimos ${nextOpening.day_name} a las ${nextOpening.open_time}`
      }
    }
    
    // No hay próxima apertura programada
    return {
      text: 'Cerrado',
      type: 'closed',
      color: 'text-red-600',
      detail: 'Ver horarios de atención'
    }
  }
  
  return {
    text: 'Consultando horarios...',
    type: 'loading',
    color: 'text-gray-500'
  }
}

/**
 * Formatear horarios para mostrar en el admin
 * @param {Array} schedules - Array de horarios
 * @returns {Object} Horarios formateados
 */
export const formatSchedulesForAdmin = (schedules) => {
  const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
  
  return schedules.map(schedule => ({
    ...schedule,
    day_name: days[schedule.day_of_week],
    formatted_hours: schedule.is_open 
      ? `${schedule.open_time} - ${schedule.close_time}`
      : 'Cerrado'
  }))
}