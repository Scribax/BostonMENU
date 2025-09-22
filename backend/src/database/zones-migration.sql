-- Migración para sistema de zonas de entrega dinámicas
-- Ejecutar este script en la base de datos

-- Tabla para configuración del local
CREATE TABLE IF NOT EXISTS restaurant_location (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(255) NOT NULL DEFAULT 'Mi Hamburguería',
  address TEXT NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabla para zonas de entrega
CREATE TABLE IF NOT EXISTS delivery_zones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(255) NOT NULL,
  radius_km DECIMAL(5, 2) NOT NULL, -- Radio en kilómetros
  delivery_cost DECIMAL(10, 2) NOT NULL,
  free_delivery_minimum DECIMAL(10, 2) DEFAULT 0, -- Mínimo para delivery gratis
  estimated_time_min INTEGER NOT NULL DEFAULT 30,
  estimated_time_max INTEGER NOT NULL DEFAULT 45,
  is_active BOOLEAN DEFAULT 1,
  sort_order INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insertar configuración por defecto del restaurante (San Rafael, Mendoza)
INSERT OR REPLACE INTO restaurant_location (id, name, address, latitude, longitude) 
VALUES (1, 'OrderFlow Burger House', 'Av. Hipólito Yrigoyen 1850, M5602 San Rafael, Mendoza, Argentina', -34.6158, -68.3307);

-- Insertar zonas por defecto
INSERT OR REPLACE INTO delivery_zones (id, name, radius_km, delivery_cost, free_delivery_minimum, estimated_time_min, estimated_time_max, sort_order) VALUES
(1, 'Centro (0-2km)', 2.0, 2000, 8000, 20, 30, 1),
(2, 'Zona Intermedia (2-5km)', 5.0, 3500, 12000, 30, 45, 2),
(3, 'Zona Exterior (5-8km)', 8.0, 5000, 15000, 45, 60, 3);

-- Índices para optimización
CREATE INDEX IF NOT EXISTS idx_delivery_zones_active ON delivery_zones(is_active);
CREATE INDEX IF NOT EXISTS idx_delivery_zones_sort ON delivery_zones(sort_order);