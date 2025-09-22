const jwt = require('jsonwebtoken')
const sqlite3 = require('sqlite3').verbose()

const DB_PATH = process.env.DB_PATH || './src/database/orderflow.db'

// Get database connection
const getDatabase = () => {
  return new sqlite3.Database(DB_PATH)
}

// Middleware to authenticate JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1] // Bearer TOKEN

  if (!token) {
    return res.status(401).json({
      error: 'Token de acceso requerido',
      message: 'Debes proporcionar un token de autenticación válido'
    })
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      console.error('JWT verification error:', err)
      return res.status(403).json({
        error: 'Token inválido',
        message: 'El token proporcionado no es válido o ha expirado'
      })
    }

    req.user = user
    next()
  })
}

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      error: 'Acceso no autorizado',
      message: 'Debes estar autenticado para acceder a este recurso'
    })
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      error: 'Acceso denegado',
      message: 'Solo los administradores pueden acceder a este recurso'
    })
  }

  next()
}

// Middleware to check if user can access resource (own resource or admin)
const requireOwnershipOrAdmin = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: 'Acceso no autorizado',
        message: 'Debes estar autenticado para acceder a este recurso'
      })
    }

    // Admin can access any resource
    if (req.user.role === 'admin') {
      return next()
    }

    // For non-admin users, check if they own the resource
    const userId = req.params.userId || req.params.id
    
    if (!userId) {
      return res.status(400).json({
        error: 'ID de usuario requerido',
        message: 'El ID del usuario es necesario para verificar la propiedad del recurso'
      })
    }

    if (parseInt(userId) !== parseInt(req.user.id)) {
      return res.status(403).json({
        error: 'Acceso denegado',
        message: 'Solo puedes acceder a tus propios recursos'
      })
    }

    next()
  } catch (error) {
    console.error('Ownership check error:', error)
    res.status(500).json({
      error: 'Error interno del servidor',
      message: 'Error al verificar la propiedad del recurso'
    })
  }
}

// Middleware to validate user exists and is active
const validateUserExists = async (req, res, next) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        error: 'Usuario no autenticado',
        message: 'Información de usuario no válida en el token'
      })
    }

    const db = getDatabase()

    db.get(
      'SELECT id, email, role, is_active FROM users WHERE id = ?',
      [req.user.id],
      (err, user) => {
        db.close()

        if (err) {
          console.error('Database error:', err)
          return res.status(500).json({
            error: 'Error interno del servidor',
            message: 'Error al verificar la información del usuario'
          })
        }

        if (!user) {
          return res.status(401).json({
            error: 'Usuario no encontrado',
            message: 'El usuario asociado al token no existe'
          })
        }

        if (!user.is_active) {
          return res.status(403).json({
            error: 'Cuenta desactivada',
            message: 'Tu cuenta ha sido desactivada. Contacta al soporte'
          })
        }

        // Update req.user with fresh data from database
        req.user = {
          ...req.user,
          is_active: user.is_active,
          role: user.role
        }

        next()
      }
    )
  } catch (error) {
    console.error('User validation error:', error)
    res.status(500).json({
      error: 'Error interno del servidor',
      message: 'Error al validar el usuario'
    })
  }
}

// Optional authentication - proceed even if no token
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    req.user = null
    return next()
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      req.user = null
    } else {
      req.user = user
    }
    next()
  })
}

module.exports = {
  authenticateToken,
  requireAdmin,
  requireOwnershipOrAdmin,
  validateUserExists,
  optionalAuth
}