const express = require('express')
const { requireAdmin } = require('../middleware/auth')
const sqlite3 = require('sqlite3').verbose()
const path = require('path')
const router = express.Router()

// Database connection (consistent with zones.js)
const dbPath = process.env.DB_PATH || path.join(__dirname, '../database/orderflow.db')
const db = new sqlite3.Database(dbPath)

// For development, we'll temporarily disable admin auth
// TODO: Re-enable admin authentication for production
// router.use(requireAdmin)

// Placeholder routes
router.get('/dashboard', (req, res) => {
  res.json({ message: 'Admin dashboard endpoint - Coming soon' })
})

// GET /api/admin/restaurant - Get restaurant location
router.get('/restaurant', (req, res) => {
  try {
    console.log('📍 GET /api/admin/restaurant - Fetching restaurant location...')
    
    const query = 'SELECT * FROM restaurant_location LIMIT 1'
    
    db.get(query, [], (err, restaurant) => {
      if (err) {
        console.error('❌ Error fetching restaurant location:', err)
        return res.status(500).json({
          success: false,
          message: 'Error interno del servidor',
          error: err.message
        })
      }
      
      if (restaurant) {
        console.log('✅ Restaurant location found:', restaurant)
        res.json({
          success: true,
          data: restaurant
        })
      } else {
        console.log('⚠️ No restaurant location found, returning default')
        // Return default location for San Rafael, Mendoza
        res.json({
          success: true,
          data: {
            name: 'OrderFlow Burger House',
            address: 'Av. Hipólito Yrigoyen 1850, M5602 San Rafael, Mendoza, Argentina',
            latitude: -34.6158,
            longitude: -68.3307
          }
        })
      }
    })
  } catch (error) {
    console.error('❌ Error setting up restaurant location fetch:', error)
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    })
  }
})

// PUT /api/admin/restaurant - Update restaurant location
router.put('/restaurant', (req, res) => {
  try {
    const { name, address, latitude, longitude } = req.body
    
    console.log('📍 PUT /api/admin/restaurant - Updating restaurant location:', {
      name, address, latitude, longitude
    })
    
    // Validation
    if (!name || !address || typeof latitude !== 'number' || typeof longitude !== 'number') {
      return res.status(400).json({
        success: false,
        message: 'Datos inválidos. Se requiere name, address, latitude y longitude.'
      })
    }
    
    // Check if restaurant location exists
    const existingQuery = 'SELECT id FROM restaurant_location LIMIT 1'
    
    db.get(existingQuery, [], (err, existing) => {
      if (err) {
        console.error('❌ Error checking existing restaurant:', err)
        return res.status(500).json({
          success: false,
          message: 'Error interno del servidor',
          error: err.message
        })
      }
      
      if (existing) {
        // Update existing
        const updateQuery = `
          UPDATE restaurant_location 
          SET name = ?, address = ?, latitude = ?, longitude = ?, updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `
        
        db.run(updateQuery, [name, address, latitude, longitude, existing.id], function(err) {
          if (err) {
            console.error('❌ Error updating restaurant location:', err)
            return res.status(500).json({
              success: false,
              message: 'Error interno del servidor',
              error: err.message
            })
          }
          
          if (this.changes > 0) {
            console.log('✅ Restaurant location updated successfully')
            res.json({
              success: true,
              message: 'Ubicación del restaurante actualizada correctamente'
            })
          } else {
            res.status(500).json({
              success: false,
              message: 'No se pudo actualizar la ubicación'
            })
          }
        })
      } else {
        // Create new
        const insertQuery = `
          INSERT INTO restaurant_location (name, address, latitude, longitude)
          VALUES (?, ?, ?, ?)
        `
        
        db.run(insertQuery, [name, address, latitude, longitude], function(err) {
          if (err) {
            console.error('❌ Error creating restaurant location:', err)
            return res.status(500).json({
              success: false,
              message: 'Error interno del servidor',
              error: err.message
            })
          }
          
          if (this.changes > 0) {
            console.log('✅ Restaurant location created successfully')
            res.json({
              success: true,
              message: 'Ubicación del restaurante creada correctamente'
            })
          } else {
            res.status(500).json({
              success: false,
              message: 'No se pudo crear la ubicación'
            })
          }
        })
      }
    })
  } catch (error) {
    console.error('❌ Error in restaurant update setup:', error)
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    })
  }
})

// GET /api/admin/delivery-zones - Get all delivery zones
router.get('/delivery-zones', (req, res) => {
  try {
    console.log('🎯 GET /api/admin/delivery-zones - Fetching delivery zones...')
    
    const query = 'SELECT * FROM delivery_zones ORDER BY radius_km ASC'
    
    db.all(query, [], (err, zones) => {
      if (err) {
        console.error('❌ Error fetching delivery zones:', err)
        return res.status(500).json({
          success: false,
          message: 'Error interno del servidor',
          error: err.message
        })
      }
      
      console.log(`✅ Found ${zones.length} delivery zones`)
      res.json({
        success: true,
        data: zones
      })
    })
  } catch (error) {
    console.error('❌ Error setting up delivery zones fetch:', error)
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    })
  }
})

// PUT /api/admin/delivery-zones - Update delivery zones
router.put('/delivery-zones', (req, res) => {
  try {
    const { zones } = req.body
    
    console.log('🎯 PUT /api/admin/delivery-zones - Updating delivery zones:', zones?.length || 0)
    
    if (!Array.isArray(zones)) {
      return res.status(400).json({
        success: false,
        message: 'Se requiere un array de zonas'
      })
    }
    
    // Begin transaction using serialize
    db.serialize(() => {
      db.run('BEGIN TRANSACTION')
      
      let completedUpdates = 0
      let hasError = false
      
      const processZone = (index) => {
        if (index >= zones.length) {
          // All zones processed
          if (hasError) {
            db.run('ROLLBACK')
          } else {
            db.run('COMMIT', (err) => {
              if (err) {
                console.error('❌ Error committing transaction:', err)
                return res.status(500).json({
                  success: false,
                  message: 'Error interno del servidor',
                  error: err.message
                })
              }
              
              console.log('✅ All delivery zones updated successfully')
              res.json({
                success: true,
                message: 'Zonas de entrega actualizadas correctamente'
              })
            })
          }
          return
        }
        
        const zone = zones[index]
        const {
          id,
          name,
          radius_km,
          delivery_cost,
          free_delivery_minimum,
          free_delivery_enabled,
          estimated_time_min,
          estimated_time_max,
          is_active
        } = zone
        
        // Validate required fields
        if (!id || !name || typeof radius_km !== 'number' || 
            typeof delivery_cost !== 'number' || typeof free_delivery_minimum !== 'number' ||
            typeof estimated_time_min !== 'number' || typeof estimated_time_max !== 'number' ||
            typeof free_delivery_enabled !== 'number') {
          console.error(`❌ Invalid data for zone: ${name || id}`)
          hasError = true
          db.run('ROLLBACK')
          return res.status(400).json({
            success: false,
            message: `Datos inválidos para la zona: ${name || id}`
          })
        }
        
        const updateQuery = `
          UPDATE delivery_zones 
          SET name = ?, radius_km = ?, delivery_cost = ?, free_delivery_minimum = ?,
              free_delivery_enabled = ?, estimated_time_min = ?, estimated_time_max = ?, is_active = ?,
              updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `
        
        db.run(updateQuery, [
          name, radius_km, delivery_cost, free_delivery_minimum,
          free_delivery_enabled, estimated_time_min, estimated_time_max, is_active, id
        ], function(err) {
          if (err) {
            console.error(`❌ Error updating zone ${id}:`, err)
            hasError = true
            db.run('ROLLBACK')
            return res.status(500).json({
              success: false,
              message: 'Error interno del servidor',
              error: err.message
            })
          }
          
          if (this.changes === 0) {
            console.error(`❌ No zone found with ID: ${id}`)
            hasError = true
            db.run('ROLLBACK')
            return res.status(404).json({
              success: false,
              message: `No se encontró la zona con ID: ${id}`
            })
          }
          
          // Process next zone
          processZone(index + 1)
        })
      }
      
      // Start processing zones
      processZone(0)
    })
  } catch (error) {
    console.error('❌ Error in delivery zones update setup:', error)
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    })
  }
})

module.exports = router