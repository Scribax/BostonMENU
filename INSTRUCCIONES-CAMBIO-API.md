# 🔄 Cambiar de Demo a API Real

## Paso 1: Configurar API Key

Edita el archivo `.env` y pega tu API key:

```bash
# Reemplaza "tu_api_key_aqui" con tu API key real de Google
VITE_GOOGLE_MAPS_API_KEY=AIzaSyBqKZjqKZjqKZjqKZjqKZjqKZjqKZjqKZj
```

## Paso 2: Cambiar el Componente

En el archivo `src/views/client/Checkout.vue`, línea ~113:

**CAMBIAR DE:**
```vue
<AddressAutocompleteDemo
  v-model="orderData.address"
  placeholder="Escribe tu dirección y selecciona de la lista..."
  country="CL"
  @place-selected="onPlaceSelected"
  @address-changed="onAddressChanged"
/>
```

**CAMBIAR A:**
```vue
<AddressAutocomplete
  v-model="orderData.address"
  placeholder="Escribe tu dirección y selecciona de la lista..."
  country="CL"
  @place-selected="onPlaceSelected"
  @address-changed="onAddressChanged"
/>
```

## Paso 3: Reiniciar el Servidor

```bash
# Detener el servidor (Ctrl+C)
# Luego iniciar nuevamente:
npm run dev
```

## ✅ ¡Listo!

Ahora tendrás direcciones reales de Google Places en lugar del demo.