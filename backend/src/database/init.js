const sqlite3 = require('sqlite3').verbose()
const path = require('path')
const fs = require('fs').promises

const DB_PATH = process.env.DB_PATH || './src/database/orderflow.db'

// Create database connection
const getDatabase = () => {
  return new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
      console.error('Error opening database:', err.message)
    } else {
      console.log('Connected to SQLite database')
    }
  })
}

// Initialize database tables
const initializeDatabase = async () => {
  try {
    // Ensure database directory exists
    const dbDir = path.dirname(DB_PATH)
    await fs.mkdir(dbDir, { recursive: true })

    return new Promise((resolve, reject) => {
      const db = getDatabase()

      // Enable foreign keys
      db.run('PRAGMA foreign_keys = ON', (err) => {
        if (err) {
          console.error('Error enabling foreign keys:', err)
        }
      })

      const tables = [
        // Users table
        `CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email VARCHAR(255) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          first_name VARCHAR(100) NOT NULL,
          last_name VARCHAR(100) NOT NULL,
          phone VARCHAR(20),
          role VARCHAR(20) DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
          is_active BOOLEAN DEFAULT 1,
          email_verified BOOLEAN DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,

        // Categories table
        `CREATE TABLE IF NOT EXISTS categories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name VARCHAR(100) NOT NULL UNIQUE,
          description TEXT,
          image VARCHAR(255),
          display_order INTEGER DEFAULT 0,
          is_active BOOLEAN DEFAULT 1,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,

        // Products table
        `CREATE TABLE IF NOT EXISTS products (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name VARCHAR(255) NOT NULL,
          description TEXT,
          price DECIMAL(10, 2) NOT NULL,
          category_id INTEGER,
          image VARCHAR(255),
          gallery TEXT, -- JSON array of image URLs
          stock INTEGER,
          is_available BOOLEAN DEFAULT 1,
          is_featured BOOLEAN DEFAULT 0,
          preparation_time INTEGER DEFAULT 15, -- minutes
          ingredients TEXT, -- JSON array
          allergens TEXT, -- JSON array
          nutritional_info TEXT, -- JSON object
          customizations TEXT, -- JSON array of customization options
          display_order INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL
        )`,

        // Delivery zones table
        `CREATE TABLE IF NOT EXISTS delivery_zones (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name VARCHAR(100) NOT NULL,
          description TEXT,
          cost DECIMAL(10, 2) NOT NULL DEFAULT 0,
          free_delivery_threshold DECIMAL(10, 2),
          estimated_time VARCHAR(50), -- e.g., "30-45 min"
          is_active BOOLEAN DEFAULT 1,
          areas TEXT, -- JSON array of area names/codes
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,

        // Orders table
        `CREATE TABLE IF NOT EXISTS orders (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          order_number VARCHAR(50) UNIQUE NOT NULL,
          status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled')),
          subtotal DECIMAL(10, 2) NOT NULL,
          delivery_cost DECIMAL(10, 2) NOT NULL DEFAULT 0,
          total DECIMAL(10, 2) NOT NULL,
          delivery_zone_id INTEGER,
          delivery_address TEXT NOT NULL,
          customer_notes TEXT,
          estimated_delivery_time DATETIME,
          actual_delivery_time DATETIME,
          payment_method VARCHAR(50) DEFAULT 'cash',
          payment_status VARCHAR(50) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
          FOREIGN KEY (delivery_zone_id) REFERENCES delivery_zones (id) ON DELETE SET NULL
        )`,

        // Order items table
        `CREATE TABLE IF NOT EXISTS order_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          order_id INTEGER NOT NULL,
          product_id INTEGER NOT NULL,
          quantity INTEGER NOT NULL,
          unit_price DECIMAL(10, 2) NOT NULL,
          total_price DECIMAL(10, 2) NOT NULL,
          customizations TEXT, -- JSON object
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
          FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE RESTRICT
        )`,

        // Order status history table
        `CREATE TABLE IF NOT EXISTS order_status_history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          order_id INTEGER NOT NULL,
          old_status VARCHAR(50),
          new_status VARCHAR(50) NOT NULL,
          changed_by INTEGER, -- user_id of who changed the status
          notes TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
          FOREIGN KEY (changed_by) REFERENCES users (id) ON DELETE SET NULL
        )`,

        // Settings table for app configuration
        `CREATE TABLE IF NOT EXISTS settings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          key VARCHAR(100) UNIQUE NOT NULL,
          value TEXT,
          description TEXT,
          type VARCHAR(50) DEFAULT 'string', -- string, number, boolean, json
          is_public BOOLEAN DEFAULT 0, -- whether accessible to frontend without auth
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,

        // Customer addresses table
        `CREATE TABLE IF NOT EXISTS customer_addresses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          label VARCHAR(50) NOT NULL, -- 'home', 'work', etc.
          address TEXT NOT NULL,
          delivery_zone_id INTEGER,
          is_default BOOLEAN DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
          FOREIGN KEY (delivery_zone_id) REFERENCES delivery_zones (id) ON DELETE SET NULL
        )`
      ]

      let completedTables = 0
      let hasError = false

      tables.forEach((tableSQL, index) => {
        db.run(tableSQL, (err) => {
          if (err) {
            console.error(`Error creating table ${index + 1}:`, err.message)
            hasError = true
            reject(err)
            return
          }
          
          completedTables++
          console.log(`✅ Table ${index + 1}/${tables.length} created successfully`)
          
          if (completedTables === tables.length) {
            if (!hasError) {
              console.log('🎉 All database tables initialized successfully')
              
              // Create indexes for better performance
              createIndexes(db, () => {
                db.close((err) => {
                  if (err) {
                    console.error('Error closing database:', err.message)
                  }
                  resolve()
                })
              })
            }
          }
        })
      })
    })
  } catch (error) {
    console.error('Database initialization error:', error)
    throw error
  }
}

// Create database indexes
const createIndexes = (db, callback) => {
  const indexes = [
    'CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)',
    'CREATE INDEX IF NOT EXISTS idx_users_role ON users(role)',
    'CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id)',
    'CREATE INDEX IF NOT EXISTS idx_products_available ON products(is_available)',
    'CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)',
    'CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at)',
    'CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id)',
    'CREATE INDEX IF NOT EXISTS idx_order_items_product ON order_items(product_id)',
    'CREATE INDEX IF NOT EXISTS idx_addresses_user ON customer_addresses(user_id)'
  ]

  let completedIndexes = 0

  indexes.forEach((indexSQL) => {
    db.run(indexSQL, (err) => {
      if (err) {
        console.error('Error creating index:', err.message)
      }
      
      completedIndexes++
      if (completedIndexes === indexes.length) {
        console.log('✅ Database indexes created successfully')
        callback()
      }
    })
  })
}

module.exports = initializeDatabase