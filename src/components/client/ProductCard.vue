<template>
  <div class="group bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 relative">
    <!-- Background gradient overlay -->
    <div class="absolute inset-0 bg-gradient-to-br from-restaurant-warm/5 to-burger-golden/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
    
    <!-- Product image -->
    <div class="relative overflow-hidden">
      <div class="w-full h-56 relative bg-gradient-to-br from-restaurant-warm to-restaurant-cozy flex items-center justify-center">
        <img 
          v-if="product.image" 
          :src="product.image" 
          :alt="product.name"
          class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div v-else class="text-center">
          <!-- Emoji based on product -->
          <div class="text-8xl mb-4 animate-bounce-gentle">
            {{ product.emoji || '🍔' }}
          </div>
          <div class="bg-white/80 backdrop-blur-sm rounded-2xl px-4 py-2">
            <span class="text-burger-meat font-semibold">{{ product.name }}</span>
          </div>
        </div>
      </div>

      <!-- Availability overlay -->
      <div v-if="!product.is_available" class="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
        <div class="bg-red-500 text-white px-6 py-3 rounded-2xl font-bold shadow-xl">
          😭 Agotado
        </div>
      </div>

      <!-- Badge -->
      <div v-if="product.badge" class="absolute top-4 left-4">
        <span class="bg-gradient-to-r from-burger-golden to-burger-cheese text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg flex items-center">
          ⭐ {{ product.badge }}
        </span>
      </div>
      
      <!-- Price badge -->
      <div class="absolute top-4 right-4">
        <div class="bg-white/95 backdrop-blur-sm rounded-2xl px-3 py-1.5 shadow-lg">
          <span class="text-burger-meat font-bold text-lg">${{ formatPrice(product.price) }}</span>
        </div>
      </div>
      
      <!-- Heart icon for favorites -->
      <div class="absolute bottom-4 right-4">
        <button class="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full shadow-lg flex items-center justify-center hover:bg-white hover:scale-110 transition-all duration-200 group-hover:translate-y-0 translate-y-2 opacity-0 group-hover:opacity-100">
          <svg class="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- Product details -->
    <div class="relative p-6 bg-gradient-to-b from-white to-restaurant-warm/10">
      <!-- Category -->
      <div class="mb-3">
        <span class="inline-flex items-center bg-gradient-to-r from-burger-golden/20 to-burger-cheese/20 text-burger-meat text-xs font-bold px-3 py-1.5 rounded-full border border-burger-golden/30">
          🍽️ {{ product.category }}
        </span>
      </div>

      <!-- Product name -->
      <h3 class="text-xl font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-burger-meat transition-colors duration-300">
        {{ product.name }}
      </h3>

      <!-- Product description -->
      <p class="text-gray-600 mb-6 line-clamp-3 leading-relaxed">
        {{ product.description }}
      </p>

      <!-- Action section -->
      <div class="flex items-center justify-between pt-4 border-t border-gray-100">
        <!-- Time badge -->
        <div v-if="product.preparation_time" class="flex items-center space-x-2">
          <div class="flex items-center bg-success-50 text-success-700 px-3 py-1 rounded-full text-xs font-semibold">
            ⏱️ {{ product.preparation_time }} min
          </div>
        </div>
        <div v-else class="flex items-center bg-burger-golden/10 text-burger-golden px-3 py-1 rounded-full text-xs font-semibold">
          ⚡ Rápido
        </div>

        <!-- Quantity controls or Add button -->
        <div class="flex items-center space-x-3">
          <!-- Quantity in cart indicator -->
          <div v-if="itemInCart && itemInCart.quantity > 0" class="flex items-center space-x-2 bg-burger-golden/10 rounded-2xl p-2">
            <button 
              @click="decreaseQuantity"
              class="w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-red-50 hover:text-red-600 transition-all duration-200 hover:scale-105"
              :disabled="!product.is_available"
            >
              <MinusIcon class="w-4 h-4" />
            </button>
            <div class="bg-white rounded-lg px-3 py-1 min-w-[2rem] text-center">
              <span class="text-burger-meat font-bold">{{ itemInCart.quantity }}</span>
            </div>
            <button 
              @click="increaseQuantity"
              class="w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-green-50 hover:text-green-600 transition-all duration-200 hover:scale-105"
              :disabled="!product.is_available"
            >
              <PlusIcon class="w-4 h-4" />
            </button>
          </div>

          <!-- Add to cart button -->
          <button 
            v-else
            @click="addToCart"
            class="bg-gradient-to-r from-burger-meat to-burger-golden hover:from-burger-meat/90 hover:to-burger-golden/90 text-white font-bold py-3 px-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            :disabled="!product.is_available"
          >
            <PlusIcon class="w-4 h-4" />
            <span v-if="product.customizable">🎛️ Personalizar</span>
            <span v-else>😋 Agregar</span>
          </button>
        </div>
      </div>

      <!-- Additional info -->
      <div v-if="product.ingredients || product.allergens" class="mt-4 pt-4 border-t border-gray-200">
        <!-- Ingredients -->
        <div v-if="product.ingredients" class="mb-2">
          <button 
            @click="showIngredients = !showIngredients"
            class="text-xs text-gray-500 hover:text-gray-700 flex items-center"
          >
            <span>Ingredientes</span>
            <ChevronDownIcon 
              class="w-3 h-3 ml-1 transform transition-transform"
              :class="{ 'rotate-180': showIngredients }"
            />
          </button>
          <div v-if="showIngredients" class="mt-1 text-xs text-gray-600">
            {{ formatIngredients(product.ingredients) }}
          </div>
        </div>

        <!-- Allergens -->
        <div v-if="product.allergens" class="text-xs text-orange-600">
          <span class="font-medium">Alérgenos:</span> {{ formatAllergens(product.allergens) }}
        </div>
      </div>
    </div>

    <!-- Customization modal -->
    <CustomizationModal 
      v-if="showCustomization"
      :product="product"
      @close="showCustomization = false"
      @add-to-cart="handleCustomizedAddToCart"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useCartStore } from '@/stores/cart'
import { toast } from '@/composables/useToast'
import {
  PhotoIcon,
  StarIcon,
  PlusIcon,
  MinusIcon,
  ChevronDownIcon
} from '@heroicons/vue/24/outline'
import CustomizationModal from './CustomizationModal.vue'

// Props
const props = defineProps({
  product: {
    type: Object,
    required: true
  }
})

// Emits
const emit = defineEmits(['add-to-cart'])

// Store
const cartStore = useCartStore()

// State
const showIngredients = ref(false)
const showCustomization = ref(false)

// Computed
const itemInCart = computed(() => {
  return cartStore.getItemById(props.product.id)
})

// Methods
const formatPrice = (price) => {
  return new Intl.NumberFormat('es-CL', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price)
}

const formatIngredients = (ingredients) => {
  try {
    const parsed = typeof ingredients === 'string' ? JSON.parse(ingredients) : ingredients
    return Array.isArray(parsed) ? parsed.join(', ') : ingredients
  } catch {
    return ingredients
  }
}

const formatAllergens = (allergens) => {
  try {
    const parsed = typeof allergens === 'string' ? JSON.parse(allergens) : allergens
    return Array.isArray(parsed) ? parsed.join(', ') : allergens
  } catch {
    return allergens
  }
}

const addToCart = () => {
  // Check if product is customizable
  if (props.product.customizable) {
    showCustomization.value = true
    return
  }

  // Add without customizations
  emit('add-to-cart', props.product, 1)
}

const handleCustomizedAddToCart = (product, quantity, customizations) => {
  emit('add-to-cart', product, quantity, customizations)
  showCustomization.value = false
  
  // Show customized toast
  const hasExtras = customizations.extras && customizations.extras.length > 0
  const message = hasExtras ? 
    `${product.name} personalizada con ${customizations.extras.length} extra${customizations.extras.length > 1 ? 's' : ''}` :
    `${product.name} personalizada a tu gusto`
  
  toast.success('¡Hamburguesa personalizada agregada!', message)
}

const increaseQuantity = () => {
  emit('add-to-cart', props.product, 1)
}

const decreaseQuantity = () => {
  const currentItem = cartStore.getItemById(props.product.id)
  if (currentItem) {
    const index = cartStore.items.findIndex(item => item.id === props.product.id)
    const newQuantity = currentItem.quantity - 1
    cartStore.updateQuantity(index, newQuantity)
  }
}
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.aspect-w-16 {
  position: relative;
  padding-bottom: calc(12 / 16 * 100%);
}

.aspect-h-12 {
  position: relative;
}

.aspect-w-16 > * {
  position: absolute;
  height: 100%;
  width: 100%;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
}
</style>