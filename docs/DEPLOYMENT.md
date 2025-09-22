# 🚀 Guía de Deployment - OrderFlow System

## 📋 Índice

- [Prerequisitos de Producción](#prerequisitos-de-producción)
- [Configuración de Entorno](#configuración-de-entorno)
- [Deployment en VPS](#deployment-en-vps)
- [Deployment con Docker](#deployment-con-docker)
- [Deployment en Vercel/Netlify](#deployment-en-vercelnetlify)
- [Configuración de Base de Datos](#configuración-de-base-de-datos)
- [SSL y Dominio](#ssl-y-dominio)
- [Monitoreo y Logs](#monitoreo-y-logs)
- [Backups y Recuperación](#backups-y-recuperación)
- [Optimizaciones de Producción](#optimizaciones-de-producción)

## 🛠️ Prerequisitos de Producción

### Requisitos del Servidor
- **CPU**: 2+ cores
- **RAM**: 4GB+ (recomendado 8GB)
- **Almacenamiento**: 20GB+ SSD
- **Ancho de banda**: 1TB+/mes
- **Sistema Operativo**: Ubuntu 22.04 LTS (recomendado)

### Software Requerido
- **Node.js** 20.19.0+
- **npm** 8.0+
- **PM2** (para gestión de procesos)
- **Nginx** (proxy reverso)
- **Certbot** (certificados SSL)
- **Git** (despliegue)

### Proveedores Recomendados
- **VPS**: DigitalOcean, Linode, Vultr
- **CDN**: Cloudflare (gratuito)
- **Monitoring**: UptimeRobot, New Relic
- **Backup**: AWS S3, Google Cloud Storage

## ⚙️ Configuración de Entorno

### Variables de Entorno de Producción

```env
# backend/.env.production
NODE_ENV=production
PORT=3001

# Base de datos
DB_PATH=/var/www/orderflow/data/orderflow.db

# JWT - Usa claves seguras en producción
JWT_SECRET=super_secure_random_string_change_this_in_production
JWT_EXPIRES_IN=24h

# CORS
CORS_ORIGIN=https://tudominio.com,https://www.tudominio.com

# Rate Limiting (más restrictivo)
RATE_LIMIT_WINDOW_MS=900000  # 15 minutos
RATE_LIMIT_MAX=50           # 50 requests por ventana

# File uploads
MAX_FILE_SIZE=5242880       # 5MB
UPLOAD_PATH=/var/www/orderflow/uploads
ALLOWED_FILE_TYPES=image/jpeg,image/jpg,image/png,image/webp

# Email (producción)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu_email_produccion@gmail.com
EMAIL_PASS=tu_app_password_seguro

# Logging
LOG_LEVEL=info
LOG_PATH=/var/www/orderflow/logs

# Security
HELMET_CSP_DEFAULT_SRC=self
HELMET_CSP_SCRIPT_SRC=self
HELMET_CSP_STYLE_SRC=self,unsafe-inline

# Google Maps
GOOGLE_MAPS_API_KEY=tu_api_key_de_produccion
```

### Frontend Environment

```env
# .env.production
VITE_API_BASE_URL=https://api.tudominio.com/api
VITE_GOOGLE_MAPS_API_KEY=tu_api_key_frontend
VITE_APP_TITLE=Boston American Burger
VITE_APP_VERSION=1.0.0
```

## 🌐 Deployment en VPS

### 1. Configuración Inicial del Servidor

```bash
# Conectar al servidor
ssh root@tu_servidor_ip

# Actualizar sistema
apt update && apt upgrade -y

# Instalar dependencias básicas
apt install -y curl wget git unzip software-properties-common

# Instalar Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
apt install -y nodejs

# Verificar instalación
node --version
npm --version

# Instalar PM2 globalmente
npm install -g pm2

# Instalar Nginx
apt install -y nginx

# Habilitar y iniciar servicios
systemctl enable nginx
systemctl start nginx
```

### 2. Configurar Usuario de Aplicación

```bash
# Crear usuario para la aplicación
useradd -m -s /bin/bash orderflow
usermod -aG sudo orderflow

# Cambiar a usuario orderflow
su - orderflow

# Generar clave SSH
ssh-keygen -t rsa -b 4096 -C "orderflow@servidor"

# Mostrar clave pública (agregar a GitHub/GitLab)
cat ~/.ssh/id_rsa.pub
```

### 3. Clonar y Configurar Aplicación

```bash
# Crear directorio de aplicación
sudo mkdir -p /var/www/orderflow
sudo chown orderflow:orderflow /var/www/orderflow

# Cambiar al directorio
cd /var/www/orderflow

# Clonar repositorio
git clone git@github.com:tuusuario/orderflow-system.git .

# Instalar dependencias del frontend
npm install

# Instalar dependencias del backend
cd backend
npm install --only=production

# Volver al directorio raíz
cd /var/www/orderflow
```

### 4. Configurar Variables de Entorno

```bash
# Copiar archivo de ejemplo
cp backend/.env.example backend/.env

# Editar variables de producción
nano backend/.env

# Crear directorios necesarios
sudo mkdir -p /var/www/orderflow/data
sudo mkdir -p /var/www/orderflow/uploads
sudo mkdir -p /var/www/orderflow/logs

# Configurar permisos
sudo chown -R orderflow:orderflow /var/www/orderflow
chmod 755 /var/www/orderflow/uploads
chmod 755 /var/www/orderflow/logs
```

### 5. Inicializar Base de Datos

```bash
cd /var/www/orderflow/backend

# Inicializar base de datos
npm run db:init

# Cargar datos iniciales (opcional)
npm run db:seed

# Verificar que la BD se creó correctamente
ls -la /var/www/orderflow/data/
```

### 6. Build del Frontend

```bash
cd /var/www/orderflow

# Build para producción
npm run build

# Verificar que se generó dist/
ls -la dist/
```

### 7. Configurar PM2

```bash
# Crear archivo de configuración PM2
cat > /var/www/orderflow/ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'orderflow-backend',
      script: './backend/src/server.js',
      cwd: '/var/www/orderflow',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3001
      },
      error_file: '/var/www/orderflow/logs/pm2-error.log',
      out_file: '/var/www/orderflow/logs/pm2-out.log',
      log_file: '/var/www/orderflow/logs/pm2-combined.log',
      time: true,
      max_memory_restart: '1G',
      node_args: '--max-old-space-size=1024'
    }
  ]
}
EOF

# Iniciar aplicación con PM2
pm2 start ecosystem.config.js

# Configurar PM2 para auto-inicio
pm2 startup
pm2 save

# Verificar estado
pm2 status
pm2 logs orderflow-backend
```

### 8. Configurar Nginx

```bash
# Crear configuración de sitio
sudo cat > /etc/nginx/sites-available/orderflow << 'EOF'
# Configuración para OrderFlow System
upstream backend {
    server 127.0.0.1:3001;
    keepalive 32;
}

server {
    listen 80;
    server_name tudominio.com www.tudominio.com;
    
    # Logs
    access_log /var/log/nginx/orderflow_access.log;
    error_log /var/log/nginx/orderflow_error.log;
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    
    # Frontend (archivos estáticos)
    location / {
        root /var/www/orderflow/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
        
        # Cache para assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2?)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
    
    # API Backend
    location /api/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }
    
    # Uploads (imágenes de productos)
    location /uploads/ {
        alias /var/www/orderflow/backend/uploads/;
        expires 30d;
        add_header Cache-Control "public";
    }
    
    # Security - ocultar archivos sensibles
    location ~ /\. {
        deny all;
    }
    
    location ~ \.(env|log|sql)$ {
        deny all;
    }
}
EOF

# Habilitar sitio
sudo ln -s /etc/nginx/sites-available/orderflow /etc/nginx/sites-enabled/

# Remover configuración default
sudo rm /etc/nginx/sites-enabled/default

# Verificar configuración
sudo nginx -t

# Reiniciar Nginx
sudo systemctl reload nginx
```

## 🐳 Deployment con Docker

### Dockerfile Backend

```dockerfile
# backend/Dockerfile
FROM node:20-alpine

WORKDIR /app

# Copiar package files
COPY package*.json ./

# Instalar dependencias
RUN npm ci --only=production && npm cache clean --force

# Copiar código fuente
COPY . .

# Crear usuario no-root
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001

# Crear directorios y configurar permisos
RUN mkdir -p /app/data /app/uploads /app/logs
RUN chown -R nodejs:nodejs /app

USER nodejs

EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3001/api/health || exit 1

CMD ["node", "src/server.js"]
```

### Dockerfile Frontend

```dockerfile
# Dockerfile
FROM node:20-alpine as build

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine

# Copiar build files
COPY --from=build /app/dist /usr/share/nginx/html

# Configuración Nginx personalizada
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### Docker Compose

```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  backend:
    build: 
      context: ./backend
      dockerfile: Dockerfile
    container_name: orderflow-backend
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
    volumes:
      - ./data:/app/data
      - ./uploads:/app/uploads
      - ./logs:/app/logs
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3001/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  frontend:
    build: 
      context: .
      dockerfile: Dockerfile
    container_name: orderflow-frontend
    ports:
      - "80:80"
    depends_on:
      - backend
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    container_name: orderflow-proxy
    ports:
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - frontend
      - backend
    restart: unless-stopped

volumes:
  data:
  uploads:
  logs:
```

### Comandos Docker

```bash
# Build y ejecutar en producción
docker-compose -f docker-compose.prod.yml up -d --build

# Ver logs
docker-compose -f docker-compose.prod.yml logs -f

# Actualizar aplicación
git pull
docker-compose -f docker-compose.prod.yml up -d --build --no-deps backend
docker-compose -f docker-compose.prod.yml up -d --build --no-deps frontend

# Backup de base de datos
docker exec orderflow-backend sqlite3 /app/data/orderflow.db ".backup /app/data/backup-$(date +%Y%m%d_%H%M%S).db"
```

## 🌩️ Deployment en Vercel/Netlify

### Vercel (Frontend + Serverless Functions)

```json
// vercel.json
{
  "version": 2,
  "builds": [
    {
      "src": "dist/**",
      "use": "@vercel/static"
    },
    {
      "src": "backend/src/server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "backend/src/server.js"
    },
    {
      "src": "/(.*)",
      "dest": "dist/$1"
    }
  ],
  "env": {
    "NODE_ENV": "production"
  }
}
```

### Netlify (Solo Frontend)

```toml
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/api/*"
  to = "https://tu-backend.herokuapp.com/api/:splat"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[build.environment]
  VITE_API_BASE_URL = "https://tu-backend.herokuapp.com/api"
```

## 🗄️ Configuración de Base de Datos

### SQLite en Producción

```bash
# Configurar backup automático
cat > /var/www/orderflow/scripts/backup-db.sh << 'EOF'
#!/bin/bash

BACKUP_DIR="/var/www/orderflow/backups"
DB_PATH="/var/www/orderflow/data/orderflow.db"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Crear directorio de backups
mkdir -p $BACKUP_DIR

# Crear backup
sqlite3 $DB_PATH ".backup $BACKUP_DIR/orderflow_backup_$TIMESTAMP.db"

# Comprimir backup
gzip "$BACKUP_DIR/orderflow_backup_$TIMESTAMP.db"

# Limpiar backups antiguos (mantener últimos 30 días)
find $BACKUP_DIR -name "*.gz" -mtime +30 -delete

echo "Backup completado: orderflow_backup_$TIMESTAMP.db.gz"
EOF

chmod +x /var/www/orderflow/scripts/backup-db.sh

# Configurar cron para backup diario
crontab -e
# Agregar línea:
# 0 2 * * * /var/www/orderflow/scripts/backup-db.sh
```

### Migración a PostgreSQL (Recomendado para Alto Tráfico)

```javascript
// backend/src/config/database-pg.js
const { Pool } = require('pg')

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'orderflow',
  user: process.env.DB_USER || 'orderflow',
  password: process.env.DB_PASSWORD,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
})

module.exports = pool
```

## 🔒 SSL y Dominio

### Configurar SSL con Let's Encrypt

```bash
# Instalar Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtener certificado SSL
sudo certbot --nginx -d tudominio.com -d www.tudominio.com

# Verificar auto-renovación
sudo certbot renew --dry-run

# Configurar renovación automática
sudo crontab -e
# Agregar: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Configuración Nginx con SSL

```nginx
server {
    listen 80;
    server_name tudominio.com www.tudominio.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name tudominio.com www.tudominio.com;
    
    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/tudominio.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/tudominio.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers off;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256;
    
    # Security headers
    add_header Strict-Transport-Security "max-age=63072000" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    
    # ... resto de la configuración
}
```

## 📊 Monitoreo y Logs

### Configuración de Logs Centralizados

```javascript
// backend/src/utils/logger.js
const winston = require('winston')
const path = require('path')

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { 
    service: 'orderflow-backend',
    environment: process.env.NODE_ENV 
  },
  transports: [
    new winston.transports.File({ 
      filename: path.join(process.env.LOG_PATH || './logs', 'error.log'), 
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    new winston.transports.File({ 
      filename: path.join(process.env.LOG_PATH || './logs', 'combined.log'),
      maxsize: 5242880,
      maxFiles: 5
    })
  ]
})

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }))
}

module.exports = logger
```

### Monitoreo con PM2

```bash
# Instalar PM2 monitoring
pm2 install pm2-logrotate

# Configurar rotación de logs
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 30
pm2 set pm2-logrotate:compress true

# Monitoreo en tiempo real
pm2 monit

# Métricas de rendimiento
pm2 web
```

### Script de Health Check

```bash
# scripts/health-check.sh
#!/bin/bash

API_URL="https://tudominio.com/api/health"
SLACK_WEBHOOK="tu_webhook_de_slack"

response=$(curl -s -o /dev/null -w "%{http_code}" $API_URL)

if [ $response != "200" ]; then
    # Notificar a Slack
    curl -X POST -H 'Content-type: application/json' \
        --data '{"text":"🚨 OrderFlow API DOWN - Status: '$response'"}' \
        $SLACK_WEBHOOK
    
    # Intentar reiniciar servicio
    pm2 restart orderflow-backend
fi
```

## 📁 Backups y Recuperación

### Script de Backup Completo

```bash
#!/bin/bash
# scripts/full-backup.sh

BACKUP_DIR="/backups/orderflow/$(date +%Y%m%d)"
APP_DIR="/var/www/orderflow"

mkdir -p $BACKUP_DIR

# Backup base de datos
sqlite3 $APP_DIR/data/orderflow.db ".backup $BACKUP_DIR/database.db"

# Backup uploads
tar -czf "$BACKUP_DIR/uploads.tar.gz" -C "$APP_DIR/backend" uploads/

# Backup configuración
cp $APP_DIR/backend/.env $BACKUP_DIR/
cp $APP_DIR/ecosystem.config.js $BACKUP_DIR/

# Subir a S3 (opcional)
if command -v aws &> /dev/null; then
    aws s3 sync $BACKUP_DIR s3://tu-bucket/orderflow/backups/$(date +%Y%m%d)/
fi

# Limpiar backups locales antiguos
find /backups/orderflow -type d -mtime +7 -exec rm -rf {} +
```

### Script de Restauración

```bash
#!/bin/bash
# scripts/restore.sh

BACKUP_DATE=$1
if [ -z "$BACKUP_DATE" ]; then
    echo "Uso: ./restore.sh YYYYMMDD"
    exit 1
fi

BACKUP_DIR="/backups/orderflow/$BACKUP_DATE"
APP_DIR="/var/www/orderflow"

if [ ! -d "$BACKUP_DIR" ]; then
    echo "Backup no encontrado: $BACKUP_DIR"
    exit 1
fi

# Detener aplicación
pm2 stop orderflow-backend

# Backup actual antes de restaurar
mv $APP_DIR/data/orderflow.db $APP_DIR/data/orderflow.db.bak.$(date +%s)

# Restaurar base de datos
cp $BACKUP_DIR/database.db $APP_DIR/data/orderflow.db

# Restaurar uploads
tar -xzf "$BACKUP_DIR/uploads.tar.gz" -C "$APP_DIR/backend/"

# Restaurar permisos
chown -R orderflow:orderflow $APP_DIR

# Reiniciar aplicación
pm2 start orderflow-backend

echo "Restauración completada desde $BACKUP_DATE"
```

## ⚡ Optimizaciones de Producción

### Optimización de Node.js

```javascript
// backend/src/server.js - Optimizaciones
const cluster = require('cluster')
const numCPUs = require('os').cpus().length

if (cluster.isMaster && process.env.NODE_ENV === 'production') {
  // Fork workers
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork()
  }
  
  cluster.on('exit', (worker) => {
    console.log(`Worker ${worker.process.pid} died`)
    cluster.fork()
  })
} else {
  // Worker process
  const app = require('./app')
  
  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully')
    app.close(() => {
      process.exit(0)
    })
  })
}
```

### Cache con Redis (Opcional)

```javascript
// backend/src/config/redis.js
const redis = require('redis')

const client = redis.createClient({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD
})

client.on('error', (err) => {
  console.error('Redis error:', err)
})

module.exports = client
```

### Middleware de Cache

```javascript
// backend/src/middleware/cache.js
const cache = require('../config/redis')

const cacheMiddleware = (duration = 300) => {
  return async (req, res, next) => {
    if (req.method !== 'GET') {
      return next()
    }
    
    const key = `cache:${req.originalUrl}`
    
    try {
      const cached = await cache.get(key)
      if (cached) {
        return res.json(JSON.parse(cached))
      }
      
      res.sendResponse = res.json
      res.json = (body) => {
        cache.setex(key, duration, JSON.stringify(body))
        res.sendResponse(body)
      }
      
      next()
    } catch (error) {
      next()
    }
  }
}

module.exports = cacheMiddleware
```

## 🔄 CI/CD Pipeline

### GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm ci
      - run: npm test
      - run: cd backend && npm ci && npm test

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-artifact@v3
        with:
          name: dist
          path: dist/

  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/download-artifact@v3
        with:
          name: dist
          path: dist/
      
      - name: Deploy to server
        uses: appleboy/ssh-action@v0.1.5
        with:
          host: ${{ secrets.HOST }}
          username: ${{ secrets.USERNAME }}
          key: ${{ secrets.SSH_KEY }}
          script: |
            cd /var/www/orderflow
            git pull origin main
            npm ci --only=production
            cd backend && npm ci --only=production
            cd /var/www/orderflow
            npm run build
            pm2 reload orderflow-backend
```

Esta guía de deployment cubre todos los aspectos necesarios para llevar OrderFlow System a producción de manera segura y eficiente.