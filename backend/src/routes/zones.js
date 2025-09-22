const express = require('express')
const sqlite3 = require('sqlite3').verbose()
const path = require('path')
const { body, validationResult } = require('express-validator')

const router = express.Router()

// Conexión a la base de datos
const dbPath = process.env.DB_PATH || path.join(__dirname, '../database/orderflow.db')
const db = new sqlite3.Database(dbPath)

// Función para calcular distancia usando fórmula haversine
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371 // Radio de la Tierra en km
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c // Distancia en km
}

// GET /api/zones - Obtener todas las zonas activas
router.get('/', (req, res) => {
  const query = `
    SELECT id, name, radius_km, delivery_cost, free_delivery_minimum, 
           free_delivery_enabled, estimated_time_min, estimated_time_max, is_active, sort_order
    FROM delivery_zones 
    WHERE is_active = 1 
    ORDER BY sort_order ASC, radius_km ASC
  `
  
  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener zonas de entrega' })
    }
    res.json({ zones: rows })
  })
})

// GET /api/zones/restaurant-location - Obtener ubicación del restaurante
router.get('/restaurant-location', (req, res) => {
  const query = `SELECT * FROM restaurant_location WHERE id = 1`
  
  db.get(query, [], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener ubicación del restaurante' })
    }
    if (!row) {
      // Return default location if not configured
      const defaultLocation = {
        id: 1,
        name: 'OrderFlow Burger House',
        address: 'Av. Hipólito Yrigoyen 1850, M5602 San Rafael, Mendoza, Argentina',
        latitude: -34.6158,
        longitude: -68.3307
      }
      return res.json({ location: defaultLocation })
    }
    res.json({ location: row })
  })
})

// POST /api/zones/calculate-delivery - Calcular costo de delivery para una dirección
router.post('/calculate-delivery', [
  body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Latitud inválida'),
  body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Longitud inválida')
], (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() })
  }

  const { latitude, longitude } = req.body

  // Obtener ubicación del restaurante
  db.get('SELECT * FROM restaurant_location WHERE id = 1', [], (err, restaurant) => {
    if (err || !restaurant) {
      return res.status(500).json({ error: 'No se pudo obtener la ubicación del restaurante' })
    }

    // Calcular distancia
    const distance = calculateDistance(
      parseFloat(restaurant.latitude),
      parseFloat(restaurant.longitude),
      parseFloat(latitude),
      parseFloat(longitude)
    )

    // Obtener zonas ordenadas por radio
    db.all('SELECT * FROM delivery_zones WHERE is_active = 1 ORDER BY radius_km ASC', [], (err, zones) => {
      if (err) {
        return res.status(500).json({ error: 'Error al obtener zonas de entrega' })
      }

      // Encontrar la zona correspondiente
      let selectedZone = null
      for (const zone of zones) {
        if (distance <= zone.radius_km) {
          selectedZone = zone
          break
        }
      }

      if (!selectedZone) {
        return res.json({
          success: false,
          message: 'Dirección fuera del rango de delivery',
          distance: Math.round(distance * 100) / 100,
          maxRadius: Math.max(...zones.map(z => z.radius_km))
        })
      }

      res.json({
        success: true,
        distance: Math.round(distance * 100) / 100,
        zone: {
          id: selectedZone.id,
          name: selectedZone.name,
          delivery_cost: selectedZone.delivery_cost,
          free_delivery_minimum: selectedZone.free_delivery_minimum,
          free_delivery_enabled: selectedZone.free_delivery_enabled !== undefined ? selectedZone.free_delivery_enabled : 1,
          estimated_time: `${selectedZone.estimated_time_min}-${selectedZone.estimated_time_max} min`,
          estimated_time_min: selectedZone.estimated_time_min,
          estimated_time_max: selectedZone.estimated_time_max
        }
      })
    })
  })
})

// PUT /api/zones/restaurant-location - Actualizar ubicación del restaurante (solo admin)
router.put('/restaurant-location', [
  body('name').trim().isLength({ min: 1 }).withMessage('Nombre es requerido'),
  body('address').trim().isLength({ min: 1 }).withMessage('Dirección es requerida'),
  body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Latitud inválida'),
  body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Longitud inválida')
], (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() })
  }

  const { name, address, latitude, longitude } = req.body

  const query = `
    INSERT OR REPLACE INTO restaurant_location (id, name, address, latitude, longitude, updated_at)
    VALUES (1, ?, ?, ?, ?, datetime('now'))
  `

  db.run(query, [name, address, latitude, longitude], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Error al actualizar ubicación del restaurante' })
    }
    res.json({ 
      success: true, 
      message: 'Ubicación del restaurante actualizada correctamente',
      location: { id: 1, name, address, latitude, longitude }
    })
  })
})

// POST /api/zones - Crear nueva zona de entrega (solo admin)
router.post('/', [
  body('name').trim().isLength({ min: 1 }).withMessage('Nombre es requerido'),
  body('radius_km').isFloat({ min: 0.1 }).withMessage('Radio debe ser mayor a 0.1km'),
  body('delivery_cost').isFloat({ min: 0 }).withMessage('Costo de delivery inválido'),
  body('free_delivery_minimum').optional().isFloat({ min: 0 }).withMessage('Mínimo para delivery gratis inválido')
], (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() })
  }

  const { name, radius_km, delivery_cost, free_delivery_minimum, estimated_time_min, estimated_time_max } = req.body

  const query = `
    INSERT INTO delivery_zones (name, radius_km, delivery_cost, free_delivery_minimum, estimated_time_min, estimated_time_max)
    VALUES (?, ?, ?, ?, ?, ?)
  `

  db.run(query, [name, radius_km, delivery_cost, free_delivery_minimum || 0, estimated_time_min || 30, estimated_time_max || 45], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Error al crear zona de entrega' })
    }
    res.status(201).json({ 
      success: true, 
      message: 'Zona de entrega creada correctamente',
      id: this.lastID 
    })
  })
})

module.exports = router