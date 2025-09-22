<template>
  <div class="relative">
    <!-- Input field -->
    <div class="form-input-group">
      <div class="form-input-icon">
        <MapPinIcon class="w-5 h-5" />
      </div>
      <input
        ref="addressInput"
        type="text"
        v-model="displayValue"
        @input="onInput"
        @focus="onFocus"
        @blur="onBlur"
        @keydown="onKeyDown"
        class="form-input has-icon"
        :placeholder="placeholder"
        :disabled="disabled"
        autocomplete="off"
      />
      
      <!-- Loading indicator -->
      <div v-if="loading" class="absolute right-3 top-1/2 transform -translate-y-1/2">
        <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-burger-golden"></div>
      </div>
      
      <!-- Clear button -->
      <button
        v-if="displayValue && !loading"
        @click="clearAddress"
        type="button"
        class="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 transition-colors"
      >
        <XMarkIcon class="w-4 h-4" />
      </button>
    </div>

    <!-- Demo suggestions dropdown -->
    <div
      v-if="showSuggestions && suggestions.length > 0"
      class="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 mt-1 max-h-64 overflow-y-auto"
    >
      <div class="px-4 py-2 bg-blue-50 border-b border-blue-200">
        <div class="flex items-center space-x-2 text-blue-700 text-xs">
          <InformationCircleIcon class="w-4 h-4" />
          <span>Sugerencias de demo (configura API key para direcciones reales)</span>
        </div>
      </div>
      
      <div
        v-for="(suggestion, index) in suggestions"
        :key="suggestion.id"
        @click="selectSuggestion(suggestion)"
        @mouseenter="highlightedIndex = index"
        class="px-4 py-3 cursor-pointer transition-colors hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
        :class="{
          'bg-burger-golden/10': highlightedIndex === index
        }"
      >
        <div class="flex items-start space-x-3">
          <div class="flex-shrink-0 mt-1">
            <MapPinIcon class="w-4 h-4 text-gray-400" />
          </div>
          <div class="flex-1">
            <div class="text-sm font-medium text-gray-900">
              {{ suggestion.main_text }}
            </div>
            <div class="text-xs text-gray-600">
              {{ suggestion.secondary_text }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Demo info message -->
    <div class="mt-1 text-xs text-blue-600 flex items-center space-x-1">
      <InformationCircleIcon class="w-4 h-4" />
      <span>Modo demo - Configura Google Places API para direcciones reales</span>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { 
  MapPinIcon, 
  XMarkIcon, 
  InformationCircleIcon 
} from '@heroicons/vue/24/outline'

// Props
const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  placeholder: {
    type: String,
    default: 'Ingresa tu dirección...'
  },
  disabled: {
    type: Boolean,
    default: false
  },
  country: {
    type: String,
    default: 'CL'
  }
})

// Emits
const emit = defineEmits(['update:modelValue', 'place-selected', 'address-changed'])

// State
const addressInput = ref(null)
const displayValue = ref('')
const suggestions = ref([])
const showSuggestions = ref(false)
const highlightedIndex = ref(-1)
const loading = ref(false)

// Demo data for Chilean addresses
const demoAddresses = [
  {
    id: 1,
    main_text: "Av. Providencia 1234",
    secondary_text: "Providencia, Región Metropolitana, Chile",
    full_address: "Av. Providencia 1234, Providencia, Región Metropolitana, Chile",
    coordinates: { lat: -33.4372, lng: -70.6506 }
  },
  {
    id: 2,
    main_text: "Av. Las Condes 5678",
    secondary_text: "Las Condes, Región Metropolitana, Chile",
    full_address: "Av. Las Condes 5678, Las Condes, Región Metropolitana, Chile",
    coordinates: { lat: -33.4150, lng: -70.5475 }
  },
  {
    id: 3,
    main_text: "Av. Irarrázaval 2345",
    secondary_text: "Ñuñoa, Región Metropolitana, Chile",
    full_address: "Av. Irarrázaval 2345, Ñuñoa, Región Metropolitana, Chile",
    coordinates: { lat: -33.4560, lng: -70.6005 }
  },
  {
    id: 4,
    main_text: "Av. Libertador Bernardo O'Higgins 3456",
    secondary_text: "Santiago Centro, Región Metropolitana, Chile",
    full_address: "Av. Libertador Bernardo O'Higgins 3456, Santiago Centro, Región Metropolitana, Chile",
    coordinates: { lat: -33.4450, lng: -70.6500 }
  },
  {
    id: 5,
    main_text: "Av. Vicuña Mackenna 4567",
    secondary_text: "San Joaquín, Región Metropolitana, Chile",
    full_address: "Av. Vicuña Mackenna 4567, San Joaquín, Región Metropolitana, Chile",
    coordinates: { lat: -33.4900, lng: -70.6200 }
  },
  {
    id: 6,
    main_text: "Pedro de Valdivia Norte 567",
    secondary_text: "Providencia, Región Metropolitana, Chile",
    full_address: "Pedro de Valdivia Norte 567, Providencia, Región Metropolitana, Chile",
    coordinates: { lat: -33.4250, lng: -70.6100 }
  },
  {
    id: 7,
    main_text: "Av. Manquehue Sur 890",
    secondary_text: "Las Condes, Región Metropolitana, Chile",
    full_address: "Av. Manquehue Sur 890, Las Condes, Región Metropolitana, Chile",
    coordinates: { lat: -33.4000, lng: -70.5600 }
  },
  {
    id: 8,
    main_text: "Gran Avenida José Miguel Carrera 1234",
    secondary_text: "San Miguel, Región Metropolitana, Chile",
    full_address: "Gran Avenida José Miguel Carrera 1234, San Miguel, Región Metropolitana, Chile",
    coordinates: { lat: -33.4950, lng: -70.6450 }
  }
]

// Debounce timer
let debounceTimer = null

// Watch for prop changes
watch(() => props.modelValue, (newValue) => {
  displayValue.value = newValue || ''
}, { immediate: true })

// Methods
const onInput = (event) => {
  const value = event.target.value
  displayValue.value = value
  emit('update:modelValue', value)
  
  // Clear previous timer
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  
  // Debounce the search
  debounceTimer = setTimeout(() => {
    searchAddresses(value)
  }, 300)
}

const searchAddresses = async (query) => {
  if (!query || query.length < 3) {
    suggestions.value = []
    showSuggestions.value = false
    return
  }

  loading.value = true
  
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500))

  // Filter demo addresses based on query
  const filtered = demoAddresses.filter(address => 
    address.main_text.toLowerCase().includes(query.toLowerCase()) ||
    address.secondary_text.toLowerCase().includes(query.toLowerCase())
  )

  suggestions.value = filtered.slice(0, 5) // Limit to 5 results
  showSuggestions.value = filtered.length > 0
  highlightedIndex.value = -1
  loading.value = false
}

const selectSuggestion = (suggestion) => {
  displayValue.value = suggestion.full_address
  emit('update:modelValue', suggestion.full_address)
  suggestions.value = []
  showSuggestions.value = false
  
  const addressData = {
    formatted_address: suggestion.full_address,
    place_id: `demo_${suggestion.id}`,
    geometry: {
      location: suggestion.coordinates
    },
    coordinates: suggestion.coordinates
  }
  
  emit('place-selected', addressData)
  emit('address-changed', suggestion.full_address)
}

const onFocus = () => {
  if (suggestions.value.length > 0) {
    showSuggestions.value = true
  }
}

const onBlur = () => {
  setTimeout(() => {
    showSuggestions.value = false
  }, 200)
}

const onKeyDown = (event) => {
  if (!showSuggestions.value || suggestions.value.length === 0) return
  
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      highlightedIndex.value = Math.min(
        highlightedIndex.value + 1,
        suggestions.value.length - 1
      )
      break
      
    case 'ArrowUp':
      event.preventDefault()
      highlightedIndex.value = Math.max(highlightedIndex.value - 1, -1)
      break
      
    case 'Enter':
      event.preventDefault()
      if (highlightedIndex.value >= 0) {
        selectSuggestion(suggestions.value[highlightedIndex.value])
      }
      break
      
    case 'Escape':
      suggestions.value = []
      showSuggestions.value = false
      highlightedIndex.value = -1
      break
  }
}

const clearAddress = () => {
  displayValue.value = ''
  emit('update:modelValue', '')
  suggestions.value = []
  showSuggestions.value = false
  emit('address-changed', '')
  addressInput.value?.focus()
}
</script>