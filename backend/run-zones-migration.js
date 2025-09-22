const sqlite3 = require('sqlite3').verbose()
const fs = require('fs')
const path = require('path')

const dbPath = process.env.DB_PATH || path.join(__dirname, 'src/database/orderflow.db')
const migrationPath = path.join(__dirname, 'src/database/zones-migration.sql')

console.log('🔧 Ejecutando migración de zonas de entrega...')

// Leer el archivo SQL
const migration = fs.readFileSync(migrationPath, 'utf8')

// Conectar a la base de datos
const db = new sqlite3.Database(dbPath)

// Verificar si las tablas ya existen
db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='delivery_zones'", (err, row) => {
  if (row) {
    console.log('⚠️  La tabla delivery_zones ya existe. Actualizando...')
    
    // Crear nueva estructura
    const newMigration = `
      -- Crear tablas nuevas con estructura correcta
      CREATE TABLE IF NOT EXISTS restaurant_location_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name VARCHAR(255) NOT NULL DEFAULT 'Mi Hamburguería',
        address TEXT NOT NULL,
        latitude DECIMAL(10, 8) NOT NULL,
        longitude DECIMAL(11, 8) NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE TABLE IF NOT EXISTS delivery_zones_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name VARCHAR(255) NOT NULL,
        radius_km DECIMAL(5, 2) NOT NULL,
        delivery_cost DECIMAL(10, 2) NOT NULL,
        free_delivery_minimum DECIMAL(10, 2) DEFAULT 0,
        estimated_time_min INTEGER NOT NULL DEFAULT 30,
        estimated_time_max INTEGER NOT NULL DEFAULT 45,
        is_active BOOLEAN DEFAULT 1,
        sort_order INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      
      -- Insertar datos por defecto
      INSERT OR REPLACE INTO restaurant_location_new (id, name, address, latitude, longitude) 
      VALUES (1, 'OrderFlow Burger House', 'Av. Hipólito Yrigoyen 1850, M5602 San Rafael, Mendoza, Argentina', -34.6158, -68.3307);
      
      INSERT OR REPLACE INTO delivery_zones_new (id, name, radius_km, delivery_cost, free_delivery_minimum, estimated_time_min, estimated_time_max, sort_order) VALUES
      (1, 'Centro (0-2km)', 2.0, 2000, 8000, 20, 30, 1),
      (2, 'Zona Intermedia (2-5km)', 5.0, 3500, 12000, 30, 45, 2),
      (3, 'Zona Exterior (5-8km)', 8.0, 5000, 15000, 45, 60, 3);
      
      -- Reemplazar tablas
      DROP TABLE IF EXISTS restaurant_location;
      DROP TABLE IF EXISTS delivery_zones;
      ALTER TABLE restaurant_location_new RENAME TO restaurant_location;
      ALTER TABLE delivery_zones_new RENAME TO delivery_zones;
      
      -- Crear índices
      CREATE INDEX IF NOT EXISTS idx_delivery_zones_active ON delivery_zones(is_active);
      CREATE INDEX IF NOT EXISTS idx_delivery_zones_sort ON delivery_zones(sort_order);
    `
    
    db.exec(newMigration, (err) => {
      if (err) {
        console.error('❌ Error al actualizar tablas:', err.message)
        process.exit(1)
      } else {
        console.log('✅ Tablas actualizadas correctamente')
        console.log('📍 Ubicación del restaurante: San Rafael, Mendoza')
        console.log('🎯 Zonas por defecto creadas:')
        console.log('   - Centro (0-2km): $2.000')
        console.log('   - Zona Intermedia (2-5km): $3.500')
        console.log('   - Zona Exterior (5-8km): $5.000')
      }
      db.close()
    })
  } else {
    // Ejecutar migración normal
    db.exec(migration, (err) => {
      if (err) {
        console.error('❌ Error al ejecutar migración:', err.message)
        process.exit(1)
      } else {
        console.log('✅ Migración de zonas ejecutada correctamente')
        console.log('📍 Ubicación del restaurante: San Rafael, Mendoza')
        console.log('🎯 Zonas por defecto creadas:')
        console.log('   - Centro (0-2km): $2.000')
        console.log('   - Zona Intermedia (2-5km): $3.500')
        console.log('   - Zona Exterior (5-8km): $5.000')
      }
      db.close()
    })
  }
})
