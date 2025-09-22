const sqlite3 = require('sqlite3').verbose()
const path = require('path')

const dbPath = process.env.DB_PATH || path.join(__dirname, 'src/database/orderflow.db')

console.log('🔄 Reseteando delivery gratis para todas las zonas...')

// Conectar a la base de datos
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error conectando a la base de datos:', err.message)
    process.exit(1)
  }
  console.log('📦 Conectado a la base de datos')
})

// Activar delivery gratis para todas las zonas
const updateQuery = `
  UPDATE delivery_zones 
  SET free_delivery_enabled = 1, updated_at = CURRENT_TIMESTAMP
  WHERE free_delivery_enabled IS NULL OR free_delivery_enabled = 0
`

db.run(updateQuery, [], function(err) {
  if (err) {
    console.error('❌ Error actualizando zonas:', err.message)
    process.exit(1)
  }
  
  console.log(`✅ Se actualizaron ${this.changes} zonas`)
  
  // Verificar el resultado
  db.all('SELECT id, name, free_delivery_enabled FROM delivery_zones ORDER BY id', [], (err, zones) => {
    if (err) {
      console.error('❌ Error:', err.message)
      return
    }
    
    console.log('\n🎛️ Estado actual:')
    zones.forEach(zone => {
      const status = zone.free_delivery_enabled ? '🟢 ACTIVADO' : '🔴 DESACTIVADO'
      console.log(`   Zona ${zone.id} (${zone.name}): ${status}`)
    })
    
    console.log('\n🚀 Ahora puedes usar el panel admin para configurar según necesites!')
    
    db.close()
  })
})