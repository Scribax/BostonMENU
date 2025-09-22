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

    <!-- Suggestions dropdown -->
    <div
      v-if="showSuggestions && suggestions.length > 0"
      class="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 mt-1 max-h-64 overflow-y-auto"
    >
      <div
        v-for="(suggestion, index) in suggestions"
        :key="suggestion.place_id"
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
              {{ suggestion.structured_formatting?.main_text || suggestion.description }}
            </div>
            <div class="text-xs text-gray-600">
              {{ suggestion.structured_formatting?.secondary_text || suggestion.description }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Error message -->
    <div v-if="error" class="mt-1 text-xs text-red-600 flex items-center space-x-1">
      <ExclamationTriangleIcon class="w-4 h-4" />
      <span>{{ error }}</span>
    </div>

    <!-- Fallback message when API is not available -->
    <div v-if="!apiLoaded" class="mt-1 text-xs text-gray-500 flex items-center space-x-1">
      <InformationCircleIcon class="w-4 h-4" />
      <span>Escribe tu dirección manualmente</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, watch } from 'vue'
import { Loader } from '@googlemaps/js-api-loader'
import { 
  MapPinIcon, 
  XMarkIcon, 
  ExclamationTriangleIcon,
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
    default: 'AR' // Argentina by default
  },
  city: {
    type: String,
    default: ''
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
const error = ref('')
const apiLoaded = ref(false)

// Google Maps services
let autocompleteService = null
let placesService = null
let geocoder = null

// Debounce timer
let debounceTimer = null

// Watch for prop changes
watch(() => props.modelValue, (newValue) => {
  displayValue.value = newValue || ''
}, { immediate: true })

// Methods
const initializeGoogleMaps = async () => {
  try {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
    
    if (!apiKey || apiKey === 'your_google_maps_api_key_here') {
      console.warn('Google Maps API key not configured. Address autocomplete will work in manual mode.')
      return
    }

    const loader = new Loader({
      apiKey,
      version: 'weekly',
      libraries: ['places']
    })

    await loader.load()
    
    autocompleteService = new google.maps.places.AutocompleteService()
    placesService = new google.maps.places.PlacesService(document.createElement('div'))
    geocoder = new google.maps.Geocoder()
    
    apiLoaded.value = true
    console.log('Google Maps API loaded successfully')
  } catch (error) {
    console.error('Error loading Google Maps API:', error)
    error.value = 'Error al cargar el sistema de direcciones'
  }
}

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
  if (!query || query.length < 3 || !autocompleteService) {
    suggestions.value = []
    showSuggestions.value = false
    return
  }

  loading.value = true
  error.value = ''

  try {
    // Construir query para restringir a San Rafael, Mendoza
    let searchQuery = query
    if (props.city && !query.toLowerCase().includes('san rafael')) {
      searchQuery = `${query}, San Rafael, Mendoza`
    }
    
    const request = {
      input: searchQuery,
      componentRestrictions: { country: props.country },
      types: ['address']
    }

    autocompleteService.getPlacePredictions(request, (predictions, status) => {
      loading.value = false
      
      if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
        // Filtrar solo direcciones de San Rafael, Mendoza
        const filteredPredictions = predictions.filter(prediction => {
          const description = prediction.description.toLowerCase()
          return description.includes('san rafael') && description.includes('mendoza')
        })
        
        suggestions.value = filteredPredictions
        showSuggestions.value = filteredPredictions.length > 0
        highlightedIndex.value = -1
      } else {
        suggestions.value = []
        showSuggestions.value = false
        if (status !== google.maps.places.PlacesServiceStatus.ZERO_RESULTS) {
          error.value = 'Error al buscar direcciones'
        }
      }
    })
  } catch (err) {
    loading.value = false
    error.value = 'Error al buscar direcciones'
    console.error('Error searching addresses:', err)
  }
}

const selectSuggestion = async (suggestion) => {
  displayValue.value = suggestion.description
  emit('update:modelValue', suggestion.description)
  suggestions.value = []
  showSuggestions.value = false
  
  // Get detailed place information
  if (placesService) {
    loading.value = true
    
    const request = {
      placeId: suggestion.place_id,
      fields: ['formatted_address', 'geometry', 'address_components', 'name']
    }
    
    placesService.getDetails(request, (place, status) => {
      loading.value = false
      
      if (status === google.maps.places.PlacesServiceStatus.OK && place) {
        const addressData = {
          formatted_address: place.formatted_address,
          place_id: suggestion.place_id,
          geometry: place.geometry,
          components: place.address_components,
          coordinates: {
            lat: place.geometry?.location?.lat(),
            lng: place.geometry?.location?.lng()
          }
        }
        
        emit('place-selected', addressData)
      }
    })
  }
  
  emit('address-changed', suggestion.description)
}

const onFocus = () => {
  if (suggestions.value.length > 0) {
    showSuggestions.value = true
  }
}

const onBlur = () => {
  // Delay hiding suggestions to allow click selection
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

// Lifecycle
onMounted(async () => {
  await initializeGoogleMaps()
})
</script>

<style scoped>
/* Custom scrollbar for suggestions */
.overflow-y-auto::-webkit-scrollbar {
  width: 6px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>