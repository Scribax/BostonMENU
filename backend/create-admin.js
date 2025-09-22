const sqlite3 = require('sqlite3').verbose()
const bcrypt = require('bcryptjs')
const path = require('path')

const dbPath = process.env.DB_PATH || path.join(__dirname, 'src/database/orderflow.db')

console.log('👤 Creando usuario administrador...')

// Conectar a la base de datos
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error conectando a la base de datos:', err.message)
    process.exit(1)
  }
  console.log('📦 Conectado a la base de datos')
})

// Datos del admin por defecto
const adminData = {
  email: 'admin@orderflow.com',
  password: 'admin123', // Cambia esta contraseña en producción
  first_name: 'Admin',
  last_name: 'OrderFlow',
  phone: '+54 260 123-4567',
  role: 'admin'
}

console.log('🔐 Generando contraseña encriptada...')

// Encriptar contraseña
bcrypt.hash(adminData.password, 10, (err, hashedPassword) => {
  if (err) {
    console.error('❌ Error encriptando contraseña:', err.message)
    process.exit(1)
  }

  // Insertar o actualizar usuario admin
  const query = `
    INSERT OR REPLACE INTO users (
      email, password, first_name, last_name, phone, role, is_active, email_verified
    ) VALUES (?, ?, ?, ?, ?, ?, 1, 1)
  `

  db.run(query, [
    adminData.email,
    hashedPassword,
    adminData.first_name,
    adminData.last_name,
    adminData.phone,
    adminData.role
  ], function(err) {
    if (err) {
      console.error('❌ Error creando usuario admin:', err.message)
      process.exit(1)
    }

    console.log('✅ Usuario administrador creado correctamente!')
    console.log('')
    console.log('📋 Credenciales de acceso:')
    console.log(`   📧 Email: ${adminData.email}`)
    console.log(`   🔑 Contraseña: ${adminData.password}`)
    console.log('')
    console.log('⚠️  IMPORTANTE: Cambia la contraseña después del primer login')
    console.log('')
    console.log('🚀 Puedes iniciar sesión en: http://localhost:5173/auth/login')
    console.log('🗺️ Panel de zonas: http://localhost:5173/admin/zones')
    
    // Cerrar conexión
    db.close((err) => {
      if (err) {
        console.error('Error cerrando base de datos:', err.message)
      }
      process.exit(0)
    })
  })
})