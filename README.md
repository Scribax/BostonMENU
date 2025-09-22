# 🍔 Boston American Burger - OrderFlow System

Sistema completo de pedidos online para restaurante con gestión de horarios dinámicos, zonas de delivery, productos personalizables y panel de administración.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Node.js](https://img.shields.io/badge/node.js-20.19.0+-green.svg)
![Vue.js](https://img.shields.io/badge/vue.js-3.5.18-4FC08D.svg)
![Express.js](https://img.shields.io/badge/express.js-5.1.0-000000.svg)

## 📋 Índice

- [Características Principales](#-características-principales)
- [Arquitectura del Sistema](#-arquitectura-del-sistema)
- [Tecnologías Utilizadas](#-tecnologías-utilizadas)
- [Instalación](#-instalación)
- [Configuración](#-configuración)
- [Uso](#-uso)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [API Endpoints](#-api-endpoints)
- [Base de Datos](#-base-de-datos)
- [Funcionalidades Implementadas](#-funcionalidades-implementadas)
- [Mejoras Futuras](#-mejoras-futuras)
- [Contribución](#-contribución)
- [Licencia](#-licencia)

## 🌟 Características Principales

### 🏪 Sistema de Gestión de Horarios
- **Horarios dinámicos**: Configuración independiente para delivery y salón
- **Estado en tiempo real**: Indicadores automáticos de disponibilidad
- **Próximas aperturas**: Calculador de tiempo hasta próxima apertura
- **Panel de administración**: Gestión visual de horarios con acciones rápidas
- **Tabla de horarios**: Visualización completa en la página principal
- **Botón de scroll suave**: Navegación rápida a la sección de horarios

### 🍔 Gestión de Productos
- **Productos personalizables**: Sistema completo de customización de hamburguesas
- **Ingredientes dinámicos**: Agregar/quitar ingredientes con precios específicos
- **Extras disponibles**: Catálogo de ingredientes adicionales
- **Imágenes de productos**: Soporte para upload de imágenes
- **Categorización**: Organización por categorías (Clásicas, Premium, Vegetarianas, etc.)

### 🚚 Sistema de Delivery
- **Zonas de entrega**: Definición geográfica de áreas de delivery
- **Cálculo de costos**: Precios diferenciados por zona
- **Validación de direcciones**: Verificación automática de cobertura
- **Entrega gratuita**: Sistema configurable de delivery gratis

### 🛒 Carrito de Compras
- **Estado persistente**: Mantiene el carrito entre sesiones
- **Personalización completa**: Modificación de productos agregados
- **Cálculo automático**: Precios actualizados en tiempo real
- **Notificaciones**: Feedback visual para acciones del usuario

### 👨‍💼 Panel de Administración
- **Dashboard completo**: Estadísticas y métricas del negocio
- **Gestión de productos**: CRUD completo de productos y categorías
- **Configuración de horarios**: Interface visual para horarios
- **Gestión de zonas**: Configuración de áreas de delivery
- **Gestión de pedidos**: Seguimiento del estado de órdenes

### 🔐 Sistema de Autenticación
- **Registro de usuarios**: Sistema completo de cuentas
- **Login seguro**: Autenticación con JWT
- **Roles de usuario**: Diferenciación entre clientes y administradores
- **Protección de rutas**: Middleware de autorización

## 🏗️ Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Vue.js)                       │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │   Client    │ │    Admin    │ │    Auth     │          │
│  │   Views     │ │    Panel    │ │   System    │          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │    Pinia    │ │   Router    │ │ Composables │          │
│  │   Stores    │ │   Guards    │ │  & Services │          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
└─────────────────────────────────────────────────────────────┘
                            │
                    HTTP/REST API
                            │
┌─────────────────────────────────────────────────────────────┐
│                    BACKEND (Express.js)                    │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │    Auth     │ │    Rate     │ │   Security  │          │
│  │ Middleware  │ │  Limiting   │ │   Headers   │          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │    Routes   │ │Controllers  │ │   Services  │          │
│  │   System    │ │   & Logic   │ │  & Utils    │          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │   Models    │ │  Database   │ │    File     │          │
│  │    Layer    │ │   Access    │ │   Storage   │          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
└─────────────────────────────────────────────────────────────┘
                            │
                        SQLite3
                            │
┌─────────────────────────────────────────────────────────────┐
│                      BASE DE DATOS                         │
├─────────────────────────────────────────────────────────────┤
│  Users | Products | Orders | Schedules | Zones | Settings  │
└─────────────────────────────────────────────────────────────┘
```

## 🛠️ Tecnologías Utilizadas

### Frontend
- **Vue.js 3.5.18** - Framework principal
- **Vue Router 4.5.1** - Enrutamiento SPA
- **Pinia 3.0.3** - Gestión de estado
- **Tailwind CSS 3.4.17** - Framework de estilos
- **Axios 1.12.2** - Cliente HTTP
- **Vite 7.0.6** - Build tool y dev server
- **VueUse 13.9.0** - Utilities composition
- **Headless UI** - Componentes accesibles
- **Heroicons** - Iconografía
- **Google Maps API** - Mapas y geocodificación

### Backend
- **Node.js 20.19.0+** - Runtime
- **Express.js 5.1.0** - Framework web
- **SQLite3 5.1.7** - Base de datos
- **JWT 9.0.2** - Autenticación
- **bcryptjs 3.0.2** - Hashing de contraseñas
- **Express Validator** - Validación de datos
- **Multer** - Upload de archivos
- **Helmet** - Seguridad HTTP
- **Morgan** - Logging HTTP
- **Nodemailer** - Envío de emails
- **Rate Limiting** - Control de tasa de peticiones

### Herramientas de Desarrollo
- **Nodemon** - Hot reload backend
- **Concurrently** - Ejecución paralela
- **PostCSS** - Procesamiento CSS
- **Autoprefixer** - Prefijos CSS automáticos
- **Vue DevTools** - Debugging

## 🚀 Instalación

### Prerequisitos
- Node.js 20.19.0 o superior
- npm o yarn
- Git

### 1. Clonar el repositorio
```bash
git clone https://github.com/tuusuario/orderflow-system.git
cd orderflow-system
```

### 2. Instalar dependencias del frontend
```bash
npm install
```

### 3. Instalar dependencias del backend
```bash
cd backend
npm install
```

### 4. Configurar variables de entorno
```bash
# En la carpeta backend, crear archivo .env
cp .env.example .env

# Editar .env con tus configuraciones
```

### 5. Inicializar la base de datos
```bash
# Desde la carpeta backend
npm run db:init
npm run db:seed  # Opcional: datos de prueba
```

### 6. Ejecutar el proyecto
```bash
# Desde la raíz del proyecto
npm run dev

# O ejecutar por separado:
# Terminal 1 (Frontend):
npm run dev

# Terminal 2 (Backend):
cd backend
npm run dev
```

## ⚙️ Configuración

### Variables de Entorno (Backend)

```env
# Configuración del servidor
PORT=3001
NODE_ENV=development

# Base de datos
DB_PATH=./src/database/orderflow.db

# JWT
JWT_SECRET=tu_jwt_secret_muy_seguro_aqui
JWT_EXPIRES_IN=7d

# Email (Nodemailer)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu_email@gmail.com
EMAIL_PASS=tu_app_password

# Google Maps (opcional)
GOOGLE_MAPS_API_KEY=tu_google_maps_api_key

# Configuración de archivos
MAX_FILE_SIZE=5242880  # 5MB
ALLOWED_FILE_TYPES=image/jpeg,image/jpg,image/png,image/webp

# Rate limiting
RATE_LIMIT_WINDOW_MS=900000  # 15 minutos
RATE_LIMIT_MAX=100  # 100 requests por ventana
```

### Configuración del Frontend

El frontend se configura principalmente a través de:

1. **Vite Config** (`vite.config.js`)
2. **Tailwind Config** (`tailwind.config.js`)
3. **PostCSS Config** (`postcss.config.js`)

## 🎯 Uso

### Para Clientes

1. **Navegar productos**: Explorar el menú de hamburguesas
2. **Personalizar pedidos**: Modificar ingredientes y agregar extras
3. **Verificar horarios**: Ver disponibilidad de delivery y salón
4. **Agregar al carrito**: Productos personalizados
5. **Realizar pedido**: Checkout con datos de entrega
6. **Seguimiento**: Estado del pedido en tiempo real

### Para Administradores

1. **Dashboard**: Métricas y estadísticas del negocio
2. **Productos**: Gestionar menú, ingredientes y precios
3. **Horarios**: Configurar disponibilidad de servicios
4. **Zonas de entrega**: Definir áreas de cobertura
5. **Pedidos**: Gestionar órdenes y estados
6. **Clientes**: Administrar base de usuarios

## 📁 Estructura del Proyecto

```
orderflow-system/
├── 📁 backend/                    # Servidor Express.js
│   ├── 📁 src/
│   │   ├── 📁 config/            # Configuraciones
│   │   ├── 📁 controllers/       # Controladores de rutas
│   │   ├── 📁 database/          # Configuración BD y migraciones
│   │   ├── 📁 middleware/        # Middleware personalizado
│   │   ├── 📁 models/            # Modelos de datos
│   │   ├── 📁 routes/            # Definición de rutas API
│   │   ├── 📁 services/          # Lógica de negocio
│   │   ├── 📁 utils/             # Utilidades generales
│   │   └── 📄 server.js          # Punto de entrada
│   ├── 📁 uploads/               # Archivos subidos
│   ├── 📄 package.json
│   └── 📄 .env.example
├── 📁 src/                        # Frontend Vue.js
│   ├── 📁 components/            # Componentes reutilizables
│   │   ├── 📁 admin/            # Componentes del panel admin
│   │   ├── 📁 client/           # Componentes del cliente
│   │   └── 📁 ui/               # Componentes de interfaz
│   ├── 📁 composables/          # Composables de Vue
│   ├── 📁 layouts/              # Layouts de página
│   ├── 📁 router/               # Configuración de rutas
│   ├── 📁 services/             # Servicios API
│   ├── 📁 stores/               # Stores de Pinia
│   ├── 📁 styles/               # Estilos globales
│   ├── 📁 utils/                # Utilidades del frontend
│   └── 📁 views/                # Páginas/Vistas
│       ├── 📁 admin/            # Vistas administrativas
│       ├── 📁 auth/             # Vistas de autenticación
│       └── 📁 client/           # Vistas del cliente
├── 📁 public/                    # Archivos estáticos
│   ├── 📁 images/               # Imágenes del proyecto
│   └── 📄 favicon.ico
├── 📁 docs/                      # Documentación
├── 📄 README.md                  # Este archivo
├── 📄 package.json
├── 📄 vite.config.js
├── 📄 tailwind.config.js
└── 📄 postcss.config.js
```

## 🔗 API Endpoints

### Autenticación
```http
POST   /api/auth/register      # Registro de usuario
POST   /api/auth/login         # Iniciar sesión
POST   /api/auth/logout        # Cerrar sesión
GET    /api/auth/profile       # Perfil del usuario
PUT    /api/auth/profile       # Actualizar perfil
```

### Productos
```http
GET    /api/products           # Listar productos
GET    /api/products/:id       # Obtener producto específico
POST   /api/products           # Crear producto (admin)
PUT    /api/products/:id       # Actualizar producto (admin)
DELETE /api/products/:id       # Eliminar producto (admin)
GET    /api/products/featured  # Productos destacados
```

### Horarios
```http
GET    /api/schedules          # Obtener todos los horarios
GET    /api/schedules/status   # Estado actual (abierto/cerrado)
PUT    /api/schedules          # Actualizar horarios (admin)
GET    /api/schedules/week     # Horarios de la semana
```

### Zonas de Entrega
```http
GET    /api/zones              # Listar zonas de entrega
POST   /api/zones              # Crear zona (admin)
PUT    /api/zones/:id          # Actualizar zona (admin)
DELETE /api/zones/:id          # Eliminar zona (admin)
POST   /api/zones/validate     # Validar dirección
```

### Pedidos
```http
GET    /api/orders             # Listar pedidos
POST   /api/orders             # Crear pedido
GET    /api/orders/:id         # Obtener pedido específico
PUT    /api/orders/:id/status  # Actualizar estado (admin)
GET    /api/orders/user/:id    # Pedidos de un usuario
```

### Carrito
```http
GET    /api/cart               # Obtener carrito
POST   /api/cart/items         # Agregar item al carrito
PUT    /api/cart/items/:id     # Actualizar item del carrito
DELETE /api/cart/items/:id     # Eliminar item del carrito
DELETE /api/cart               # Vaciar carrito
```

## 🗄️ Base de Datos

### Esquema Principal

```sql
-- Usuarios
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    full_name TEXT,
    phone TEXT,
    address TEXT,
    role TEXT DEFAULT 'customer',
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Productos
CREATE TABLE products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    category TEXT NOT NULL,
    image_url TEXT,
    is_available BOOLEAN DEFAULT 1,
    is_featured BOOLEAN DEFAULT 0,
    customizable BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Ingredientes
CREATE TABLE ingredients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price DECIMAL(10,2) DEFAULT 0,
    required BOOLEAN DEFAULT 0,
    removable BOOLEAN DEFAULT 1,
    max_quantity INTEGER DEFAULT 1,
    price_per_extra DECIMAL(10,2) DEFAULT 0,
    emoji TEXT,
    FOREIGN KEY (product_id) REFERENCES products (id)
);

-- Horarios de Operación
CREATE TABLE operating_hours (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    day_of_week INTEGER NOT NULL,
    day_name TEXT NOT NULL,
    service_type TEXT NOT NULL,
    is_open BOOLEAN DEFAULT 0,
    open_time TIME,
    close_time TIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Zonas de Entrega
CREATE TABLE delivery_zones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    coordinates TEXT NOT NULL,
    delivery_fee DECIMAL(10,2) NOT NULL,
    min_order DECIMAL(10,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT 1,
    free_delivery BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Pedidos
CREATE TABLE orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    order_number TEXT UNIQUE NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status TEXT DEFAULT 'pending',
    delivery_type TEXT NOT NULL,
    delivery_address TEXT,
    delivery_fee DECIMAL(10,2) DEFAULT 0,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id)
);

-- Items de Pedidos
CREATE TABLE order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    product_id INTEGER,
    quantity INTEGER DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    customizations TEXT,
    subtotal DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders (id),
    FOREIGN KEY (product_id) REFERENCES products (id)
);
```

### Índices para Optimización

```sql
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_available ON products(is_available);
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_operating_hours_service ON operating_hours(service_type, day_of_week);
```

## ✨ Funcionalidades Implementadas

### ✅ Sistema de Horarios Dinámicos
- [x] Configuración de horarios por día y servicio
- [x] Estado en tiempo real (abierto/cerrado)
- [x] Cálculo de próxima apertura
- [x] Panel de administración para horarios
- [x] Tabla visual en página principal
- [x] Botón de scroll suave a horarios
- [x] Mensajes dinámicos contextuales

### ✅ Gestión de Productos
- [x] CRUD completo de productos
- [x] Sistema de personalización de hamburguesas
- [x] Gestión de ingredientes y extras
- [x] Upload de imágenes de productos
- [x] Categorización y organización
- [x] Productos destacados

### ✅ Sistema de Delivery
- [x] Definición de zonas geográficas
- [x] Cálculo de costos por zona
- [x] Validación de direcciones
- [x] Sistema de delivery gratuito
- [x] Integración con Google Maps

### ✅ Carrito de Compras
- [x] Estado persistente con Pinia
- [x] Personalización completa
- [x] Cálculos automáticos
- [x] Notificaciones de usuario

### ✅ Panel de Administración
- [x] Dashboard con métricas
- [x] Gestión completa de productos
- [x] Configuración de horarios
- [x] Gestión de zonas de entrega
- [x] Seguimiento de pedidos

### ✅ Autenticación y Seguridad
- [x] Sistema de registro y login
- [x] JWT para autenticación
- [x] Middleware de autorización
- [x] Rate limiting
- [x] Validación de datos
- [x] Seguridad HTTP con Helmet

### ✅ Experiencia de Usuario
- [x] Diseño responsive
- [x] Interfaz intuitiva con Tailwind
- [x] Feedback visual con toasts
- [x] Loading states
- [x] Error handling

## 🔮 Mejoras Futuras

### 🚧 En Desarrollo
- [ ] Sistema de notificaciones en tiempo real (WebSocket)
- [ ] Integración con pasarelas de pago
- [ ] App móvil con React Native/Flutter
- [ ] Sistema de reseñas y calificaciones
- [ ] Programa de fidelización de clientes

### 📋 Próximas Funcionalidades
- [ ] **Pagos Online**
  - [ ] Integración con MercadoPago
  - [ ] Soporte para múltiples métodos de pago
  - [ ] Facturación automática

- [ ] **Notificaciones**
  - [ ] Push notifications
  - [ ] SMS para estados de pedido
  - [ ] Email confirmaciones

- [ ] **Analytics y Reportes**
  - [ ] Dashboard de métricas avanzadas
  - [ ] Reportes de ventas
  - [ ] Análisis de productos más vendidos

- [ ] **Mejoras de UX**
  - [ ] Modo oscuro
  - [ ] Múltiples idiomas (i18n)
  - [ ] Accesibilidad mejorada

- [ ] **Integraciones**
  - [ ] WhatsApp Business API
  - [ ] Integración con POS
  - [ ] Conexión con sistemas de inventario

- [ ] **Optimizaciones**
  - [ ] PWA (Progressive Web App)
  - [ ] Service Workers para offline
  - [ ] Optimización de imágenes automática

## 🤝 Contribución

¡Las contribuciones son bienvenidas! Por favor, sigue estos pasos:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Agrega nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

### Guías de Contribución
- Sigue las convenciones de código existentes
- Agrega tests para nuevas funcionalidades
- Actualiza la documentación si es necesario
- Usa conventional commits

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo [LICENSE](LICENSE) para más detalles.

## 👥 Equipo

- **Desarrollador Principal**: [Tu Nombre]
- **Diseño UX/UI**: [Nombre del Diseñador]
- **QA Testing**: [Nombre del Tester]

## 📞 Soporte

¿Necesitas ayuda? Contáctanos:

- **Email**: soporte@bostonamericanburger.com
- **GitHub Issues**: [Crear Issue](https://github.com/tuusuario/orderflow-system/issues)
- **Documentación**: [Wiki del Proyecto](https://github.com/tuusuario/orderflow-system/wiki)

---

<div align="center">

**🍔 Hecho con ❤️ para Boston American Burger**

*"Sabor Americano Auténtico - Ahora también digital"*

</div>
```
