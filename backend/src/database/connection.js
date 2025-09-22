const sqlite3 = require('sqlite3').verbose()
const path = require('path')

const DB_PATH = process.env.DB_PATH || path.join(__dirname, './orderflow.db')

// Create database connection using sqlite3 consistent with project
let db = null

const getConnection = () => {
  if (!db) {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('Error opening database:', err.message)
      } else {
        console.log('Connected to SQLite database')
        // Enable foreign keys
        db.run('PRAGMA foreign_keys = ON')
      }
    })
  }
  return db
}

// Export the connection
module.exports = getConnection()
