const sqlite3 = require('sqlite3').verbose()
const path = require('path')

const dbPath = process.env.DB_PATH || path.join(__dirname, 'src/database/orderflow.db')

console.log('🔍 Verificando ubicación actual del restaurante...')

// Conectar a la base de datos
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error conectando a la base de datos:', err.message)
    process.exit(1)
  }
  console.log('📦 Conectado a la base de datos')
})

// Primero, verificar qué hay actualmente
db.get('SELECT * FROM restaurant_location ORDER BY id LIMIT 1', [], (err, row) => {
  if (err) {
    console.error('❌ Error consultando ubicación:', err.message)
    process.exit(1)
  }

  if (row) {
    console.log('📍 Ubicación actual encontrada:')
    console.log(`   ID: ${row.id}`)
    console.log(`   Nombre: ${row.name}`)
    console.log(`   Dirección: ${row.address}`)
    console.log(`   Latitud: ${row.latitude}`)
    console.log(`   Longitud: ${row.longitude}`)
    console.log(`   Creado: ${row.created_at}`)
    console.log(`   Actualizado: ${row.updated_at}`)
    console.log('')
    
    // Actualizar con la nueva dirección
    console.log('🔄 Actualizando a la nueva ubicación...')
    
    const newLocation = {
      name: 'OrderFlow Burger House',
      address: 'Av. Hipólito Yrigoyen 1850, M5602 San Rafael, Mendoza, Argentina',
      latitude: -34.6158,
      longitude: -68.3307
    }
    
    const updateQuery = `
      UPDATE restaurant_location 
      SET name = ?, address = ?, latitude = ?, longitude = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `
    
    db.run(updateQuery, [
      newLocation.name,
      newLocation.address,
      newLocation.latitude,
      newLocation.longitude,
      row.id
    ], function(err) {
      if (err) {
        console.error('❌ Error actualizando ubicación:', err.message)
        process.exit(1)
      }
      
      if (this.changes > 0) {
        console.log('✅ Ubicación actualizada correctamente!')
        console.log('')
        console.log('📍 Nueva ubicación:')
        console.log(`   Nombre: ${newLocation.name}`)
        console.log(`   Dirección: ${newLocation.address}`)
        console.log(`   Latitud: ${newLocation.latitude}`)
        console.log(`   Longitud: ${newLocation.longitude}`)
        console.log('')
        console.log('🚀 Ahora puedes recargar el panel admin para ver los cambios!')
      } else {
        console.log('⚠️ No se pudo actualizar la ubicación')
      }
      
      // Cerrar conexión
      db.close((err) => {
        if (err) {
          console.error('Error cerrando base de datos:', err.message)
        }
        process.exit(0)
      })
    })
    
  } else {
    console.log('📍 No se encontró ubicación existente, creando nueva...')
    
    const insertQuery = `
      INSERT INTO restaurant_location (name, address, latitude, longitude)
      VALUES (?, ?, ?, ?)
    `
    
    db.run(insertQuery, [
      'OrderFlow Burger House',
      'Av. Hipólito Yrigoyen 1850, M5602 San Rafael, Mendoza, Argentina',
      -34.6158,
      -68.3307
    ], function(err) {
      if (err) {
        console.error('❌ Error creando ubicación:', err.message)
        process.exit(1)
      }
      
      if (this.changes > 0) {
        console.log('✅ Nueva ubicación creada correctamente!')
        console.log('📍 Ubicación: Av. Hipólito Yrigoyen 1850, M5602 San Rafael, Mendoza, Argentina')
        console.log('🚀 Ahora puedes recargar el panel admin para ver los cambios!')
      } else {
        console.log('⚠️ No se pudo crear la ubicación')
      }
      
      // Cerrar conexión
      db.close((err) => {
        if (err) {
          console.error('Error cerrando base de datos:', err.message)
        }
        process.exit(0)
      })
    })
  }
})