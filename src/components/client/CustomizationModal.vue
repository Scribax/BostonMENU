<template>
  <!-- Overlay -->
  <div class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start justify-center p-2 sm:p-4 z-50 animate-fade-in overflow-y-auto">
    <!-- Modal Container -->
    <div class="bg-white rounded-2xl sm:rounded-3xl w-full max-w-lg sm:max-w-2xl my-4 sm:my-8 shadow-2xl animate-slide-up">
      <!-- Header -->
      <div class="bg-gradient-to-r from-burger-meat to-burger-golden text-white p-4 sm:p-6">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
            <div class="text-2xl sm:text-3xl flex-shrink-0">{{ product.emoji }}</div>
            <div class="min-w-0 flex-1">
              <h2 class="text-lg sm:text-xl font-bold truncate">Personaliza tu {{ product.name }}</h2>
              <p class="text-burger-sesame/90 text-xs sm:text-sm">Hazla exactamente como te gusta</p>
            </div>
          </div>
          <button 
            @click="$emit('close')"
            class="p-2 hover:bg-white/20 rounded-full transition-colors duration-200 flex-shrink-0 ml-2"
          >
            <svg class="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>
      </div>

      <!-- Content -->
      <div class="max-h-[60vh] sm:max-h-[50vh] overflow-y-auto">
        <div class="p-4 sm:p-6 space-y-4 sm:space-y-6">
          <!-- Quantity Selector -->
          <div class="bg-restaurant-warm/30 rounded-xl sm:rounded-2xl p-3 sm:p-4">
            <h3 class="text-base sm:text-lg font-bold text-gray-900 mb-3 flex items-center">
              📊 Cantidad
            </h3>
            <div class="flex items-center justify-center space-x-3 sm:space-x-4">
              <button 
                @click="decreaseQuantity"
                class="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-red-50 hover:text-red-600 transition-all duration-200 hover:scale-105"
                :disabled="quantity <= 1"
                :class="{ 'opacity-50 cursor-not-allowed': quantity <= 1 }"
              >
                <svg class="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"></path>
                </svg>
              </button>
              
              <div class="bg-white rounded-xl sm:rounded-2xl px-4 py-2 sm:px-6 sm:py-3 shadow-lg">
                <span class="text-xl sm:text-2xl font-bold text-burger-meat">{{ quantity }}</span>
              </div>
              
              <button 
                @click="increaseQuantity"
                class="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-green-50 hover:text-green-600 transition-all duration-200 hover:scale-105"
                :disabled="quantity >= 10"
                :class="{ 'opacity-50 cursor-not-allowed': quantity >= 10 }"
              >
                <svg class="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                </svg>
              </button>
            </div>
          </div>

          <!-- Ingredients Section -->
          <div v-if="product.ingredients && product.ingredients.length > 0">
            <h3 class="text-base sm:text-lg font-bold text-gray-900 mb-3 flex items-center">
              🍔 Ingredientes
            </h3>
            <p class="text-xs sm:text-sm text-gray-500 mb-3">Puedes quitar ingredientes o cambiar cantidades</p>
            
            <div class="space-y-2 sm:space-y-3">
              <div 
                v-for="ingredient in product.ingredients" 
                :key="ingredient.id"
                class="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 border-2 transition-all duration-200"
                :class="{
                  'border-gray-200': !ingredient.required,
                  'border-burger-golden bg-burger-golden/5': ingredient.required,
                  'opacity-50': !customizations.ingredients[ingredient.id]?.included && ingredient.removable
                }"
              >
                <!-- Mobile Layout -->
                <div class="sm:hidden">
                  <div class="flex items-center justify-between mb-2">
                    <div class="flex items-center space-x-2">
                      <div class="text-xl">{{ ingredient.emoji }}</div>
                      <div>
                        <div class="flex items-center space-x-2">
                          <span class="font-semibold text-gray-900 text-sm">{{ ingredient.name }}</span>
                          <span v-if="ingredient.required" class="px-1.5 py-0.5 bg-burger-golden text-white text-xs rounded-full font-semibold">
                            Requerido
                          </span>
                        </div>
                        <p class="text-xs text-gray-600 capitalize">{{ ingredient.category }}</p>
                      </div>
                    </div>
                    
                    <!-- Mobile toggle -->
                    <label v-if="ingredient.removable" class="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        :checked="customizations.ingredients[ingredient.id]?.included !== false"
                        @change="toggleIngredient(ingredient.id)"
                        class="sr-only"
                      >
                      <div class="w-10 h-5 bg-gray-200 rounded-full transition-colors duration-200" :class="{
                        'bg-success-500': customizations.ingredients[ingredient.id]?.included !== false,
                        'bg-gray-300': customizations.ingredients[ingredient.id]?.included === false
                      }">
                        <div class="w-4 h-4 bg-white rounded-full shadow-md transform transition-transform duration-200" :class="{
                          'translate-x-5': customizations.ingredients[ingredient.id]?.included !== false,
                          'translate-x-0.5': customizations.ingredients[ingredient.id]?.included === false
                        }"></div>
                      </div>
                    </label>
                  </div>
                  
                  <!-- Mobile quantity controls -->
                  <div v-if="ingredient.maxQuantity && ingredient.maxQuantity > 1" class="flex items-center justify-center space-x-2 mt-2">
                    <button 
                      @click="decreaseIngredientQuantity(ingredient.id)"
                      class="w-7 h-7 rounded-full bg-gray-100 hover:bg-red-100 hover:text-red-600 flex items-center justify-center transition-colors duration-200"
                      :disabled="!customizations.ingredients[ingredient.id]?.included || (customizations.ingredients[ingredient.id]?.quantity || ingredient.quantity || 1) <= 1"
                    >
                      <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"></path>
                      </svg>
                    </button>
                    
                    <span class="w-8 text-center font-semibold text-sm">
                      {{ customizations.ingredients[ingredient.id]?.quantity || ingredient.quantity || 1 }}
                    </span>
                    
                    <button 
                      @click="increaseIngredientQuantity(ingredient.id)"
                      class="w-7 h-7 rounded-full bg-gray-100 hover:bg-green-100 hover:text-green-600 flex items-center justify-center transition-colors duration-200"
                      :disabled="!customizations.ingredients[ingredient.id]?.included || (customizations.ingredients[ingredient.id]?.quantity || ingredient.quantity || 1) >= ingredient.maxQuantity"
                    >
                      <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                      </svg>
                    </button>
                  </div>
                </div>
                
                <!-- Desktop Layout -->
                <div class="hidden sm:flex sm:items-center sm:justify-between">
                  <!-- Ingredient Info -->
                  <div class="flex items-center space-x-3 flex-1">
                    <div class="text-2xl">{{ ingredient.emoji }}</div>
                    <div class="flex-1">
                      <div class="flex items-center space-x-2">
                        <span class="font-semibold text-gray-900">{{ ingredient.name }}</span>
                        <span v-if="ingredient.required" class="px-2 py-0.5 bg-burger-golden text-white text-xs rounded-full font-semibold">
                          Requerido
                        </span>
                      </div>
                      <p class="text-sm text-gray-600 capitalize">{{ ingredient.category }}</p>
                    </div>
                  </div>

                  <!-- Desktop Controls -->
                  <div class="flex items-center space-x-3">
                    <!-- Quantity controls -->
                    <div v-if="ingredient.maxQuantity && ingredient.maxQuantity > 1" class="flex items-center space-x-2">
                      <button 
                        @click="decreaseIngredientQuantity(ingredient.id)"
                        class="w-8 h-8 rounded-full bg-gray-100 hover:bg-red-100 hover:text-red-600 flex items-center justify-center transition-colors duration-200"
                        :disabled="!customizations.ingredients[ingredient.id]?.included || (customizations.ingredients[ingredient.id]?.quantity || ingredient.quantity || 1) <= 1"
                      >
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"></path>
                        </svg>
                      </button>
                      
                      <span class="w-8 text-center font-semibold">
                        {{ customizations.ingredients[ingredient.id]?.quantity || ingredient.quantity || 1 }}
                      </span>
                      
                      <button 
                        @click="increaseIngredientQuantity(ingredient.id)"
                        class="w-8 h-8 rounded-full bg-gray-100 hover:bg-green-100 hover:text-green-600 flex items-center justify-center transition-colors duration-200"
                        :disabled="!customizations.ingredients[ingredient.id]?.included || (customizations.ingredients[ingredient.id]?.quantity || ingredient.quantity || 1) >= ingredient.maxQuantity"
                      >
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                        </svg>
                      </button>
                    </div>

                    <!-- Desktop toggle -->
                    <label v-if="ingredient.removable" class="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        :checked="customizations.ingredients[ingredient.id]?.included !== false"
                        @change="toggleIngredient(ingredient.id)"
                        class="sr-only"
                      >
                      <div class="w-12 h-6 bg-gray-200 rounded-full transition-colors duration-200" :class="{
                        'bg-success-500': customizations.ingredients[ingredient.id]?.included !== false,
                        'bg-gray-300': customizations.ingredients[ingredient.id]?.included === false
                      }">
                        <div class="w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-200" :class="{
                          'translate-x-6': customizations.ingredients[ingredient.id]?.included !== false,
                          'translate-x-0.5': customizations.ingredients[ingredient.id]?.included === false
                        }"></div>
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Extras Section -->
          <div v-if="product.extras && product.extras.length > 0">
            <h3 class="text-base sm:text-lg font-bold text-gray-900 mb-3 flex items-center">
              ✨ Extras
            </h3>
            <p class="text-xs sm:text-sm text-gray-500 mb-3">Agrega ingredientes extra por un costo adicional</p>
            
            <div class="space-y-2 sm:space-y-3">
              <div 
                v-for="extra in product.extras" 
                :key="extra.id"
                class="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 border-2 transition-all duration-200 cursor-pointer hover:border-burger-golden"
                :class="{
                  'border-burger-golden bg-burger-golden/5': customizations.extras[extra.id],
                  'border-gray-200': !customizations.extras[extra.id]
                }"
                @click="toggleExtra(extra.id)"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center space-x-2 sm:space-x-3 flex-1">
                    <div class="text-lg sm:text-xl">{{ extra.emoji }}</div>
                    <div class="flex-1">
                      <div class="font-semibold text-gray-900 text-sm sm:text-base">{{ extra.name }}</div>
                      <div class="text-xs sm:text-sm text-gray-600 capitalize">{{ extra.category }}</div>
                    </div>
                  </div>
                  
                  <div class="flex items-center space-x-2 sm:space-x-3">
                    <span class="font-bold text-burger-golden text-sm sm:text-base">+${{ formatPrice(extra.price) }}</span>
                    <div class="w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center transition-colors duration-200" :class="{
                      'border-burger-golden bg-burger-golden': customizations.extras[extra.id],
                      'border-gray-300': !customizations.extras[extra.id]
                    }">
                      <svg v-if="customizations.extras[extra.id]" class="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Special Instructions -->
          <div>
            <h3 class="text-base sm:text-lg font-bold text-gray-900 mb-3 flex items-center">
              📝 Notas especiales
            </h3>
            <textarea 
              v-model="customizations.notes"
              placeholder="Ej: 'Sin cebolla', 'Extra salsa', 'Bien cocida'..."
              class="w-full p-3 sm:p-4 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:border-burger-golden focus:outline-none resize-none transition-colors duration-200 text-sm sm:text-base"
              rows="2"
            ></textarea>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="bg-gray-50 p-4 sm:px-6 sm:py-4 border-t border-gray-200">
        <!-- Price summary - Mobile first design -->
        <div class="mb-4">
          <div class="flex justify-between items-start mb-2">
            <div>
              <p class="text-xs sm:text-sm text-gray-600">Total por {{ quantity }} unidad{{ quantity > 1 ? 'es' : '' }}</p>
              <p class="text-xl sm:text-2xl font-bold text-burger-meat">${{ formatPrice(totalPrice) }}</p>
            </div>
            
            <div class="text-right text-xs sm:text-sm">
              <p class="text-gray-600">Base: ${{ formatPrice(product.price) }}</p>
              <p v-if="extrasPrice > 0" class="text-burger-golden font-semibold">+Extras: ${{ formatPrice(extrasPrice) }}</p>
            </div>
          </div>
        </div>
        
        <!-- Action buttons -->
        <div class="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
          <button 
            @click="$emit('close')"
            class="w-full sm:flex-1 px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-xl transition-colors duration-200"
          >
            Cancelar
          </button>
          <button 
            @click="handleAddToCart"
            class="w-full sm:flex-2 px-6 sm:px-8 py-3 bg-gradient-to-r from-burger-meat to-burger-golden hover:from-burger-meat/90 hover:to-burger-golden/90 text-white font-bold rounded-xl transition-all duration-200 transform hover:scale-[1.02] shadow-lg"
          >
            😋 Agregar al carrito
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

// Props
const props = defineProps({
  product: {
    type: Object,
    required: true
  },
  editMode: {
    type: Boolean,
    default: false
  },
  existingCustomizations: {
    type: Object,
    default: () => ({})
  }
})

// Emits
const emit = defineEmits(['close', 'add-to-cart'])

// State
const quantity = ref(1)
const customizations = ref({
  ingredients: {},
  extras: {},
  notes: ''
})

// Computed
const extrasPrice = computed(() => {
  let price = 0
  if (props.product.extras) {
    props.product.extras.forEach(extra => {
      if (customizations.value.extras[extra.id]) {
        price += extra.price
      }
    })
  }
  
  // Add price for extra ingredients
  if (props.product.ingredients) {
    props.product.ingredients.forEach(ingredient => {
      const customIngredient = customizations.value.ingredients[ingredient.id]
      if (customIngredient && customIngredient.quantity > (ingredient.quantity || 1) && ingredient.pricePerExtra) {
        const extraQuantity = customIngredient.quantity - (ingredient.quantity || 1)
        price += extraQuantity * ingredient.pricePerExtra
      }
    })
  }
  
  return price
})

const totalPrice = computed(() => {
  return (props.product.price + extrasPrice.value) * quantity.value
})

// Methods
const formatPrice = (price) => {
  return new Intl.NumberFormat('es-CL', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price)
}

const increaseQuantity = () => {
  if (quantity.value < 10) {
    quantity.value++
  }
}

const decreaseQuantity = () => {
  if (quantity.value > 1) {
    quantity.value--
  }
}

const toggleIngredient = (ingredientId) => {
  if (!customizations.value.ingredients[ingredientId]) {
    customizations.value.ingredients[ingredientId] = { included: true, quantity: 1 }
  }
  customizations.value.ingredients[ingredientId].included = !customizations.value.ingredients[ingredientId].included
}

const increaseIngredientQuantity = (ingredientId) => {
  const ingredient = props.product.ingredients.find(i => i.id === ingredientId)
  if (!customizations.value.ingredients[ingredientId]) {
    customizations.value.ingredients[ingredientId] = { 
      included: true, 
      quantity: ingredient.quantity || 1 
    }
  }
  
  const current = customizations.value.ingredients[ingredientId].quantity
  if (current < ingredient.maxQuantity) {
    customizations.value.ingredients[ingredientId].quantity++
  }
}

const decreaseIngredientQuantity = (ingredientId) => {
  const ingredient = props.product.ingredients.find(i => i.id === ingredientId)
  if (!customizations.value.ingredients[ingredientId]) {
    customizations.value.ingredients[ingredientId] = { 
      included: true, 
      quantity: ingredient.quantity || 1 
    }
  }
  
  const current = customizations.value.ingredients[ingredientId].quantity
  if (current > 1) {
    customizations.value.ingredients[ingredientId].quantity--
  }
}

const toggleExtra = (extraId) => {
  customizations.value.extras[extraId] = !customizations.value.extras[extraId]
}

const handleAddToCart = () => {
  // Build final customizations object
  const finalCustomizations = {
    ingredients: {},
    extras: [],
    notes: customizations.value.notes
  }
  
  // Process ingredients
  if (props.product.ingredients) {
    props.product.ingredients.forEach(ingredient => {
      const customIngredient = customizations.value.ingredients[ingredient.id]
      finalCustomizations.ingredients[ingredient.id] = {
        name: ingredient.name,
        included: customIngredient?.included !== false,
        quantity: customIngredient?.quantity || ingredient.quantity || 1,
        originalQuantity: ingredient.quantity || 1
      }
    })
  }
  
  // Process extras
  if (props.product.extras) {
    props.product.extras.forEach(extra => {
      if (customizations.value.extras[extra.id]) {
        finalCustomizations.extras.push({
          id: extra.id,
          name: extra.name,
          price: extra.price
        })
      }
    })
  }
  
  emit('add-to-cart', props.product, quantity.value, finalCustomizations)
}

// Initialize customizations
const initializeCustomizations = () => {
  // Initialize from existing customizations if in edit mode
  if (props.editMode && props.existingCustomizations) {
    customizations.value = { ...props.existingCustomizations }
    return
  }
  
  // Initialize default state for ingredients
  if (props.product.ingredients) {
    props.product.ingredients.forEach(ingredient => {
      customizations.value.ingredients[ingredient.id] = {
        included: true,
        quantity: ingredient.quantity || 1
      }
    })
  }
  
  // Initialize extras as false
  if (props.product.extras) {
    props.product.extras.forEach(extra => {
      customizations.value.extras[extra.id] = false
    })
  }
}

// Lifecycle
onMounted(() => {
  initializeCustomizations()
})
</script>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { 
    opacity: 0;
    transform: translateY(50px);
  }
  to { 
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fadeIn 0.3s ease-out;
}

.animate-slide-up {
  animation: slideUp 0.3s ease-out;
}

.flex-2 {
  flex: 2;
}
</style>
