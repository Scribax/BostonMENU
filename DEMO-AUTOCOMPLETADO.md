# 🎬 DEMO: Autocompletado de Direcciones en OrderFlow

## 📱 Flujo de Usuario Paso a Paso

### Paso 1: Acceso al Checkout
```
🌍 Navegador: http://localhost:5174/
👆 Usuario: Agrega hamburguesas al carrito
🛒 Usuario: Clic en botón del carrito
🍔 Usuario: Clic en "🍔 Finalizar Pedido"
```

### Paso 2: Selección de Tipo de Servicio  
```
📋 Pantalla: Formulario de checkout aparece
📍 Usuario: Selecciona "🚚 Delivery" (radio button)
✨ Sistema: Campo de dirección se hace visible
```

### Paso 3: Autocompletado en Acción
```
📝 Usuario: Clic en campo "Dirección de entrega"
⌨️  Usuario: Escribe "Av. Prov"
⏳ Sistema: Muestra spinner de loading (300ms)
📋 Sistema: Aparece dropdown con sugerencias:

   ┌─────────────────────────────────────────┐
   │ 🛈 Sugerencias de demo (configura API)  │
   ├─────────────────────────────────────────┤
   │ 📍 Av. Providencia 1234                │
   │    Providencia, Región Metro., Chile    │
   ├─────────────────────────────────────────┤
   │ 📍 Pedro de Valdivia Norte 567         │
   │    Providencia, Región Metro., Chile    │
   └─────────────────────────────────────────┘
```

### Paso 4: Selección de Dirección
```
👆 Usuario: Clic en "Av. Providencia 1234"
📍 Sistema: Campo se completa automáticamente
💫 Sistema: Muestra animación de zona detectada:

   ┌─────────────────────────────────────────┐
   │ • ✨ Zona detectada automáticamente     │
   │   Centro - $1.500 (20-30 min)          │
   └─────────────────────────────────────────┘

🎯 Sistema: Selector de zona cambia a "Centro"
💰 Sistema: Resumen actualiza automáticamente:
   - Subtotal: $12.500
   - Entrega: $1.500  
   - Total: $14.000
```

### Paso 5: Completar Pedido
```
📋 Usuario: Completa nombre y teléfono
💳 Usuario: Selecciona método de pago
📱 Usuario: Clic en "📱 Contactar por WhatsApp"
🚀 Sistema: Genera mensaje automático
📲 Sistema: Abre WhatsApp con mensaje pre-llenado
```

## 🎯 Ejemplo de Mensaje WhatsApp Generado

```
🍔 Vengo de OrderFlow Burger House
📅 22/09/2023 🕐 15:45

*Tipo de servicio: Domicilio*

👤 Nombre: Juan Pérez  
📱 Teléfono: +56 9 8765 4321
📍 Dirección: Av. Providencia 1234, Providencia, Región Metropolitana, Chile
🗺️ Zona: Centro

*🍔 Productos*
*X2 Big Cheese Deluxe* $ 16.000
   • Extra: Palta, Tocino (x1)
   • Notas: "Bien cocida"

*X1 Classic Burger* $ 6.500

Subtotal: $ 22.500
Entrega: $ 1.500
*Total: $ 24.000*

*💳 Pago*
Método: Mercado Pago
Estado del pago: No pagado
*Total a pagar: $ 24.000*

📲 *Envíanos este mensaje ahora...*
```

## 🎨 Estados Visuales del Componente

### 🔄 Estado: Escribiendo
```
┌─────────────────────────────────────┐
│ 📍 [Av. Prov          ] ⏳         │  ← Loading spinner
└─────────────────────────────────────┘
   📍 Escribe tu dirección y selecciona...
```

### 📋 Estado: Con Sugerencias  
```
┌─────────────────────────────────────┐
│ 📍 [Av. Prov          ] ❌         │  ← Clear button
└─────────────────────────────────────┘
┌─────────────────────────────────────┐
│ 🛈 Sugerencias de demo              │
├─────────────────────────────────────┤
│ 📍 Av. Providencia 1234      ←🎯   │  ← Highlighted
│    Providencia, RM, Chile           │
├─────────────────────────────────────┤
│ 📍 Pedro de Valdivia Norte 567     │
│    Providencia, RM, Chile           │
└─────────────────────────────────────┘
```

### ✅ Estado: Dirección Seleccionada
```
┌─────────────────────────────────────┐
│ 📍 [Av. Providencia 1234, Prov...] │  ← Dirección completa
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ • ✨ Zona detectada automáticamente │  ← Badge de éxito
│   Centro - $1.500 (20-30 min)      │
└─────────────────────────────────────┘

▼ Zona de entrega
┌─────────────────────────────────────┐
│ [Cambiar zona          ▼]          │  ← Select con zona auto
└─────────────────────────────────────┘
```

## ⌨️ Navegación con Teclado

```
Tecla     | Acción
----------|----------------------------------
↑ ↓       | Navegar entre sugerencias  
Enter     | Seleccionar sugerencia destacada
Escape    | Cerrar lista de sugerencias
Tab       | Salir del campo
Backspace | Borrar y mostrar sugerencias
```

## 📱 Responsive Behavior

### Desktop (1200px+)
```
┌────────────────┬────────────────┐
│ 📋 Formulario  │ 🛍️ Resumen    │
│                │                │
│ [Dirección... ]│ 2x Hamburguesa │
│ ┌─Sugerencias─┐│ Subtotal: $... │
│ │📍 Av. Prov  ││ Delivery: $... │  
│ │📍 Pedro Val ││ Total: $...    │
│ └─────────────┘│                │
└────────────────┴────────────────┘
```

### Mobile (768px-)
```
┌──────────────────────┐
│ 📋 Formulario        │
│                      │
│ [Dirección........] │
│ ┌──Sugerencias─────┐ │
│ │📍 Av. Providencia│ │
│ │📍 Pedro Valdivia │ │
│ └─────────────────── │
│                      │
│ 🛍️ Resumen          │
│ 2x Hamburguesa       │
│ Total: $24.000       │
└──────────────────────┘
```

## 🚀 Para Probar Ahora Mismo

1. **Abre**: http://localhost:5174/
2. **Agrega productos** al carrito
3. **Ve al checkout** 
4. **Selecciona "Delivery"**
5. **Escribe**: "Av. Prov" en dirección
6. **¡Ve la magia!** 🎉

¡El sistema está completamente funcional y listo para usar! ✨