const sqlite3 = require('sqlite3').verbose()
const path = require('path')

const dbPath = process.env.DB_PATH || path.join(__dirname, 'src/database/orderflow.db')

console.log('🎯 Actualizando coordenadas precisas para Av. Hipólito Yrigoyen 1850...')

// Conectar a la base de datos
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error conectando a la base de datos:', err.message)
    process.exit(1)
  }
  console.log('📦 Conectado a la base de datos')
})

// Coordenadas más precisas para Av. Hipólito Yrigoyen 1850, San Rafael
// Basadas en la intersección aproximada con calles conocidas de la zona
const preciseLocation = {
  name: 'OrderFlow Burger House',
  address: 'Av. Hipólito Yrigoyen 1850, M5602 San Rafael, Mendoza, Argentina',
  latitude: -34.6140,  // Ajustado para la zona comercial de Yrigoyen
  longitude: -68.3280  // Ajustado para el área de Yrigoyen 1850
}

const updateQuery = `
  UPDATE restaurant_location 
  SET name = ?, address = ?, latitude = ?, longitude = ?, updated_at = CURRENT_TIMESTAMP
  WHERE id = 1
`

db.run(updateQuery, [
  preciseLocation.name,
  preciseLocation.address,
  preciseLocation.latitude,
  preciseLocation.longitude
], function(err) {
  if (err) {
    console.error('❌ Error actualizando coordenadas:', err.message)
    process.exit(1)
  }
  
  if (this.changes > 0) {
    console.log('✅ Coordenadas actualizadas correctamente!')
    console.log('')
    console.log('📍 Ubicación actualizada:')
    console.log(`   Nombre: ${preciseLocation.name}`)
    console.log(`   Dirección: ${preciseLocation.address}`)
    console.log(`   Latitud: ${preciseLocation.latitude}`)
    console.log(`   Longitud: ${preciseLocation.longitude}`)
    console.log('')
    console.log('🚀 Recarga el panel admin (Ctrl+F5) para ver los cambios!')
    console.log('📍 El mapa debería centrarse en la nueva ubicación')
  } else {
    console.log('⚠️ No se pudo actualizar las coordenadas')
  }
  
  // Cerrar conexión
  db.close((err) => {
    if (err) {
      console.error('Error cerrando base de datos:', err.message)
    }
    process.exit(0)
  })
})