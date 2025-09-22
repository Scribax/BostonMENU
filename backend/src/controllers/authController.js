const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { validationResult } = require('express-validator')
const sqlite3 = require('sqlite3').verbose()

const DB_PATH = process.env.DB_PATH || './src/database/orderflow.db'

// Get database connection
const getDatabase = () => {
  return new sqlite3.Database(DB_PATH)
}

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  )
}

// Register new user
const register = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Datos de registro inválidos',
        details: errors.array()
      })
    }

    const { email, password, first_name, last_name, phone, role = 'customer' } = req.body

    // Only allow admin registration if user is already admin
    if (role === 'admin' && (!req.user || req.user.role !== 'admin')) {
      return res.status(403).json({
        success: false,
        error: 'No tienes permisos para crear usuarios administradores'
      })
    }

    const db = getDatabase()

    // Check if user already exists
    const existingUser = await new Promise((resolve, reject) => {
      db.get(
        'SELECT id FROM users WHERE email = ?',
        [email],
        (err, row) => {
          if (err) reject(err)
          else resolve(row)
        }
      )
    })

    if (existingUser) {
      db.close()
      return res.status(400).json({
        success: false,
        error: 'El usuario ya existe con este email'
      })
    }

    // Hash password
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12
    const hashedPassword = await bcrypt.hash(password, saltRounds)

    // Insert user into database
    const userId = await new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO users (email, password, first_name, last_name, phone, role, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
        [email, hashedPassword, first_name, last_name, phone, role],
        function(err) {
          if (err) reject(err)
          else resolve(this.lastID)
        }
      )
    })

    // Get the created user
    const newUser = await new Promise((resolve, reject) => {
      db.get(
        'SELECT id, email, first_name, last_name, phone, role, is_active, created_at FROM users WHERE id = ?',
        [userId],
        (err, row) => {
          if (err) reject(err)
          else resolve(row)
        }
      )
    })

    db.close()

    // Generate token
    const token = generateToken(newUser)

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        first_name: newUser.first_name,
        last_name: newUser.last_name,
        phone: newUser.phone,
        role: newUser.role,
        is_active: newUser.is_active,
        created_at: newUser.created_at
      }
    })

  } catch (error) {
    console.error('Register error:', error)
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor durante el registro'
    })
  }
}

// Login user
const login = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Datos de login inválidos',
        details: errors.array()
      })
    }

    const { email, password } = req.body

    const db = getDatabase()

    // Find user by email
    const user = await new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM users WHERE email = ?',
        [email],
        (err, row) => {
          if (err) reject(err)
          else resolve(row)
        }
      )
    })

    db.close()

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Credenciales inválidas'
      })
    }

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        error: 'Cuenta desactivada. Contacta al soporte.'
      })
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: 'Credenciales inválidas'
      })
    }

    // Generate token
    const token = generateToken(user)

    res.json({
      success: true,
      message: 'Login exitoso',
      token,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        phone: user.phone,
        role: user.role,
        is_active: user.is_active,
        created_at: user.created_at
      }
    })

  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor durante el login'
    })
  }
}

// Logout user (optional - mainly for cleanup)
const logout = (req, res) => {
  // In a stateless JWT system, logout is mainly handled on the frontend
  // by removing the token from storage. This endpoint exists for consistency
  // and potential future token blacklisting implementation
  
  res.json({
    success: true,
    message: 'Logout exitoso'
  })
}

// Get current user profile
const getProfile = async (req, res) => {
  try {
    const db = getDatabase()

    const user = await new Promise((resolve, reject) => {
      db.get(
        'SELECT id, email, first_name, last_name, phone, role, is_active, email_verified, created_at, updated_at FROM users WHERE id = ?',
        [req.user.id],
        (err, row) => {
          if (err) reject(err)
          else resolve(row)
        }
      )
    })

    db.close()

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Usuario no encontrado'
      })
    }

    res.json({
      success: true,
      user
    })

  } catch (error) {
    console.error('Get profile error:', error)
    res.status(500).json({
      success: false,
      error: 'Error al obtener el perfil del usuario'
    })
  }
}

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const { first_name, last_name, phone } = req.body

    // Validate input
    if (!first_name || !last_name) {
      return res.status(400).json({
        success: false,
        error: 'Nombre y apellido son requeridos'
      })
    }

    const db = getDatabase()

    // Update user profile
    await new Promise((resolve, reject) => {
      db.run(
        'UPDATE users SET first_name = ?, last_name = ?, phone = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [first_name, last_name, phone, req.user.id],
        (err) => {
          if (err) reject(err)
          else resolve()
        }
      )
    })

    // Get updated user
    const updatedUser = await new Promise((resolve, reject) => {
      db.get(
        'SELECT id, email, first_name, last_name, phone, role, is_active, email_verified, created_at, updated_at FROM users WHERE id = ?',
        [req.user.id],
        (err, row) => {
          if (err) reject(err)
          else resolve(row)
        }
      )
    })

    db.close()

    res.json({
      success: true,
      message: 'Perfil actualizado exitosamente',
      user: updatedUser
    })

  } catch (error) {
    console.error('Update profile error:', error)
    res.status(500).json({
      success: false,
      error: 'Error al actualizar el perfil'
    })
  }
}

// Change password
const changePassword = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        details: errors.array()
      })
    }

    const { currentPassword, newPassword } = req.body

    const db = getDatabase()

    // Get current user with password
    const user = await new Promise((resolve, reject) => {
      db.get(
        'SELECT id, password FROM users WHERE id = ?',
        [req.user.id],
        (err, row) => {
          if (err) reject(err)
          else resolve(row)
        }
      )
    })

    if (!user) {
      db.close()
      return res.status(404).json({
        success: false,
        error: 'Usuario no encontrado'
      })
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password)

    if (!isCurrentPasswordValid) {
      db.close()
      return res.status(400).json({
        success: false,
        error: 'La contraseña actual es incorrecta'
      })
    }

    // Hash new password
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds)

    // Update password
    await new Promise((resolve, reject) => {
      db.run(
        'UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [hashedNewPassword, req.user.id],
        (err) => {
          if (err) reject(err)
          else resolve()
        }
      )
    })

    db.close()

    res.json({
      success: true,
      message: 'Contraseña cambiada exitosamente'
    })

  } catch (error) {
    console.error('Change password error:', error)
    res.status(500).json({
      success: false,
      error: 'Error al cambiar la contraseña'
    })
  }
}

// Verify token
const verifyToken = (req, res) => {
  // If we reach this point, the token is valid (handled by middleware)
  res.json({
    success: true,
    message: 'Token válido',
    user: {
      id: req.user.id,
      email: req.user.email,
      role: req.user.role
    }
  })
}

module.exports = {
  register,
  login,
  logout,
  getProfile,
  updateProfile,
  changePassword,
  verifyToken
}