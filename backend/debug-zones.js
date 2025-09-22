const sqlite3 = require('sqlite3').verbose()
const path = require('path')

const dbPath = process.env.DB_PATH || path.join(__dirname, 'src/database/orderflow.db')

console.log('🔍 Debuggeando estado de zonas...')

// Conectar a la base de datos
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error conectando a la base de datos:', err.message)
    process.exit(1)
  }
  console.log('📦 Conectado a la base de datos')
})

// Verificar estructura de la tabla
console.log('\n🏗️ Verificando estructura de tabla delivery_zones:')
db.all("PRAGMA table_info(delivery_zones)", [], (err, columns) => {
  if (err) {
    console.error('❌ Error:', err.message)
    return
  }
  
  console.log('Columnas:')
  columns.forEach(col => {
    console.log(`  - ${col.name}: ${col.type} (default: ${col.dflt_value}, not null: ${col.notnull})`)
  })
  
  const hasColumn = columns.some(col => col.name === 'free_delivery_enabled')
  console.log(`\n✅ Campo 'free_delivery_enabled': ${hasColumn ? 'EXISTE' : 'NO EXISTE'}`)
  
  if (hasColumn) {
    // Mostrar datos actuales
    console.log('\n📊 Datos actuales de zonas:')
    db.all('SELECT * FROM delivery_zones ORDER BY id', [], (err, zones) => {
      if (err) {
        console.error('❌ Error:', err.message)
        return
      }
      
      zones.forEach(zone => {
        console.log(`\n🎯 Zona ${zone.id}: ${zone.name}`)
        console.log(`   Radio: ${zone.radius_km}km`)
        console.log(`   Costo: $${zone.delivery_cost}`)
        console.log(`   Mínimo gratis: $${zone.free_delivery_minimum}`)
        console.log(`   🎛️ Delivery gratis habilitado: ${zone.free_delivery_enabled ? 'SÍ' : 'NO'}`)
        console.log(`   Estado: ${zone.is_active ? 'Activo' : 'Inactivo'}`)
      })
      
      db.close()
    })
  } else {
    console.log('\n❌ El campo free_delivery_enabled no existe!')
    console.log('💡 Ejecuta: node add-free-delivery-toggle.js')
    db.close()
  }
})