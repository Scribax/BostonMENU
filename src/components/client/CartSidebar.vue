<template>
  <!-- Overlay -->
  <div 
    v-if="show"
    class="fixed inset-0 bg-black bg-opacity-50 z-50"
    @click="$emit('close')"
  ></div>

  <!-- Sidebar -->
  <div 
    class="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-xl transform transition-transform duration-300 ease-in-out z-50 flex flex-col"
    :class="{ 'translate-x-0': show, 'translate-x-full': !show }"
  >
    <!-- Header -->
    <div class="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-burger-meat to-burger-golden text-white">
      <h2 class="text-lg font-bold flex items-center">
        🛍️ Carrito ({{ cartStore.itemsCount }})
      </h2>
      <button 
        @click="$emit('close')"
        class="p-2 hover:bg-white/20 rounded-lg transition-colors"
      >
        <XMarkIcon class="w-5 h-5 text-white" />
      </button>
    </div>

    <!-- Cart content -->
    <div class="flex-1 overflow-y-auto bg-gray-50">
      <!-- Empty cart -->
      <div v-if="cartStore.isEmpty" class="flex flex-col items-center justify-center h-full p-8 text-center">
        <div class="w-20 h-20 bg-gradient-to-br from-restaurant-warm to-restaurant-cozy rounded-2xl flex items-center justify-center mb-6">
          <span class="text-3xl">🍔</span>
        </div>
        <h3 class="text-xl font-bold text-gray-900 mb-3">Tu carrito está vacío</h3>
        <p class="text-gray-600 mb-6">Agrega algunas hamburguesas deliciosas para comenzar</p>
        <button 
          @click="$emit('close')"
          class="bg-gradient-to-r from-burger-meat to-burger-golden text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
        >
          🍔 Explorar Menú
        </button>
      </div>

      <!-- Cart items -->
      <div v-else class="p-4 space-y-3">
        <div 
          v-for="(item, index) in cartStore.items" 
          :key="`${item.id}-${index}`"
          class="bg-gradient-to-br from-white to-restaurant-warm/10 border-2 border-gray-100 hover:border-burger-golden/30 rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all duration-300"
        >
          <div class="flex items-start space-x-3">
            <!-- Product emoji/image -->
            <div class="w-16 h-16 bg-gradient-to-br from-restaurant-warm to-restaurant-cozy rounded-2xl flex-shrink-0 overflow-hidden flex items-center justify-center">
              <img 
                v-if="item.image" 
                :src="item.image" 
                :alt="item.name"
                class="w-full h-full object-cover"
              />
              <div v-else class="text-2xl">{{ item.emoji || '🍔' }}</div>
            </div>

            <!-- Product details -->
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between">
                <div class="flex-1">
                  <h3 class="font-bold text-gray-900 truncate flex items-center">
                    {{ item.name }}
                    <span v-if="item.customizations && (item.customizations.extras?.length > 0 || item.customizations.notes)" 
                          class="ml-2 px-1.5 py-0.5 bg-burger-golden text-white text-xs rounded-full font-semibold">
                      🎛️
                    </span>
                  </h3>
                  <p class="text-sm text-gray-600">${{ formatPrice(item.price) }} c/u</p>
                </div>
                <button 
                  @click="removeItem(index)"
                  class="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-all duration-200"
                >
                  <TrashIcon class="w-4 h-4" />
                </button>
              </div>
              
              <!-- Detailed Customizations -->
              <div v-if="item.customizations" class="mt-2 space-y-1">
                <!-- Removed ingredients -->
                <div v-if="hasRemovedIngredients(item.customizations)" class="flex items-start space-x-1">
                  <span class="text-xs text-red-600 font-semibold">Sin:</span>
                  <span class="text-xs text-red-600">{{ getRemovedIngredients(item.customizations) }}</span>
                </div>
                
                <!-- Extra ingredients -->
                <div v-if="hasExtraIngredients(item.customizations)" class="flex items-start space-x-1">
                  <span class="text-xs text-green-600 font-semibold">Extra:</span>
                  <span class="text-xs text-green-600">{{ getExtraIngredients(item.customizations) }}</span>
                </div>
                
                <!-- Added extras -->
                <div v-if="item.customizations.extras && item.customizations.extras.length > 0" class="flex items-start space-x-1">
                  <span class="text-xs text-burger-golden font-semibold">+ Extras:</span>
                  <span class="text-xs text-burger-golden">{{ item.customizations.extras.map(e => e.name).join(', ') }}</span>
                </div>
                
                <!-- Special notes -->
                <div v-if="item.customizations.notes" class="flex items-start space-x-1">
                  <span class="text-xs text-blue-600 font-semibold">📝 Notas:</span>
                  <span class="text-xs text-blue-600 italic">"{{ item.customizations.notes }}"</span>
                </div>
              </div>

              <!-- Quantity controls and total -->
              <div class="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                <div class="flex items-center space-x-3">
                  <div class="flex items-center space-x-2 bg-white rounded-xl p-1.5 shadow-sm">
                    <button 
                      @click="decreaseQuantity(index)"
                      class="w-8 h-8 rounded-full bg-gray-100 hover:bg-red-100 hover:text-red-600 flex items-center justify-center transition-all duration-200"
                      :disabled="item.quantity <= 1"
                      :class="{ 'opacity-50 cursor-not-allowed': item.quantity <= 1 }"
                    >
                      <MinusIcon class="w-4 h-4" />
                    </button>
                    <span class="text-sm font-bold w-8 text-center text-burger-meat">{{ item.quantity }}</span>
                    <button 
                      @click="increaseQuantity(index)"
                      class="w-8 h-8 rounded-full bg-gray-100 hover:bg-green-100 hover:text-green-600 flex items-center justify-center transition-all duration-200"
                    >
                      <PlusIcon class="w-4 h-4" />
                    </button>
                  </div>
                  
                  <!-- Edit customization button -->
                  <button 
                    v-if="item.customizable"
                    class="px-3 py-1 bg-burger-golden/10 text-burger-golden rounded-lg text-xs font-semibold hover:bg-burger-golden/20 transition-colors duration-200"
                    @click="editCustomization(item, index)"
                  >
                    📝 Editar
                  </button>
                </div>

                <div class="text-right">
                  <div class="text-lg font-bold text-burger-meat">
                    ${{ formatPrice(item.price * item.quantity) }}
                  </div>
                  <div v-if="item.quantity > 1" class="text-xs text-gray-500">
                    ${{ formatPrice(item.price) }} c/u
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Footer with totals and checkout -->
    <div v-if="!cartStore.isEmpty" class="bg-gradient-to-r from-restaurant-warm to-white border-t border-gray-200 flex-shrink-0">
      <div class="p-4">
        <!-- Order summary -->
        <div class="bg-white rounded-xl p-3 mb-4 shadow-md">
          <h3 class="font-bold text-gray-900 mb-2 text-sm flex items-center">
            🎆 Resumen
          </h3>
          <div class="space-y-1.5">
            <div class="flex justify-between text-sm">
              <span class="text-gray-600">{{ cartStore.itemsCount }} producto{{ cartStore.itemsCount > 1 ? 's' : '' }}</span>
              <span class="font-semibold">${{ formatPrice(cartStore.subtotal) }}</span>
            </div>
            <div class="flex justify-between text-base font-bold border-t border-gray-200 pt-2 text-burger-meat">
              <span>Subtotal</span>
              <span>${{ formatPrice(cartStore.subtotal) }}</span>
            </div>
          </div>
          
          <!-- Info note -->
          <div class="mt-2 p-2 bg-burger-golden/10 rounded-lg text-center">
            <span class="text-xs text-burger-golden font-semibold">
              🚚 Costos de envío se calcularán en el checkout
            </span>
          </div>
        </div>

        <!-- Action buttons -->
        <div class="space-y-2">
          <router-link 
            to="/cart"
            @click="$emit('close')"
            class="w-full px-4 py-2.5 bg-white border-2 border-burger-golden text-burger-golden font-bold rounded-lg hover:bg-burger-golden/5 transition-all duration-200 flex items-center justify-center text-sm"
          >
            📋 Ver Carrito
          </router-link>
          <router-link 
            to="/checkout"
            @click="$emit('close')"
            class="w-full px-4 py-3 bg-gradient-to-r from-burger-meat to-burger-golden hover:from-burger-meat/90 hover:to-burger-golden/90 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] flex items-center justify-center"
          >
            🍔 Finalizar Pedido
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useCartStore } from '@/stores/cart'
import {
  XMarkIcon,
  ShoppingCartIcon,
  PhotoIcon,
  MinusIcon,
  PlusIcon,
  TrashIcon
} from '@heroicons/vue/24/outline'

// Props
defineProps({
  show: {
    type: Boolean,
    default: false
  }
})

// Emits
defineEmits(['close'])

// Stores
const cartStore = useCartStore()

// State
const deliveryZones = ref([
  { id: 1, name: 'Centro', cost: 1500, estimated_time: '20-30 min' },
  { id: 2, name: 'Norte', cost: 2000, estimated_time: '30-45 min' },
  { id: 3, name: 'Sur', cost: 2500, estimated_time: '35-50 min' },
  { id: 4, name: 'Este', cost: 1800, estimated_time: '25-40 min' },
  { id: 5, name: 'Oeste', cost: 2200, estimated_time: '30-45 min' }
])

// Methods
const formatPrice = (price) => {
  return new Intl.NumberFormat('es-CL', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price)
}

const formatCustomizations = (customizations) => {
  return Object.entries(customizations)
    .map(([key, value]) => `${key}: ${value}`)
    .join(', ')
}

// New methods for detailed customizations display
const hasRemovedIngredients = (customizations) => {
  if (!customizations.ingredients) return false
  return Object.values(customizations.ingredients).some(ingredient => !ingredient.included)
}

const getRemovedIngredients = (customizations) => {
  if (!customizations.ingredients) return ''
  return Object.values(customizations.ingredients)
    .filter(ingredient => !ingredient.included)
    .map(ingredient => ingredient.name)
    .join(', ')
}

const hasExtraIngredients = (customizations) => {
  if (!customizations.ingredients) return false
  return Object.values(customizations.ingredients).some(ingredient => 
    ingredient.quantity > ingredient.originalQuantity
  )
}

const getExtraIngredients = (customizations) => {
  if (!customizations.ingredients) return ''
  return Object.values(customizations.ingredients)
    .filter(ingredient => ingredient.quantity > ingredient.originalQuantity)
    .map(ingredient => `${ingredient.name} (x${ingredient.quantity - ingredient.originalQuantity})`)
    .join(', ')
}

const increaseQuantity = (index) => {
  const currentQuantity = cartStore.items[index].quantity
  cartStore.updateQuantity(index, currentQuantity + 1)
}

const decreaseQuantity = (index) => {
  const currentQuantity = cartStore.items[index].quantity
  if (currentQuantity > 1) {
    cartStore.updateQuantity(index, currentQuantity - 1)
  }
}

const removeItem = (index) => {
  cartStore.removeItem(index)
}

const selectDeliveryZone = (event) => {
  const zoneId = parseInt(event.target.value)
  if (zoneId) {
    const zone = deliveryZones.value.find(z => z.id === zoneId)
    cartStore.setDeliveryZone(zone)
  }
}

const editCustomization = (item, index) => {
  // TODO: Implement edit customization modal
  console.log('Editing customization for:', item.name, 'at index:', index)
  // This would open the CustomizationModal in edit mode
}

onMounted(() => {
  // Load delivery zones from API in the future
})
</script>