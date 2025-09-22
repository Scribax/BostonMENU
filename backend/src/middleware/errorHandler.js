// Error handling middleware
const errorHandler = (err, req, res, next) => {
  let error = { ...err }
  error.message = err.message

  // Log error
  console.error('Error Handler:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString()
  })

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Recurso no encontrado'
    error = { message, statusCode: 404 }
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const message = 'Datos duplicados detectados'
    error = { message, statusCode: 400 }
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message)
    error = { message: message.join(', '), statusCode: 400 }
  }

  // SQLite constraint error
  if (err.code === 'SQLITE_CONSTRAINT') {
    let message = 'Error de restricción de base de datos'
    
    if (err.message.includes('UNIQUE constraint failed')) {
      message = 'El registro ya existe'
    } else if (err.message.includes('FOREIGN KEY constraint failed')) {
      message = 'Referencia inválida a otro registro'
    } else if (err.message.includes('NOT NULL constraint failed')) {
      message = 'Campos requeridos faltantes'
    }
    
    error = { message, statusCode: 400 }
  }

  // SQLite database error
  if (err.code && err.code.startsWith('SQLITE_')) {
    const message = 'Error de base de datos'
    error = { message, statusCode: 500 }
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Token de acceso inválido'
    error = { message, statusCode: 401 }
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token de acceso expirado'
    error = { message, statusCode: 401 }
  }

  // Multer upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    const message = 'El archivo es demasiado grande'
    error = { message, statusCode: 400 }
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    const message = 'Demasiados archivos'
    error = { message, statusCode: 400 }
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    const message = 'Tipo de archivo no esperado'
    error = { message, statusCode: 400 }
  }

  // Express validator errors
  if (err.errors && Array.isArray(err.errors)) {
    const message = err.errors.map(e => e.msg).join(', ')
    error = { message, statusCode: 400 }
  }

  // Default to 500 server error
  const statusCode = error.statusCode || 500
  const message = error.message || 'Error interno del servidor'

  // Send error response
  const errorResponse = {
    success: false,
    error: message,
    ...(process.env.NODE_ENV === 'development' && {
      stack: err.stack,
      details: error
    })
  }

  res.status(statusCode).json(errorResponse)
}

// Async error handler wrapper
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}

// Not found handler
const notFound = (req, res, next) => {
  const error = new Error(`Ruta no encontrada - ${req.originalUrl}`)
  error.statusCode = 404
  next(error)
}

module.exports = {
  errorHandler,
  asyncHandler,
  notFound
}