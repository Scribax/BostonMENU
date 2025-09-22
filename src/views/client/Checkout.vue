<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-50 to-restaurant-warm/30 py-8">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Header -->
      <div class="text-center mb-8">
        <h1 class="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
          🍔 Finalizar Pedido
        </h1>
        <p class="text-gray-600 text-lg">
          ¡Solo faltan unos datos y tu hamburguesa estará en camino!
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Checkout Form -->
        <div class="bg-white rounded-2xl shadow-xl p-6 sm:p-8">
          <h2 class="text-xl font-bold text-gray-900 mb-6 flex items-center">
            📝 Datos de contacto y entrega
          </h2>

          <form @submit.prevent="processOrder" class="space-y-6">
            <!-- Nombre -->
            <div class="form-group">
              <label class="form-label">
                <span class="text-burger-meat">*</span> Nombre completo
              </label>
              <div class="form-input-group">
                <div class="form-input-icon">
                  <UserIcon class="w-5 h-5" />
                </div>
                <input
                  type="text"
                  v-model="orderData.name"
                  class="form-input has-icon"
                  placeholder="Tu nombre completo"
                  required
                />
              </div>
            </div>

            <!-- Teléfono -->
            <div class="form-group">
              <label class="form-label">
                <span class="text-burger-meat">*</span> Teléfono / WhatsApp
              </label>
              <div class="form-input-group">
                <div class="form-input-icon">
                  <PhoneIcon class="w-5 h-5" />
                </div>
                <input
                  type="tel"
                  v-model="orderData.phone"
                  class="form-input has-icon"
                  placeholder="+54 9 261 123 4567"
                  required
                />
              </div>
              <p class="text-xs text-gray-500 mt-1">
                📱 Te contactaremos por WhatsApp para confirmar tu pedido
              </p>
            </div>

            <!-- Tipo de servicio -->
            <div class="form-group">
              <label class="form-label">
                <span class="text-burger-meat">*</span> Tipo de servicio
              </label>
              <div class="grid grid-cols-2 gap-3">
                <label class="relative">
                  <input
                    type="radio"
                    v-model="orderData.serviceType"
                    value="delivery"
                    class="sr-only"
                    required
                  />
                  <div class="border-2 rounded-xl p-4 cursor-pointer transition-all duration-200"
                       :class="orderData.serviceType === 'delivery' ? 'border-burger-golden bg-burger-golden/5' : 'border-gray-200 hover:border-burger-golden/50'">
                    <div class="text-center">
                      <div class="text-2xl mb-2">🚚</div>
                      <div class="font-semibold text-gray-900">Delivery</div>
                      <div class="text-xs text-gray-600">A tu domicilio</div>
                    </div>
                  </div>
                </label>
                
                <label class="relative">
                  <input
                    type="radio"
                    v-model="orderData.serviceType"
                    value="pickup"
                    class="sr-only"
                    required
                  />
                  <div class="border-2 rounded-xl p-4 cursor-pointer transition-all duration-200"
                       :class="orderData.serviceType === 'pickup' ? 'border-burger-golden bg-burger-golden/5' : 'border-gray-200 hover:border-burger-golden/50'">
                    <div class="text-center">
                      <div class="text-2xl mb-2">🏪</div>
                      <div class="font-semibold text-gray-900">Retiro</div>
                      <div class="text-xs text-gray-600">En el local</div>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <!-- Dirección (solo para delivery) -->
            <div v-if="orderData.serviceType === 'delivery'" class="form-group">
              <label class="form-label">
                <span class="text-burger-meat">*</span> Dirección de entrega
              </label>
              <!-- Use real Google Places API component -->
              <AddressAutocomplete
                v-model="orderData.address"
                placeholder="Escribe tu dirección en San Rafael, Mendoza..."
                country="AR"
                city="San Rafael, Mendoza, Argentina"
                @place-selected="onPlaceSelected"
                @address-changed="onAddressChanged"
              />
              
              <!-- Zona calculada dinámicamente -->
              <div v-if="calculatingZone" class="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div class="flex items-center space-x-2 text-blue-700">
                  <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-700"></div>
                  <span class="text-sm font-semibold">Calculando zona y costo de entrega...</span>
                </div>
              </div>
              
              <!-- Zona calculada exitosamente -->
              <div v-else-if="selectedZone && !zoneError" class="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                <div class="flex items-center space-x-2 text-green-700 mb-2">
                  <div class="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span class="text-sm font-semibold">✅ Zona calculada automáticamente</span>
                </div>
                <div class="text-sm text-green-600">
                  <div class="font-semibold">{{ selectedZone.name }}</div>
                  <div class="flex items-center space-x-4 mt-1">
                    <span>📍 {{ deliveryDistance }}km del local</span>
                    <span>🕰️ {{ selectedZone.estimated_time }}</span>
                    <span v-if="selectedZone.free_delivery_enabled && isFreeDelivery(cartStore.subtotal, selectedZone)" class="font-bold text-green-700">
                      🎉 ¡DELIVERY GRATIS!
                    </span>
                    <span v-else class="font-semibold">
                      💰 ${{ formatPrice(selectedZone.delivery_cost) }}
                    </span>
                  </div>
                  
                  <!-- Indicador de delivery gratis (solo si está habilitado) -->
                  <div v-if="selectedZone.free_delivery_enabled && 
                              !isFreeDelivery(cartStore.subtotal, selectedZone) && 
                              amountForFreeDelivery(cartStore.subtotal, selectedZone)" 
                       class="mt-2 text-xs text-amber-600 bg-amber-50 p-2 rounded">
                    💡 ¡Agrega ${{ formatPrice(amountForFreeDelivery(cartStore.subtotal, selectedZone)) }} más y el delivery es GRATIS!
                  </div>
                  
                  <!-- Mensaje cuando delivery gratis está deshabilitado -->
                  <div v-else-if="!selectedZone.free_delivery_enabled" 
                       class="mt-2 text-xs text-gray-600 bg-gray-50 p-2 rounded">
                    🚚 Costo fijo de delivery: ${{ formatPrice(selectedZone.delivery_cost) }}
                  </div>
                </div>
              </div>
              
              <!-- Error en cálculo de zona -->
              <div v-else-if="zoneError" class="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                <div class="flex items-center space-x-2 text-red-700">
                  <span class="text-sm font-semibold">⚠️ {{ zoneError }}</span>
                </div>
                <div v-if="deliveryDistance" class="text-xs text-red-600 mt-1">
                  Distancia: {{ deliveryDistance }}km del local
                </div>
              </div>
            </div>

            <!-- Notas adicionales -->
            <div class="form-group">
              <label class="form-label">Notas adicionales (opcional)</label>
              <textarea
                v-model="orderData.notes"
                class="form-input"
                rows="3"
                placeholder="Referencias adicionales, indicaciones especiales..."
              ></textarea>
            </div>

            <!-- Método de pago -->
            <div class="form-group">
              <label class="form-label">
                <span class="text-burger-meat">*</span> Método de pago preferido
              </label>
              <div class="space-y-2">
                <label class="flex items-center p-3 border-2 rounded-xl cursor-pointer transition-all duration-200"
                       :class="orderData.paymentMethod === 'mercadopago' ? 'border-burger-golden bg-burger-golden/5' : 'border-gray-200 hover:border-burger-golden/50'">
                  <input
                    type="radio"
                    v-model="orderData.paymentMethod"
                    value="mercadopago"
                    class="sr-only"
                    required
                  />
                  <div class="flex items-center space-x-3">
                    <div class="text-xl">💳</div>
                    <div>
                      <div class="font-semibold text-gray-900">Mercado Pago</div>
                      <div class="text-xs text-gray-600">Tarjetas, débito, efectivo</div>
                    </div>
                  </div>
                </label>
                
                <label class="flex items-center p-3 border-2 rounded-xl cursor-pointer transition-all duration-200"
                       :class="orderData.paymentMethod === 'transfer' ? 'border-burger-golden bg-burger-golden/5' : 'border-gray-200 hover:border-burger-golden/50'">
                  <input
                    type="radio"
                    v-model="orderData.paymentMethod"
                    value="transfer"
                    class="sr-only"
                    required
                  />
                  <div class="flex items-center space-x-3">
                    <div class="text-xl">🏦</div>
                    <div>
                      <div class="font-semibold text-gray-900">Transferencia</div>
                      <div class="text-xs text-gray-600">Te enviamos los datos por WhatsApp</div>
                    </div>
                  </div>
                </label>

                <label class="flex items-center p-3 border-2 rounded-xl cursor-pointer transition-all duration-200"
                       :class="orderData.paymentMethod === 'cash' ? 'border-burger-golden bg-burger-golden/5' : 'border-gray-200 hover:border-burger-golden/50'">
                  <input
                    type="radio"
                    v-model="orderData.paymentMethod"
                    value="cash"
                    class="sr-only"
                    required
                  />
                  <div class="flex items-center space-x-3">
                    <div class="text-xl">💵</div>
                    <div>
                      <div class="font-semibold text-gray-900">Efectivo</div>
                      <div class="text-xs text-gray-600">Pagas al {{ orderData.serviceType === 'delivery' ? 'recibir' : 'retirar' }}</div>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <!-- Submit Button -->
            <button
              type="submit"
              class="w-full bg-gradient-to-r from-burger-meat to-burger-golden hover:from-burger-meat/90 hover:to-burger-golden/90 text-white font-bold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] flex items-center justify-center space-x-2"
              :disabled="!isFormValid || processing"
              :class="{ 'opacity-50 cursor-not-allowed': !isFormValid || processing }"
            >
              <span v-if="processing" class="animate-spin">⏳</span>
              <span v-else>📱</span>
              <span>{{ processing ? 'Procesando...' : 'Contactar por WhatsApp' }}</span>
            </button>
          </form>
        </div>

        <!-- Order Summary -->
        <div class="bg-white rounded-2xl shadow-xl p-6 sm:p-8 h-fit sticky top-8">
          <h2 class="text-xl font-bold text-gray-900 mb-6 flex items-center">
            🛍️ Resumen del pedido
          </h2>

          <!-- Items -->
          <div class="space-y-3 mb-6">
            <div 
              v-for="(item, index) in cartStore.items" 
              :key="index"
              class="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"
            >
              <div class="text-2xl">{{ item.emoji || '🍔' }}</div>
              <div class="flex-1">
                <div class="font-semibold text-gray-900 text-sm">
                  {{ item.quantity }}x {{ item.name }}
                </div>
                <div v-if="item.customizations" class="text-xs text-gray-600 mt-1">
                  <!-- Show customization details -->
                  <span v-if="hasCustomizations(item.customizations)">
                    ✨ Personalizada
                  </span>
                </div>
              </div>
              <div class="font-bold text-burger-meat">
                ${{ formatPrice(item.price * item.quantity) }}
              </div>
            </div>
          </div>

          <!-- Totals -->
          <div class="space-y-2 pt-4 border-t border-gray-200">
            <div class="flex justify-between text-sm">
              <span class="text-gray-600">Subtotal ({{ cartStore.itemsCount }} items)</span>
              <span class="font-semibold">${{ formatPrice(cartStore.subtotal) }}</span>
            </div>
            <div v-if="deliveryCost > 0" class="flex justify-between text-sm">
              <span class="text-gray-600">
                🚚 Entrega
              </span>
              <span class="font-semibold">${{ formatPrice(deliveryCost) }}</span>
            </div>
            <div class="flex justify-between text-lg font-bold text-burger-meat pt-2 border-t border-gray-200">
              <span>Total</span>
              <span>${{ formatPrice(totalAmount) }}</span>
            </div>
            
            <!-- Estimated time -->
            <div v-if="estimatedTime" class="text-center mt-4 p-2 bg-burger-golden/10 rounded-lg">
              <span class="text-sm text-burger-golden font-semibold">
                ⏱️ Tiempo estimado: {{ estimatedTime }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { toast } from '@/composables/useToast'
import { 
  UserIcon, 
  PhoneIcon, 
  MapPinIcon 
} from '@heroicons/vue/24/outline'
import AddressAutocomplete from '@/components/ui/AddressAutocomplete.vue'
// import AddressAutocompleteDemo from '@/components/ui/AddressAutocompleteDemo.vue' // Only for demo
import { calculateDeliveryZone, formatPrice as formatPriceZone, isFreeDelivery, amountForFreeDelivery } from '@/services/zones'

// Router and stores
const router = useRouter()
const cartStore = useCartStore()

// State
const processing = ref(false)
const selectedZone = ref(null) // Zona detectada dinámicamente
const selectedPlace = ref(null) // Store selected place data
const addressCoordinates = ref(null)
const calculatingZone = ref(false)
const zoneError = ref('')
const deliveryDistance = ref(null)

const orderData = ref({
  name: '',
  phone: '',
  serviceType: 'delivery',
  address: '',
  notes: '',
  paymentMethod: ''
})

const deliveryZones = ref([
  { id: 1, name: 'Centro / Centro Sur', cost: 2500, estimated_time: '20-30 min' },
  { id: 2, name: 'Las Paredes', cost: 3000, estimated_time: '30-40 min' },
  { id: 3, name: 'Cuadro Nacional', cost: 3500, estimated_time: '35-45 min' },
  { id: 4, name: 'Villa 25 de Mayo', cost: 3000, estimated_time: '25-35 min' },
  { id: 5, name: 'Real del Padre', cost: 4000, estimated_time: '40-50 min' },
  { id: 6, name: 'Zona Sur (Rama Caída)', cost: 4500, estimated_time: '45-55 min' }
])

// Computed
const deliveryCost = computed(() => {
  if (orderData.value.serviceType !== 'delivery') return 0
  if (!selectedZone.value) return 0
  
  // Verificar si el delivery es gratis por monto mínimo (solo si está habilitado)
  if (selectedZone.value && 
      selectedZone.value.free_delivery_enabled && 
      isFreeDelivery(cartStore.subtotal, selectedZone.value)) {
    return 0
  }
  
  return selectedZone.value?.delivery_cost || 2500
})

const estimatedTime = computed(() => {
  if (orderData.value.serviceType === 'pickup') return '15-20 min'
  if (!selectedZone.value) return null
  return selectedZone.value.estimated_time || `${selectedZone.value.estimated_time_min}-${selectedZone.value.estimated_time_max} min`
})

const totalAmount = computed(() => {
  return cartStore.subtotal + deliveryCost.value
})

const isFormValid = computed(() => {
  const basicValid = orderData.value.name && 
                    orderData.value.phone && 
                    orderData.value.serviceType && 
                    orderData.value.paymentMethod

  if (orderData.value.serviceType === 'delivery') {
    return basicValid && 
           orderData.value.address && 
           selectedZone.value && 
           !zoneError.value && 
           !calculatingZone.value
  }
  
  return basicValid
})

// Methods
const formatPrice = (price) => {
  return new Intl.NumberFormat('es-AR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price)
}

const hasCustomizations = (customizations) => {
  if (!customizations) return false
  return (customizations.extras && customizations.extras.length > 0) || 
         customizations.notes ||
         (customizations.ingredients && Object.values(customizations.ingredients).some(i => !i.included))
}

const getZoneName = (zoneId) => {
  const zone = deliveryZones.value.find(z => z.id === parseInt(zoneId))
  return zone ? zone.name : ''
}

const updateDeliveryZone = () => {
  // This method is called when delivery zone changes
}

// New methods for address handling
const onPlaceSelected = async (placeData) => {
  selectedPlace.value = placeData
  addressCoordinates.value = placeData.coordinates
  
  // Calcular zona dinámicamente
  if (placeData.coordinates && placeData.coordinates.lat && placeData.coordinates.lng) {
    calculatingZone.value = true
    zoneError.value = ''
    
    try {
      console.log('🗺️ Calculando zona para:', placeData.coordinates)
      
      const result = await calculateDeliveryZone(
        placeData.coordinates.lat,
        placeData.coordinates.lng
      )
      
      if (result.success) {
        selectedZone.value = result.zone
        deliveryDistance.value = result.distance
        
        console.log('🛒 DEBUG - Zona recibida en checkout:', result.zone)
        console.log(`🛒 DEBUG - free_delivery_enabled = ${result.zone.free_delivery_enabled}`)
        
        toast.success(
          '¡Zona calculada!', 
          `${result.zone.name} - ${result.distance}km del local`
        )
      } else {
        // Fuera de rango o error
        selectedZone.value = null
        deliveryDistance.value = result.distance
        zoneError.value = result.message || 'Dirección fuera del rango de delivery'
        
        toast.error(
          'Fuera de rango', 
          result.message || 'Esta dirección está fuera de nuestro rango de delivery'
        )
      }
    } catch (error) {
      console.error('❌ Error al calcular zona:', error)
      selectedZone.value = null
      zoneError.value = 'Error al calcular zona de entrega'
      
      toast.error('Error', 'No se pudo calcular la zona de entrega')
    } finally {
      calculatingZone.value = false
    }
  }
  
  console.log('Place selected:', placeData)
}

const onAddressChanged = (address) => {
  orderData.value.address = address
  // Reset zone if address changed manually
  if (!selectedPlace.value || selectedPlace.value.formatted_address !== address) {
    selectedZone.value = null
    addressCoordinates.value = null
    selectedPlace.value = null
    deliveryDistance.value = null
    zoneError.value = ''
  }
}

const detectDeliveryZone = (coordinates) => {
  if (!coordinates || !coordinates.lat || !coordinates.lng) return null
  
  // Definir áreas aproximadas para cada zona de San Rafael, Mendoza
  const zoneAreas = {
    1: { // Centro / Centro Sur
      bounds: {
        north: -34.610,
        south: -34.630,
        east: -68.325,
        west: -68.350
      }
    },
    2: { // Las Paredes
      bounds: {
        north: -34.600,
        south: -34.615,
        east: -68.310,
        west: -68.335
      }
    },
    3: { // Cuadro Nacional
      bounds: {
        north: -34.615,
        south: -34.635,
        east: -68.300,
        west: -68.325
      }
    },
    4: { // Villa 25 de Mayo
      bounds: {
        north: -34.605,
        south: -34.625,
        east: -68.340,
        west: -68.365
      }
    },
    5: { // Real del Padre
      bounds: {
        north: -34.640,
        south: -34.660,
        east: -68.320,
        west: -68.350
      }
    },
    6: { // Zona Sur (Rama Caída)
      bounds: {
        north: -34.650,
        south: -34.680,
        east: -68.320,
        west: -68.360
      }
    }
  }
  
  // Verificar en qué zona cae la coordenada
  for (const [zoneId, area] of Object.entries(zoneAreas)) {
    const { bounds } = area
    if (
      coordinates.lat >= bounds.south &&
      coordinates.lat <= bounds.north &&
      coordinates.lng >= bounds.west &&
      coordinates.lng <= bounds.east
    ) {
      return deliveryZones.value.find(z => z.id === parseInt(zoneId))
    }
  }
  
  // Si no se encuentra en ninguna zona predefinida, devolver la zona Centro por defecto
  return deliveryZones.value.find(z => z.id === 1)
}

const generateWhatsAppMessage = () => {
  const currentDate = new Date()
  const dateStr = currentDate.toLocaleDateString('es-CL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
  const timeStr = currentDate.toLocaleTimeString('es-CL', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })

  let message = `🍔 Vengo de OrderFlow Burger House\n`
  message += `📅 ${dateStr} 🕐 ${timeStr}\n\n`
  
  message += `*Tipo de servicio: ${orderData.value.serviceType === 'delivery' ? 'Domicilio' : 'Retiro en local'}*\n\n`
  
  message += `👤 Nombre: ${orderData.value.name}\n`
  message += `📱 Teléfono: ${orderData.value.phone}\n`
  
  if (orderData.value.serviceType === 'delivery') {
    message += `📍 Dirección: ${orderData.value.address}\n`
    message += `🗺️ Zona: ${getZoneName(selectedZone.value)}\n`
  }
  
  if (orderData.value.notes) {
    message += `📝 Notas: ${orderData.value.notes}\n`
  }
  
  message += `\n*🍔 Productos*\n`
  
  cartStore.items.forEach(item => {
    message += `*X${item.quantity} ${item.name}* $ ${formatPrice(item.price * item.quantity)}\n`
    
    if (item.customizations) {
      // Add customization details
      if (item.customizations.ingredients) {
        const removed = Object.values(item.customizations.ingredients)
          .filter(ing => !ing.included)
          .map(ing => ing.name)
        if (removed.length > 0) {
          message += `   • Sin: ${removed.join(', ')}\n`
        }
        
        const extra = Object.values(item.customizations.ingredients)
          .filter(ing => ing.quantity > ing.originalQuantity)
          .map(ing => `${ing.name} (x${ing.quantity - ing.originalQuantity})`)
        if (extra.length > 0) {
          message += `   • Extra: ${extra.join(', ')}\n`
        }
      }
      
      if (item.customizations.extras && item.customizations.extras.length > 0) {
        message += `   • Agregados: ${item.customizations.extras.map(e => e.name).join(', ')}\n`
      }
      
      if (item.customizations.notes) {
        message += `   • Notas: "${item.customizations.notes}"\n`
      }
    }
  })
  
  message += `\nSubtotal: $ ${formatPrice(cartStore.subtotal)}\n`
  if (deliveryCost.value > 0) {
    message += `Entrega: $ ${formatPrice(deliveryCost.value)}\n`
  }
  message += `*Total: $ ${formatPrice(totalAmount.value)}*\n\n`
  
  message += `*💳 Pago*\n`
  const paymentLabels = {
    'mercadopago': 'Mercado Pago',
    'transfer': 'Transferencia Bancaria',
    'cash': 'Efectivo'
  }
  message += `Método: ${paymentLabels[orderData.value.paymentMethod]}\n`
  message += `Estado del pago: No pagado\n`
  message += `*Total a pagar: $ ${formatPrice(totalAmount.value)}*\n\n`
  
  message += `📲 *Envíanos este mensaje ahora. En cuanto lo recibamos estaremos atendiéndole.*`
  
  return message
}

const processOrder = async () => {
  if (!isFormValid.value) {
    toast.warning('Formulario incompleto', 'Por favor completa todos los campos requeridos')
    return
  }

  processing.value = true
  
  try {
    // Generate WhatsApp message
    const whatsappMessage = generateWhatsAppMessage()
    
    // Create WhatsApp URL
    const phoneNumber = '56987654321' // Número de WhatsApp del restaurante
    const encodedMessage = encodeURIComponent(whatsappMessage)
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`
    
    // Open WhatsApp
    window.open(whatsappUrl, '_blank')
    
    // Show success message
    toast.success('¡Pedido generado!', 'Se abrió WhatsApp con tu pedido. Envía el mensaje para confirmar.')
    
    // Navigate to confirmation page or home
    setTimeout(() => {
      cartStore.clearCart()
      router.push('/home')
    }, 2000)
    
  } catch (error) {
    console.error('Error processing order:', error)
    toast.error('Error', 'Hubo un problema al procesar tu pedido. Inténtalo nuevamente.')
  } finally {
    processing.value = false
  }
}

// Lifecycle
onMounted(() => {
  // Redirect if cart is empty
  if (cartStore.isEmpty) {
    toast.warning('Carrito vacío', 'Agrega productos antes de hacer el checkout')
    router.push('/home')
  }
})
</script>
