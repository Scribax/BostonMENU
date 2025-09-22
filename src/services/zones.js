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
 * Calcular costo de delivery basado en coordenadas
 * @param {number} latitude - Latitud de la dirección del cliente
 * @param {number} longitude - Longitud de la dirección del cliente
 * @returns {Promise<Object>} Resultado del cálculo con zona y costo
 */
export const calculateDeliveryZone = async (latitude, longitude) => {
  try {
    console.log('🗺️ Calculando zona para coordenadas:', { latitude, longitude })
    
    const response = await api.post('/zones/calculate-delivery', {
      latitude,
      longitude
    })
    
    console.log('✅ Zona calculada:', response.data)
    return response.data
  } catch (error) {
    console.error('❌ Error al calcular zona:', error)
    
    // Return fallback zone in case of error
    return {
      success: false,
      error: error.response?.data?.error || 'Error al calcular zona de entrega',
      fallback: {
        zone: {
          id: 1,
          name: 'Centro (por defecto)',
          delivery_cost: 2500,
          free_delivery_minimum: 8000,
          free_delivery_enabled: 1,
          estimated_time: '20-30 min',
          estimated_time_min: 20,
          estimated_time_max: 30
        },
        distance: null
      }
    }
  }
}

/**
 * Obtener todas las zonas de entrega disponibles
 * @returns {Promise<Array>} Lista de zonas de entrega
 */
export const getDeliveryZones = async () => {
  try {
    const response = await api.get('/zones')
    return response.data.zones || []
  } catch (error) {
    console.error('❌ Error al obtener zonas:', error)
    
    // Return fallback zones
    return [
      {
        id: 1,
        name: 'Centro (0-2km)',
        radius_km: 2.0,
        delivery_cost: 2000,
        free_delivery_minimum: 8000,
        free_delivery_enabled: 1,
        estimated_time_min: 20,
        estimated_time_max: 30
      },
      {
        id: 2,
        name: 'Zona Intermedia (2-5km)',
        radius_km: 5.0,
        delivery_cost: 3500,
        free_delivery_minimum: 12000,
        free_delivery_enabled: 1,
        estimated_time_min: 30,
        estimated_time_max: 45
      },
      {
        id: 3,
        name: 'Zona Exterior (5-8km)',
        radius_km: 8.0,
        delivery_cost: 5000,
        free_delivery_minimum: 15000,
        free_delivery_enabled: 1,
        estimated_time_min: 45,
        estimated_time_max: 60
      }
    ]
  }
}

/**
 * Obtener ubicación del restaurante
 * @returns {Promise<Object>} Ubicación del restaurante
 */
export const getRestaurantLocation = async () => {
  try {
    const response = await api.get('/zones/restaurant-location')
    return response.data.location
  } catch (error) {
    console.error('❌ Error al obtener ubicación del restaurante:', error)
    
    // Return fallback location (San Rafael, Mendoza)
    return {
      id: 1,
      name: 'OrderFlow Burger House',
      address: 'Av. San Martín 123, San Rafael, Mendoza, Argentina',
      latitude: -34.6177,
      longitude: -68.3301
    }
  }
}

/**
 * Verificar si una dirección está dentro del rango de entrega
 * @param {number} latitude - Latitud de la dirección
 * @param {number} longitude - Longitud de la dirección  
 * @returns {Promise<boolean>} True si está en rango, false si no
 */
export const isWithinDeliveryRange = async (latitude, longitude) => {
  try {
    const result = await calculateDeliveryZone(latitude, longitude)
    return result.success
  } catch (error) {
    console.error('❌ Error al verificar rango de entrega:', error)
    return false
  }
}

/**
 * Formatear precio en pesos argentinos
 * @param {number} price - Precio a formatear
 * @returns {string} Precio formateado
 */
export const formatPrice = (price) => {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price)
}

/**
 * Calcular si el delivery es gratis basado en el subtotal
 * @param {number} subtotal - Subtotal de la compra
 * @param {Object} zone - Objeto de zona con free_delivery_minimum y free_delivery_enabled
 * @returns {boolean} True si el delivery es gratis
 */
export const isFreeDelivery = (subtotal, zone) => {
  if (!zone || !zone.free_delivery_minimum) return false
  // Verificar si el delivery gratis está habilitado para esta zona
  if (!zone.free_delivery_enabled) return false
  return subtotal >= zone.free_delivery_minimum
}

/**
 * Calcular cuánto falta para delivery gratis
 * @param {number} subtotal - Subtotal actual
 * @param {Object} zone - Objeto de zona con free_delivery_minimum y free_delivery_enabled
 * @returns {number|null} Cantidad que falta para delivery gratis, o null si ya es gratis o está deshabilitado
 */
export const amountForFreeDelivery = (subtotal, zone) => {
  if (!zone || !zone.free_delivery_minimum) return null
  // Si el delivery gratis está deshabilitado, no mostrar cuánto falta
  if (!zone.free_delivery_enabled) return null
  if (subtotal >= zone.free_delivery_minimum) return null
  return zone.free_delivery_minimum - subtotal
}
