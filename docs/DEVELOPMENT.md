# 👨‍💻 Guía de Desarrollo - OrderFlow System

## 🔧 Configuración del Entorno de Desarrollo

### Herramientas Requeridas

#### Prerequisitos
- **Node.js 20.19.0+** - [Descargar](https://nodejs.org/)
- **npm 8.0+** o **yarn 1.22+** - Gestor de paquetes
- **Git** - Control de versiones
- **VS Code** - Editor recomendado

#### Extensiones VS Code Recomendadas
```json
{
  "recommendations": [
    "vue.volar",
    "vue.vscode-typescript-vue-plugin",
    "bradlc.vscode-tailwindcss",
    "ms-vscode.vscode-node-debug2",
    "esbenp.prettier-vscode",
    "ms-vscode.vscode-eslint",
    "formulahendry.auto-rename-tag",
    "christian-kohler.path-intellisense"
  ]
}
```

### Configuración Inicial

#### 1. Clonar y Configurar
```bash
# Clonar repositorio
git clone https://github.com/tuusuario/orderflow-system.git
cd orderflow-system

# Instalar dependencias del frontend
npm install

# Instalar dependencias del backend
cd backend
npm install
cd ..

# Crear archivos de configuración
cp backend/.env.example backend/.env
```

#### 2. Variables de Entorno de Desarrollo
```env
# backend/.env
NODE_ENV=development
PORT=3001
DB_PATH=./src/database/orderflow_dev.db

# JWT
JWT_SECRET=development_secret_key_change_in_production
JWT_EXPIRES_IN=7d

# Logging
LOG_LEVEL=debug

# CORS
CORS_ORIGIN=http://localhost:5173

# Rate Limiting (más permisivo en desarrollo)
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=1000

# File uploads
MAX_FILE_SIZE=10485760  # 10MB para desarrollo
UPLOAD_PATH=./uploads

# Email (configuración de prueba)
EMAIL_HOST=smtp.mailtrap.io
EMAIL_PORT=587
EMAIL_USER=your_mailtrap_user
EMAIL_PASS=your_mailtrap_pass
```

#### 3. Inicializar Base de Datos
```bash
# Desde la carpeta backend
npm run db:init
npm run db:seed  # Cargar datos de prueba
```

#### 4. Scripts de Desarrollo
```bash
# Ejecutar ambos servidores concurrentemente
npm run dev

# O ejecutar por separado:
# Terminal 1 - Frontend (Vite dev server)
npm run dev

# Terminal 2 - Backend (Nodemon)
cd backend
npm run dev

# Terminal 3 - Tailwind watch (opcional)
npm run tailwind:watch
```

## 📁 Estructura Detallada del Proyecto

```
orderflow-system/
├── 📁 backend/                     # Servidor Express.js
│   ├── 📁 src/
│   │   ├── 📁 config/             # Configuraciones y constantes
│   │   │   ├── 📄 database.js     # Config de SQLite
│   │   │   ├── 📄 jwt.js          # Config JWT
│   │   │   └── 📄 multer.js       # Config upload archivos
│   │   ├── 📁 controllers/        # Controladores por dominio
│   │   │   ├── 📄 authController.js
│   │   │   ├── 📄 productController.js
│   │   │   ├── 📄 scheduleController.js
│   │   │   ├── 📄 orderController.js
│   │   │   └── 📄 zoneController.js
│   │   ├── 📁 database/           # DB y migraciones
│   │   │   ├── 📄 init.js         # Inicialización de tablas
│   │   │   ├── 📄 seed.js         # Datos de prueba
│   │   │   └── 📄 orderflow.db    # Archivo SQLite
│   │   ├── 📁 middleware/         # Middleware personalizado
│   │   │   ├── 📄 auth.js         # Autenticación JWT
│   │   │   ├── 📄 admin.js        # Autorización admin
│   │   │   ├── 📄 validation.js   # Validación de datos
│   │   │   └── 📄 errorHandler.js # Manejo de errores
│   │   ├── 📁 models/             # Modelos de datos
│   │   │   ├── 📄 User.js
│   │   │   ├── 📄 Product.js
│   │   │   ├── 📄 Order.js
│   │   │   └── 📄 Schedule.js
│   │   ├── 📁 routes/             # Rutas API por módulo
│   │   │   ├── 📄 index.js        # Rutas principales
│   │   │   ├── 📄 auth.js
│   │   │   ├── 📄 products.js
│   │   │   ├── 📄 schedules.js
│   │   │   ├── 📄 orders.js
│   │   │   └── 📄 zones.js
│   │   ├── 📁 services/           # Lógica de negocio
│   │   │   ├── 📄 authService.js
│   │   │   ├── 📄 scheduleService.js
│   │   │   ├── 📄 orderService.js
│   │   │   └── 📄 emailService.js
│   │   ├── 📁 utils/              # Utilidades generales
│   │   │   ├── 📄 logger.js       # Sistema de logging
│   │   │   ├── 📄 helpers.js      # Funciones auxiliares
│   │   │   └── 📄 constants.js    # Constantes del sistema
│   │   └── 📄 server.js           # Punto de entrada
│   ├── 📁 uploads/                # Archivos subidos
│   │   └── 📁 products/
│   ├── 📁 tests/                  # Tests del backend
│   │   ├── 📄 auth.test.js
│   │   ├── 📄 products.test.js
│   │   └── 📄 schedules.test.js
│   ├── 📄 package.json
│   ├── 📄 .env.example
│   └── 📄 nodemon.json
├── 📁 src/                        # Frontend Vue.js
│   ├── 📁 assets/                 # Assets estáticos
│   │   ├── 📁 images/
│   │   └── 📁 icons/
│   ├── 📁 components/             # Componentes reutilizables
│   │   ├── 📁 admin/             # Componentes admin
│   │   │   ├── 📄 Dashboard.vue
│   │   │   ├── 📄 ProductForm.vue
│   │   │   ├── 📄 ScheduleManager.vue
│   │   │   └── 📄 OrdersList.vue
│   │   ├── 📁 client/            # Componentes cliente
│   │   │   ├── 📄 ProductCard.vue
│   │   │   ├── 📄 CartSidebar.vue
│   │   │   └── 📄 CustomizationModal.vue
│   │   └── 📁 ui/                # Componentes UI generales
│   │       ├── 📄 Button.vue
│   │       ├── 📄 Modal.vue
│   │       ├── 📄 Loading.vue
│   │       └── 📄 Toast.vue
│   ├── 📁 composables/           # Composables Vue
│   │   ├── 📄 useAuth.js
│   │   ├── 📄 useCart.js
│   │   ├── 📄 useToast.js
│   │   └── 📄 useSchedules.js
│   ├── 📁 layouts/               # Layouts de aplicación
│   │   ├── 📄 ClientLayout.vue
│   │   ├── 📄 AdminLayout.vue
│   │   └── 📄 AuthLayout.vue
│   ├── 📁 router/                # Configuración de rutas
│   │   ├── 📄 index.js           # Router principal
│   │   └── 📄 guards.js          # Route guards
│   ├── 📁 services/              # Servicios API
│   │   ├── 📄 api.js             # Cliente axios
│   │   ├── 📄 auth.js            # Servicio auth
│   │   ├── 📄 products.js        # Servicio products
│   │   ├── 📄 schedules.js       # Servicio schedules
│   │   ├── 📄 orders.js          # Servicio orders
│   │   └── 📄 zones.js           # Servicio zones
│   ├── 📁 stores/                # Stores Pinia
│   │   ├── 📄 auth.js            # Store autenticación
│   │   ├── 📄 cart.js            # Store carrito
│   │   ├── 📄 products.js        # Store productos
│   │   └── 📄 ui.js              # Store UI (modales, loading)
│   ├── 📁 styles/                # Estilos globales
│   │   ├── 📄 main.css           # Tailwind + estilos custom
│   │   └── 📄 components.css     # Estilos de componentes
│   ├── 📁 utils/                 # Utilidades frontend
│   │   ├── 📄 formatters.js      # Formateo de datos
│   │   ├── 📄 validators.js      # Validaciones client-side
│   │   └── 📄 constants.js       # Constantes
│   ├── 📁 views/                 # Páginas principales
│   │   ├── 📁 admin/             # Vistas administrativas
│   │   │   ├── 📄 Dashboard.vue
│   │   │   ├── 📄 Products.vue
│   │   │   ├── 📄 Schedules.vue
│   │   │   ├── 📄 Orders.vue
│   │   │   └── 📄 Settings.vue
│   │   ├── 📁 auth/              # Vistas de autenticación
│   │   │   ├── 📄 Login.vue
│   │   │   └── 📄 Register.vue
│   │   ├── 📁 client/            # Vistas del cliente
│   │   │   ├── 📄 Home.vue
│   │   │   ├── 📄 Menu.vue
│   │   │   ├── 📄 Cart.vue
│   │   │   ├── 📄 Checkout.vue
│   │   │   └── 📄 Orders.vue
│   │   └── 📄 NotFound.vue
│   └── 📄 main.js                # Punto de entrada Vue
├── 📁 public/                    # Archivos públicos
│   ├── 📁 images/                # Imágenes del proyecto
│   │   └── 📄 burgerA1.PNG       # Logo principal
│   ├── 📄 favicon.ico
│   └── 📄 robots.txt
├── 📁 docs/                      # Documentación
│   ├── 📄 README.md              # Este archivo
│   ├── 📄 TECHNICAL.md           # Documentación técnica
│   ├── 📄 DEVELOPMENT.md         # Guía de desarrollo
│   └── 📄 DEPLOYMENT.md          # Guía de deployment
├── 📁 tests/                     # Tests e2e
│   └── 📄 cypress.config.js
├── 📄 package.json               # Dependencias frontend
├── 📄 vite.config.js             # Configuración Vite
├── 📄 tailwind.config.js         # Configuración Tailwind
├── 📄 postcss.config.js          # Configuración PostCSS
├── 📄 .env.example               # Ejemplo variables entorno
├── 📄 .gitignore
└── 📄 README.md                  # Documentación principal
```

## 🎨 Estándares de Código

### JavaScript/Vue.js

#### Convenciones de Nomenclatura
```javascript
// Variables y funciones - camelCase
const userName = 'juan';
const fetchUserData = async () => {};

// Componentes Vue - PascalCase
export default {
  name: 'ProductCard'
};

// Constantes - UPPER_SNAKE_CASE
const API_BASE_URL = 'http://localhost:3001/api';
const MAX_RETRY_ATTEMPTS = 3;

// Archivos - kebab-case
// product-card.vue
// user-service.js
```

#### Estructura de Componentes Vue
```vue
<template>
  <div class="component-class">
    <!-- Contenido del template -->
  </div>
</template>

<script setup>
// 1. Imports
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

// 2. Props y emits
const props = defineProps({
  product: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['add-to-cart', 'update'])

// 3. Reactive data
const isLoading = ref(false)
const error = ref(null)

// 4. Computed properties
const formattedPrice = computed(() => {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP'
  }).format(props.product.price)
})

// 5. Methods
const handleAddToCart = () => {
  emit('add-to-cart', props.product)
}

// 6. Lifecycle hooks
onMounted(() => {
  console.log('Component mounted')
})
</script>

<style scoped>
/* Estilos scoped del componente */
.component-class {
  @apply bg-white rounded-lg shadow-md p-4;
}
</style>
```

### CSS/Tailwind

#### Organización de Clases
```vue
<template>
  <!-- Estructura: Layout -> Spacing -> Sizing -> Colors -> Typography -> Effects -->
  <div class="flex flex-col justify-center items-center p-6 w-full max-w-md bg-white text-gray-900 text-lg font-medium rounded-lg shadow-lg hover:shadow-xl transition-shadow">
    
    <!-- Componente interno -->
    <button class="btn btn-primary">
      Click me
    </button>
  </div>
</template>
```

#### Componentes CSS Personalizados
```css
/* styles/components.css */
@layer components {
  .btn {
    @apply px-4 py-2 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2;
  }
  
  .btn-primary {
    @apply bg-burger-meat text-white hover:bg-burger-meat/90 focus:ring-burger-meat/50;
  }
  
  .btn-secondary {
    @apply bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-500/50;
  }
  
  .card {
    @apply bg-white rounded-xl shadow-md overflow-hidden transition-shadow hover:shadow-lg;
  }
}
```

## 🗃️ Gestión de Estado

### Pinia Stores Pattern

#### Estructura de Store
```javascript
// stores/products.js
import { defineStore } from 'pinia'
import { productsApi } from '@/services/api'

export const useProductStore = defineStore('products', {
  // Estado
  state: () => ({
    // Datos principales
    products: [],
    currentProduct: null,
    categories: [],
    
    // Estados de UI
    loading: false,
    error: null,
    
    // Filtros y paginación
    filters: {
      category: null,
      featured: false,
      available: true
    },
    pagination: {
      page: 1,
      limit: 12,
      total: 0
    }
  }),
  
  // Getters (computed)
  getters: {
    // Productos filtrados
    filteredProducts: (state) => {
      return state.products.filter(product => {
        if (state.filters.category && product.category !== state.filters.category) {
          return false
        }
        if (state.filters.featured && !product.is_featured) {
          return false
        }
        if (state.filters.available && !product.is_available) {
          return false
        }
        return true
      })
    },
    
    // Productos por categoría
    productsByCategory: (state) => {
      return state.categories.reduce((acc, category) => {
        acc[category] = state.products.filter(p => p.category === category)
        return acc
      }, {})
    },
    
    // Producto por ID
    getProductById: (state) => {
      return (id) => state.products.find(p => p.id === id)
    }
  },
  
  // Actions
  actions: {
    // Fetch productos con filtros
    async fetchProducts(params = {}) {
      this.loading = true
      this.error = null
      
      try {
        const response = await productsApi.getAll({
          ...this.filters,
          ...params,
          page: this.pagination.page,
          limit: this.pagination.limit
        })
        
        this.products = response.data.products
        this.pagination.total = response.data.total
      } catch (error) {
        this.error = error.message
        console.error('Error fetching products:', error)
      } finally {
        this.loading = false
      }
    },
    
    // Fetch producto específico
    async fetchProduct(id) {
      try {
        const response = await productsApi.getById(id)
        this.currentProduct = response.data.product
        return this.currentProduct
      } catch (error) {
        this.error = error.message
        throw error
      }
    },
    
    // Actualizar filtros
    updateFilters(newFilters) {
      this.filters = { ...this.filters, ...newFilters }
      this.pagination.page = 1 // Reset página
      this.fetchProducts()
    },
    
    // Reset store
    $reset() {
      this.products = []
      this.currentProduct = null
      this.loading = false
      this.error = null
      this.filters = {
        category: null,
        featured: false,
        available: true
      }
      this.pagination = {
        page: 1,
        limit: 12,
        total: 0
      }
    }
  }
})
```

### Composables Pattern

#### useAuth Composable
```javascript
// composables/useAuth.js
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

export function useAuth() {
  const store = useAuthStore()
  const router = useRouter()
  
  // Estado reactivo
  const user = computed(() => store.user)
  const isAuthenticated = computed(() => store.isAuthenticated)
  const isAdmin = computed(() => store.user?.role === 'admin')
  const loading = computed(() => store.loading)
  
  // Métodos
  const login = async (credentials) => {
    try {
      await store.login(credentials)
      const redirectTo = router.currentRoute.value.query.redirect || '/'
      router.push(redirectTo)
    } catch (error) {
      throw error
    }
  }
  
  const logout = async () => {
    await store.logout()
    router.push('/auth/login')
  }
  
  const register = async (userData) => {
    try {
      await store.register(userData)
      router.push('/')
    } catch (error) {
      throw error
    }
  }
  
  return {
    // Estado
    user,
    isAuthenticated,
    isAdmin,
    loading,
    
    // Métodos
    login,
    logout,
    register
  }
}
```

## 🔌 Servicios API

### Cliente Axios Configurado
```javascript
// services/api.js
import axios from 'axios'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/composables/useToast'

// Crear instancia de axios
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor - agregar token
api.interceptors.request.use(
  (config) => {
    const authStore = useAuthStore()
    if (authStore.token) {
      config.headers.Authorization = `Bearer ${authStore.token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor - manejo de errores
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    const authStore = useAuthStore()
    
    if (error.response?.status === 401) {
      authStore.logout()
      toast.error('Sesión expirada. Por favor, inicia sesión nuevamente.')
    } else if (error.response?.status === 403) {
      toast.error('No tienes permisos para realizar esta acción.')
    } else if (error.response?.status >= 500) {
      toast.error('Error del servidor. Inténtalo más tarde.')
    } else if (error.code === 'NETWORK_ERROR') {
      toast.error('Error de conexión. Verifica tu conexión a internet.')
    }
    
    return Promise.reject(error)
  }
)

export default api
```

### Servicio Específico
```javascript
// services/products.js
import api from './api'

export const productsApi = {
  // GET /api/products
  getAll: (params = {}) => {
    return api.get('/products', { params })
  },
  
  // GET /api/products/:id
  getById: (id) => {
    return api.get(`/products/${id}`)
  },
  
  // POST /api/products (admin)
  create: (productData) => {
    return api.post('/products', productData)
  },
  
  // PUT /api/products/:id (admin)
  update: (id, productData) => {
    return api.put(`/products/${id}`, productData)
  },
  
  // DELETE /api/products/:id (admin)
  delete: (id) => {
    return api.delete(`/products/${id}`)
  },
  
  // POST /api/products/:id/upload (admin)
  uploadImage: (id, imageFile) => {
    const formData = new FormData()
    formData.append('image', imageFile)
    
    return api.post(`/products/${id}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  }
}
```

## 🧪 Testing

### Configuración Jest (Backend)
```javascript
// backend/jest.config.js
module.exports = {
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  testMatch: ['**/__tests__/**/*.js', '**/?(*.)+(spec|test).js'],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/database/init.js',
    '!src/server.js'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
}
```

### Test de API (Backend)
```javascript
// backend/tests/auth.test.js
const request = require('supertest')
const app = require('../src/server')
const db = require('../src/config/database')

describe('Auth API', () => {
  beforeEach(async () => {
    // Limpiar y preparar DB para tests
    await db.run('DELETE FROM users')
  })
  
  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        full_name: 'Test User'
      }
      
      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201)
      
      expect(response.body.success).toBe(true)
      expect(response.body.data.user.email).toBe(userData.email)
      expect(response.body.data.token).toBeDefined()
    })
    
    it('should return 400 for invalid email', async () => {
      const userData = {
        username: 'testuser',
        email: 'invalid-email',
        password: 'password123'
      }
      
      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(400)
      
      expect(response.body.success).toBe(false)
      expect(response.body.errors).toBeDefined()
    })
  })
})
```

### Test de Componentes (Frontend)
```javascript
// tests/components/ProductCard.test.js
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import ProductCard from '@/components/client/ProductCard.vue'

describe('ProductCard', () => {
  let wrapper
  const mockProduct = {
    id: 1,
    name: 'Test Burger',
    description: 'Test description',
    price: 5990,
    image_url: '/test-image.jpg',
    is_available: true
  }
  
  beforeEach(() => {
    setActivePinia(createPinia())
    wrapper = mount(ProductCard, {
      props: {
        product: mockProduct
      }
    })
  })
  
  it('renders product information correctly', () => {
    expect(wrapper.find('h3').text()).toBe(mockProduct.name)
    expect(wrapper.find('p').text()).toBe(mockProduct.description)
    expect(wrapper.find('img').attributes('src')).toBe(mockProduct.image_url)
  })
  
  it('emits add-to-cart when button is clicked', async () => {
    const button = wrapper.find('[data-testid="add-to-cart-btn"]')
    await button.trigger('click')
    
    expect(wrapper.emitted('add-to-cart')).toBeTruthy()
    expect(wrapper.emitted('add-to-cart')[0]).toEqual([mockProduct])
  })
})
```

## 🚀 Scripts de Desarrollo

### package.json Scripts
```json
{
  "scripts": {
    "dev": "concurrently \"npm run dev:frontend\" \"npm run dev:backend\"",
    "dev:frontend": "vite",
    "dev:backend": "cd backend && npm run dev",
    "build": "vite build",
    "preview": "vite preview",
    "test": "npm run test:frontend && npm run test:backend",
    "test:frontend": "vitest",
    "test:backend": "cd backend && npm test",
    "lint": "eslint src --ext .vue,.js --fix",
    "format": "prettier --write src/",
    "db:reset": "cd backend && npm run db:init && npm run db:seed",
    "db:migrate": "cd backend && node src/database/migrate.js",
    "logs:backend": "cd backend && tail -f logs/combined.log",
    "deploy:staging": "npm run build && npm run deploy:staging:backend",
    "deploy:production": "npm run build && npm run deploy:production:backend"
  }
}
```

### Scripts Útiles de Desarrollo
```bash
# Resetear base de datos completamente
npm run db:reset

# Ver logs del backend en tiempo real
npm run logs:backend

# Limpiar node_modules y reinstalar
rm -rf node_modules backend/node_modules
npm install
cd backend && npm install

# Generar datos de prueba específicos
cd backend && node scripts/generate-test-data.js

# Verificar estado de la API
curl http://localhost:3001/api/health

# Ejecutar tests específicos
cd backend && npm test -- --grep "schedules"

# Build optimizado para producción
npm run build -- --mode production
```

## 🐛 Debugging

### Configuración VS Code Debug
```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Backend",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/backend/src/server.js",
      "env": {
        "NODE_ENV": "development"
      },
      "console": "integratedTerminal",
      "restart": true,
      "runtimeExecutable": "nodemon",
      "skipFiles": ["<node_internals>/**"]
    },
    {
      "name": "Debug Frontend",
      "type": "chrome",
      "request": "launch",
      "url": "http://localhost:5173",
      "webRoot": "${workspaceFolder}/src",
      "sourceMapPathOverrides": {
        "webpack:///./*": "${webRoot}/*"
      }
    }
  ]
}
```

### Logging en Desarrollo
```javascript
// backend/src/utils/logger.js
const winston = require('winston')

const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'development' ? 'debug' : 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.colorize(),
    winston.format.simple()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ 
      filename: 'logs/error.log', 
      level: 'error' 
    }),
    new winston.transports.File({ 
      filename: 'logs/combined.log' 
    })
  ]
})

// Uso en controladores
logger.info('User logged in', { userId: 123, email: 'user@example.com' })
logger.error('Database error', { error: error.message, stack: error.stack })
logger.debug('Processing order', { orderId: 456, items: order.items })
```

### Vue DevTools
```javascript
// main.js - Solo en desarrollo
import { createApp } from 'vue'
import App from './App.vue'

const app = createApp(App)

if (import.meta.env.DEV) {
  app.config.performance = true
  // Vue DevTools configurado automáticamente
}

app.mount('#app')
```

## 🔄 Git Workflow

### Convención de Commits
```
feat: add schedule management system
fix: resolve cart calculation issue
docs: update API documentation
style: format code with prettier
refactor: optimize database queries
test: add unit tests for auth service
chore: update dependencies
```

### Branch Strategy
```
main (production)
├── develop (integration)
├── feature/schedule-system
├── feature/payment-integration
├── hotfix/cart-bug
└── release/v1.2.0
```

### Pre-commit Hooks
```json
// .husky/pre-commit
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

npm run lint
npm run test:frontend
cd backend && npm test
```

Esta guía de desarrollo proporciona todas las herramientas y estándares necesarios para trabajar eficientemente en el proyecto OrderFlow System.