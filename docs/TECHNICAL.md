# 📋 Documentación Técnica - OrderFlow System

## 🗄️ Base de Datos - Esquema Detallado

### Tabla: users
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,           -- Hash bcrypt
    full_name TEXT,
    phone TEXT,
    address TEXT,
    role TEXT DEFAULT 'customer',     -- 'customer', 'admin', 'staff'
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Tabla: products
```sql
CREATE TABLE products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    category TEXT NOT NULL,           -- 'Clásicas', 'Premium', 'Vegetarianas', etc.
    image_url TEXT,
    emoji TEXT,
    is_available BOOLEAN DEFAULT 1,
    is_featured BOOLEAN DEFAULT 0,
    customizable BOOLEAN DEFAULT 0,   -- Si permite personalización
    badge TEXT,                       -- 'Más vendida', 'Nuevo', 'Especial'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Tabla: ingredients
```sql
CREATE TABLE ingredients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER,
    name TEXT NOT NULL,
    category TEXT NOT NULL,           -- 'base', 'protein', 'cheese', 'vegetable', 'sauce'
    price DECIMAL(10,2) DEFAULT 0,   -- Precio base del ingrediente
    required BOOLEAN DEFAULT 0,       -- Si es obligatorio
    removable BOOLEAN DEFAULT 1,      -- Si se puede quitar
    quantity INTEGER DEFAULT 1,       -- Cantidad por defecto
    max_quantity INTEGER DEFAULT 1,   -- Cantidad máxima
    price_per_extra DECIMAL(10,2) DEFAULT 0, -- Precio por unidad extra
    emoji TEXT,
    FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
);
```

### Tabla: product_extras
```sql
CREATE TABLE product_extras (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER,
    name TEXT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    category TEXT NOT NULL,           -- 'protein', 'vegetable', 'cheese', 'sauce'
    emoji TEXT,
    is_available BOOLEAN DEFAULT 1,
    FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
);
```

### Tabla: operating_hours
```sql
CREATE TABLE operating_hours (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    day_of_week INTEGER NOT NULL,    -- 0=Domingo, 1=Lunes, ..., 6=Sábado
    day_name TEXT NOT NULL,          -- 'Domingo', 'Lunes', etc.
    service_type TEXT NOT NULL,      -- 'delivery', 'salon'
    is_open BOOLEAN DEFAULT 0,       -- Si está abierto ese día
    open_time TIME,                  -- Hora de apertura (HH:MM)
    close_time TIME,                 -- Hora de cierre (HH:MM)
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(day_of_week, service_type)
);
```

### Tabla: delivery_zones
```sql
CREATE TABLE delivery_zones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,              -- Nombre de la zona
    coordinates TEXT NOT NULL,       -- JSON con polígono de coordenadas
    delivery_fee DECIMAL(10,2) NOT NULL, -- Costo de delivery
    min_order DECIMAL(10,2) DEFAULT 0,   -- Pedido mínimo
    is_active BOOLEAN DEFAULT 1,
    free_delivery BOOLEAN DEFAULT 0,     -- Si tiene delivery gratis
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Tabla: orders
```sql
CREATE TABLE orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    order_number TEXT UNIQUE NOT NULL,   -- Número de orden único
    total_amount DECIMAL(10,2) NOT NULL,
    status TEXT DEFAULT 'pending',       -- 'pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'
    delivery_type TEXT NOT NULL,         -- 'delivery', 'pickup'
    delivery_address TEXT,
    delivery_fee DECIMAL(10,2) DEFAULT 0,
    delivery_zone_id INTEGER,
    customer_name TEXT,
    customer_phone TEXT,
    customer_email TEXT,
    notes TEXT,                          -- Notas del cliente
    admin_notes TEXT,                    -- Notas del admin
    estimated_time INTEGER,              -- Tiempo estimado en minutos
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id),
    FOREIGN KEY (delivery_zone_id) REFERENCES delivery_zones (id)
);
```

### Tabla: order_items
```sql
CREATE TABLE order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,   -- Precio unitario al momento de la orden
    customizations TEXT,                 -- JSON con personalizaciones
    subtotal DECIMAL(10,2) NOT NULL,     -- Subtotal del item
    FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products (id)
);
```

### Índices para Optimización
```sql
-- Índices principales
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active);

CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_available ON products(is_available);
CREATE INDEX idx_products_featured ON products(is_featured);

CREATE INDEX idx_ingredients_product ON ingredients(product_id);
CREATE INDEX idx_extras_product ON product_extras(product_id);

CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at);
CREATE INDEX idx_orders_number ON orders(order_number);

CREATE INDEX idx_order_items_order ON order_items(order_id);

CREATE INDEX idx_operating_hours_service ON operating_hours(service_type, day_of_week);

CREATE INDEX idx_zones_active ON delivery_zones(is_active);
```

## 🔗 API Endpoints Detallados

### 🔐 Autenticación (/api/auth)

#### POST /api/auth/register
Registro de nuevo usuario

**Cuerpo de la petición:**
```json
{
  "username": "string (requerido, 3-30 caracteres)",
  "email": "string (requerido, email válido)",
  "password": "string (requerido, mínimo 6 caracteres)",
  "full_name": "string (opcional)",
  "phone": "string (opcional)"
}
```

**Respuesta exitosa (201):**
```json
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "data": {
    "user": {
      "id": 1,
      "username": "usuario123",
      "email": "usuario@email.com",
      "full_name": "Nombre Completo",
      "role": "customer"
    },
    "token": "jwt_token_here"
  }
}
```

#### POST /api/auth/login
Iniciar sesión

**Cuerpo de la petición:**
```json
{
  "email": "string (requerido)",
  "password": "string (requerido)"
}
```

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "user": {
      "id": 1,
      "username": "usuario123",
      "email": "usuario@email.com",
      "full_name": "Nombre Completo",
      "role": "customer"
    },
    "token": "jwt_token_here"
  }
}
```

#### GET /api/auth/profile
Obtener perfil del usuario autenticado

**Headers requeridos:**
```
Authorization: Bearer {jwt_token}
```

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "username": "usuario123",
      "email": "usuario@email.com",
      "full_name": "Nombre Completo",
      "phone": "+56912345678",
      "address": "Dirección del usuario",
      "role": "customer",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

### 🍔 Productos (/api/products)

#### GET /api/products
Obtener lista de productos

**Parámetros de consulta opcionales:**
- `category`: Filtrar por categoría
- `featured`: `true` para solo productos destacados
- `available`: `true` para solo productos disponibles
- `limit`: Límite de resultados (defecto: 50)
- `offset`: Desplazamiento para paginación (defecto: 0)

**Ejemplo:** `/api/products?category=Clásicas&featured=true&limit=10`

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": 1,
        "name": "Burger Clásica",
        "description": "Carne 180g, lechuga, tomate...",
        "price": 5990,
        "category": "Clásicas",
        "image_url": "/uploads/burger-clasica.jpg",
        "emoji": "🍔",
        "is_available": true,
        "is_featured": true,
        "customizable": true,
        "badge": "Más vendida",
        "ingredients": [...],
        "extras": [...]
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 10
  }
}
```

#### GET /api/products/:id
Obtener producto específico con detalles completos

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": {
    "product": {
      "id": 1,
      "name": "Burger Clásica",
      "description": "Descripción detallada...",
      "price": 5990,
      "category": "Clásicas",
      "customizable": true,
      "ingredients": [
        {
          "id": 1,
          "name": "Pan de hamburguesa",
          "category": "base",
          "required": true,
          "removable": false,
          "price": 0,
          "emoji": "🍞"
        }
      ],
      "extras": [
        {
          "id": 101,
          "name": "Bacon crujiente",
          "price": 800,
          "category": "protein",
          "emoji": "🥓"
        }
      ]
    }
  }
}
```

### 🕒 Horarios (/api/schedules)

#### GET /api/schedules
Obtener todos los horarios de la semana

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": {
    "schedules": {
      "delivery": [
        {
          "day_of_week": 1,
          "day_name": "Lunes",
          "is_open": false,
          "open_time": null,
          "close_time": null
        },
        {
          "day_of_week": 3,
          "day_name": "Miércoles",
          "is_open": true,
          "open_time": "20:00",
          "close_time": "00:00"
        }
      ],
      "salon": [...]
    }
  }
}
```

#### GET /api/schedules/status
Obtener estado actual (abierto/cerrado) y próxima apertura

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": {
    "current_time": "2024-01-15T19:30:00.000Z",
    "delivery": {
      "is_open": false,
      "status": "closed_today",
      "next_opening": {
        "day": "Miércoles",
        "time": "20:00",
        "hours_until": 24.5
      }
    },
    "salon": {
      "is_open": false,
      "status": "opening_soon",
      "next_opening": {
        "day": "Hoy",
        "time": "20:00",
        "hours_until": 0.5
      }
    }
  }
}
```

#### PUT /api/schedules (Admin)
Actualizar horarios

**Headers requeridos:**
```
Authorization: Bearer {admin_jwt_token}
```

**Cuerpo de la petición:**
```json
{
  "schedules": [
    {
      "day_of_week": 3,
      "day_name": "Miércoles",
      "service_type": "delivery",
      "is_open": true,
      "open_time": "20:00",
      "close_time": "00:00"
    }
  ]
}
```

### 🚚 Zonas de Entrega (/api/zones)

#### GET /api/zones
Obtener zonas de entrega activas

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": {
    "zones": [
      {
        "id": 1,
        "name": "Zona Centro",
        "delivery_fee": 1500,
        "min_order": 8000,
        "free_delivery": false,
        "coordinates": [[...]]
      }
    ]
  }
}
```

#### POST /api/zones/validate
Validar dirección y obtener zona correspondiente

**Cuerpo de la petición:**
```json
{
  "address": "Av. Providencia 123, Santiago",
  "lat": -33.4489,
  "lng": -70.6693
}
```

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": {
    "valid": true,
    "zone": {
      "id": 1,
      "name": "Zona Centro",
      "delivery_fee": 1500,
      "min_order": 8000
    },
    "address": {
      "formatted": "Av. Providencia 123, Providencia, Santiago",
      "lat": -33.4489,
      "lng": -70.6693
    }
  }
}
```

### 🛒 Pedidos (/api/orders)

#### POST /api/orders
Crear nuevo pedido

**Headers requeridos:**
```
Authorization: Bearer {jwt_token} (opcional para invitados)
```

**Cuerpo de la petición:**
```json
{
  "items": [
    {
      "product_id": 1,
      "quantity": 2,
      "customizations": {
        "ingredients": {
          "2": {"quantity": 2},  // Doble carne
          "3": {"quantity": 0}   // Sin queso
        },
        "extras": [101, 102]     // IDs de extras seleccionados
      }
    }
  ],
  "delivery_type": "delivery",
  "customer_info": {
    "name": "Juan Pérez",
    "phone": "+56912345678",
    "email": "juan@email.com"
  },
  "delivery_address": {
    "address": "Av. Providencia 123",
    "zone_id": 1,
    "lat": -33.4489,
    "lng": -70.6693
  },
  "notes": "Notas adicionales del cliente"
}
```

**Respuesta exitosa (201):**
```json
{
  "success": true,
  "message": "Pedido creado exitosamente",
  "data": {
    "order": {
      "id": 123,
      "order_number": "ORD-20240115-001",
      "total_amount": 13980,
      "status": "pending",
      "delivery_type": "delivery",
      "delivery_fee": 1500,
      "estimated_time": 25,
      "created_at": "2024-01-15T20:00:00.000Z",
      "items": [...]
    }
  }
}
```

## 🔧 Servicios y Utilidades

### scheduleService.js
```javascript
class ScheduleService {
  // Obtener estado actual de horarios
  static async getCurrentStatus() {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    // Lógica para determinar si está abierto/cerrado
    // y calcular próxima apertura
  }
  
  // Generar mensaje dinámico basado en estado
  static generateStatusMessage(status) {
    const messages = {
      open: { text: 'Disponible ahora', color: 'text-success-500' },
      closed_today: { text: 'Cerrado hoy', color: 'text-red-500' },
      opening_soon: { text: 'Abrimos en X horas', color: 'text-amber-500' }
    };
    
    return messages[status.type] || messages.open;
  }
}
```

### validationService.js
```javascript
// Validaciones personalizadas
const productValidation = [
  body('name').trim().isLength({ min: 1, max: 100 }),
  body('price').isFloat({ min: 0 }),
  body('category').isIn(['Clásicas', 'Premium', 'Vegetarianas', 'Acompañamientos'])
];

const orderValidation = [
  body('items').isArray({ min: 1 }),
  body('delivery_type').isIn(['delivery', 'pickup']),
  body('customer_info.name').trim().isLength({ min: 1 }),
  body('customer_info.phone').isMobilePhone()
];
```

## 🗃️ Modelos de Datos (Frontend)

### Product Model
```javascript
// stores/products.js
export const useProductStore = defineStore('products', {
  state: () => ({
    products: [],
    featuredProducts: [],
    categories: ['Clásicas', 'Premium', 'Vegetarianas', 'Acompañamientos', 'Bebidas'],
    loading: false,
    error: null
  }),
  
  actions: {
    async fetchProducts(filters = {}) {
      this.loading = true;
      try {
        const response = await api.get('/products', { params: filters });
        this.products = response.data.products;
      } catch (error) {
        this.error = error.message;
      } finally {
        this.loading = false;
      }
    },
    
    async fetchFeaturedProducts() {
      const response = await api.get('/products?featured=true');
      this.featuredProducts = response.data.products;
    }
  }
});
```

### Cart Model
```javascript
// stores/cart.js
export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [],
    total: 0,
    deliveryFee: 0,
    selectedZone: null
  }),
  
  getters: {
    itemCount: (state) => state.items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: (state) => state.items.reduce((sum, item) => sum + item.subtotal, 0),
    finalTotal: (state) => state.subtotal + state.deliveryFee
  },
  
  actions: {
    addItem(product, quantity = 1, customizations = {}) {
      const price = this.calculateItemPrice(product, customizations);
      const item = {
        id: Date.now(), // ID temporal
        product,
        quantity,
        customizations,
        unitPrice: price,
        subtotal: price * quantity
      };
      
      this.items.push(item);
      this.updateTotal();
    },
    
    calculateItemPrice(product, customizations) {
      let price = product.price;
      
      // Sumar precios de ingredientes extras
      if (customizations.ingredients) {
        Object.entries(customizations.ingredients).forEach(([id, config]) => {
          const ingredient = product.ingredients.find(i => i.id == id);
          if (ingredient && config.quantity > 1) {
            price += (config.quantity - 1) * ingredient.price_per_extra;
          }
        });
      }
      
      // Sumar extras
      if (customizations.extras) {
        customizations.extras.forEach(extraId => {
          const extra = product.extras.find(e => e.id == extraId);
          if (extra) price += extra.price;
        });
      }
      
      return price;
    }
  },
  
  persist: true // Persistir en localStorage
});
```

## 🚀 Optimizaciones y Performance

### Base de Datos
- **Índices estratégicos** en campos de consulta frecuente
- **Consultas optimizadas** con JOINs eficientes
- **Paginación** en endpoints con muchos resultados
- **Caché** de consultas frecuentes (horarios, productos destacados)

### Frontend
- **Lazy loading** de componentes pesados
- **Virtualización** de listas largas
- **Debounce** en búsquedas
- **Optimistic updates** para mejor UX
- **Service Workers** para caché de assets

### Backend
- **Rate limiting** para prevenir abuso
- **Compresión GZIP** de respuestas
- **Validación temprana** de requests
- **Error handling** centralizado
- **Logging estructurado** para debugging

## 🔐 Seguridad Implementada

### Autenticación
- **JWT tokens** con expiración
- **Password hashing** con bcrypt (salt rounds: 12)
- **Rate limiting** en login endpoints
- **Account lockout** tras intentos fallidos

### Autorización
- **Role-based access control** (RBAC)
- **Route guards** en frontend
- **Middleware de autorización** en backend
- **Sanitización** de inputs

### Headers de Seguridad
```javascript
// Helmet configuration
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    }
  }
}));
```

### Validación de Datos
- **Express Validator** para validación de schemas
- **Sanitización** automática de inputs
- **Type checking** estricto
- **SQL injection prevention** con prepared statements

## 📊 Monitoring y Logs

### Estructura de Logs
```javascript
// utils/logger.js
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});
```

### Métricas Importantes
- **Response time** promedio por endpoint
- **Error rate** por tipo de error
- **User activity** (registros, pedidos, logins)
- **Database performance** (query time, conexiones)
- **Memory usage** y **CPU utilization**