const sqlite3 = require('sqlite3').verbose()
const path = require('path')

const dbPath = process.env.DB_PATH || path.join(__dirname, 'src/database/orderflow.db')

console.log('🎛️ Agregando toggle de delivery gratis...')

// Conectar a la base de datos
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error conectando a la base de datos:', err.message)
    process.exit(1)
  }
  console.log('📦 Conectado a la base de datos')
})

// Primero verificar si la columna ya existe
db.all("PRAGMA table_info(delivery_zones)", [], (err, columns) => {
  if (err) {
    console.error('❌ Error verificando estructura de tabla:', err.message)
    process.exit(1)
  }

  const hasColumn = columns.some(col => col.name === 'free_delivery_enabled')
  
  if (hasColumn) {
    console.log('✅ La columna free_delivery_enabled ya existe')
    db.close()
    process.exit(0)
    return
  }

  console.log('🔧 Agregando columna free_delivery_enabled...')
  
  // Agregar la nueva columna
  const addColumnQuery = `
    ALTER TABLE delivery_zones 
    ADD COLUMN free_delivery_enabled BOOLEAN DEFAULT 1
  `
  
  db.run(addColumnQuery, [], function(err) {
    if (err) {
      console.error('❌ Error agregando columna:', err.message)
      process.exit(1)
    }
    
    console.log('✅ Columna free_delivery_enabled agregada correctamente!')
    console.log('')
    
    // Verificar que todas las zonas tengan el campo activado por defecto
    const updateQuery = `
      UPDATE delivery_zones 
      SET free_delivery_enabled = 1 
      WHERE free_delivery_enabled IS NULL
    `
    
    db.run(updateQuery, [], function(err) {
      if (err) {
        console.error('❌ Error actualizando valores por defecto:', err.message)
        process.exit(1)
      }
      
      console.log('📋 Estados por defecto:')
      console.log('   ✅ Todas las zonas tienen delivery gratis ACTIVADO')
      console.log('   🎛️ Ahora puedes controlar esto desde el panel admin')
      console.log('')
      console.log('🚀 ¡Funcionalidad lista! Recarga el panel admin')
      
      db.close()
    })
  })
})