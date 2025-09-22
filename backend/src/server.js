require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const rateLimit = require('express-rate-limit')
const path = require('path')

// Import routes
const authRoutes = require('./routes/auth')
const userRoutes = require('./routes/users')
const productRoutes = require('./routes/products')
const categoryRoutes = require('./routes/categories')
const orderRoutes = require('./routes/orders')
const deliveryZoneRoutes = require('./routes/deliveryZones')
const zonesRoutes = require('./routes/zones')
const schedulesRoutes = require('./routes/schedules')
const adminRoutes = require('./routes/admin')

// Import middleware
const { errorHandler } = require('./middleware/errorHandler')
const { authenticateToken } = require('./middleware/auth')

// Initialize Express app
const app = express()
const PORT = process.env.PORT || 3001

// Security middleware
app.use(helmet())

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Demasiadas peticiones desde esta IP, intenta de nuevo más tarde.'
  }
})
app.use('/api/', limiter)

// CORS configuration
const corsOptions = {
  origin: [
    process.env.CLIENT_URL || 'http://localhost:5173',
    process.env.ADMIN_URL || 'http://localhost:5173'
  ],
  credentials: true,
  optionsSuccessStatus: 200
}
app.use(cors(corsOptions))

// Body parsing middleware
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
} else {
  app.use(morgan('combined'))
}

// Static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'OrderFlow API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  })
})

// API routes
app.use('/api/auth', authRoutes)
app.use('/api/users', authenticateToken, userRoutes)
app.use('/api/products', productRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/orders', authenticateToken, orderRoutes)
app.use('/api/delivery-zones', deliveryZoneRoutes)
app.use('/api/zones', zonesRoutes)
app.use('/api/schedules', schedulesRoutes)
// Temporarily disable admin auth for development
// TODO: Re-enable for production
app.use('/api/admin', adminRoutes)

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Bienvenido a OrderFlow API',
    version: '1.0.0',
    documentation: '/api/docs',
    endpoints: {
      auth: '/api/auth',
      products: '/api/products',
      orders: '/api/orders',
      admin: '/api/admin'
    }
  })
})

// 404 handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint no encontrado',
    message: `La ruta ${req.originalUrl} no existe`,
    availableEndpoints: [
      '/api/auth',
      '/api/products',
      '/api/orders',
      '/api/admin'
    ]
  })
})

// Error handling middleware (should be last)
app.use(errorHandler)

// Initialize database and start server
const initializeDatabase = require('./database/init')

const startServer = async () => {
  try {
    // Initialize database
    await initializeDatabase()
    console.log('✅ Database initialized successfully')

    // Start server
    app.listen(PORT, () => {
      console.log('🚀 OrderFlow Server Status:')
      console.log(`├── Server running on port ${PORT}`)
      console.log(`├── Environment: ${process.env.NODE_ENV}`)
      console.log(`├── API URL: http://localhost:${PORT}`)
      console.log(`├── Health Check: http://localhost:${PORT}/health`)
      console.log('└── Press Ctrl+C to stop')
    })
  } catch (error) {
    console.error('❌ Failed to start server:', error)
    process.exit(1)
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.error('Unhandled Promise Rejection:', err)
  console.log('Shutting down server due to unhandled promise rejection')
  process.exit(1)
})

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err)
  console.log('Shutting down server due to uncaught exception')
  process.exit(1)
})

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...')
  process.exit(0)
})

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...')
  process.exit(0)
})

// Start the server
startServer()

module.exports = app