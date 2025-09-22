<template>
  <div class="delivery-zones-map">
    <div class="bg-white rounded-2xl shadow-xl overflow-hidden">
      <!-- Header -->
      <div class="px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
        <h2 class="text-xl font-bold flex items-center">
          🗺️ Configuración de Zonas de Entrega
        </h2>
        <p class="text-blue-100 text-sm mt-1">
          Arrastra el marcador para cambiar ubicación del local y ajusta las zonas visualmente
        </p>
      </div>

      <div class="flex flex-col xl:flex-row gap-6 p-6 h-[calc(100vh-200px)]">
        <!-- Mapa -->
        <div class="flex-1">
          <div class="bg-gray-100 rounded-xl overflow-hidden shadow-inner h-full">
            <div id="zones-map" class="w-full h-full min-h-[500px]"></div>
          </div>
          
          <!-- Controles del mapa -->
          <div class="mt-4 space-y-3">
            <!-- Leyenda -->
            <div class="flex items-center justify-between text-sm text-gray-600">
              <div class="flex items-center space-x-4">
                <span class="flex items-center">
                  <div class="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                  Local del restaurante
                </span>
                <span class="flex items-center">
                  <div class="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                  Zona Centro
                </span>
                <span class="flex items-center">
                  <div class="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                  Zona Intermedia  
                </span>
                <span class="flex items-center">
                  <div class="w-3 h-3 bg-orange-500 rounded-full mr-2"></div>
                  Zona Exterior
                </span>
              </div>
              <div class="flex items-center space-x-2">
                <button 
                  @click="zoomIn"
                  class="px-2 py-1 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors text-sm"
                  title="Acercar"
                >
                  🔍+
                </button>
                <button 
                  @click="zoomOut"
                  class="px-2 py-1 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors text-sm"
                  title="Alejar"
                >
                  🔍-
                </button>
                <button 
                  @click="centerMap"
                  class="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors"
                >
                  📍 Centrar
                </button>
              </div>
            </div>
            
            <!-- Instrucciones interactivas -->
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <h4 class="text-sm font-semibold text-blue-900 mb-2 flex items-center">
                🎮 Controles Interactivos
              </h4>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-blue-800">
                <div class="flex items-center">
                  <span class="font-semibold mr-2">🔴 Marcador:</span>
                  Arrastra para mover el local
                </div>
                <div class="flex items-center">
                  <span class="font-semibold mr-2">⭕ Círculos:</span>
                  Ctrl+Click para ajustar radio
                </div>
                <div class="flex items-center">
                  <span class="font-semibold mr-2">📊 Panel:</span>
                  Edita valores manualmente
                </div>
                <div class="flex items-center">
                  <span class="font-semibold mr-2">🔍 Zoom:</span>
                  Rueda del mouse o botones +/-
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Panel de Configuración -->
        <div class="w-full xl:w-96 flex-shrink-0">
          <div class="space-y-4 max-h-full overflow-y-auto pr-2">
          <!-- Ubicación del Local -->
          <div class="bg-gray-50 p-4 rounded-xl">
            <h3 class="font-semibold text-gray-900 mb-3 flex items-center">
              🏪 Ubicación del Local
            </h3>
            
            <div class="space-y-3">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Nombre del local
                </label>
                <input
                  v-model="restaurantData.name"
                  type="text"
                  class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Nombre de tu hamburguería"
                />
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Dirección
                </label>
                <textarea
                  v-model="restaurantData.address"
                  rows="3"
                  class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  placeholder="Dirección completa del local"
                ></textarea>
              </div>

              <div class="grid grid-cols-2 gap-2 text-xs text-gray-600">
                <div>
                  <span class="font-semibold">Lat:</span> 
                  {{ restaurantData.latitude.toFixed(6) }}
                </div>
                <div>
                  <span class="font-semibold">Lng:</span> 
                  {{ restaurantData.longitude.toFixed(6) }}
                </div>
              </div>

              <button
                @click="saveRestaurantLocation"
                :disabled="savingLocation"
                class="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors flex items-center justify-center"
              >
                <span v-if="savingLocation">🔄 Guardando...</span>
                <span v-else>💾 Guardar Ubicación</span>
              </button>
            </div>
          </div>

          <!-- Configuración de Zonas -->
          <div class="bg-gray-50 p-4 rounded-xl">
            <h3 class="font-semibold text-gray-900 mb-3 flex items-center">
              🎯 Configuración de Zonas
            </h3>

            <div class="space-y-4">
              <div 
                v-for="(zone, index) in zones" 
                :key="zone.id"
                class="bg-white p-3 rounded-lg border"
                :style="{ borderLeftColor: getZoneColor(index), borderLeftWidth: '4px' }"
              >
                <div class="flex items-center justify-between mb-2">
                  <span class="font-medium text-sm">{{ zone.name }}</span>
                  <button
                    @click="toggleZoneVisibility(zone.id)"
                    :class="[
                      'text-xs px-2 py-1 rounded',
                      zone.visible ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    ]"
                  >
                    {{ zone.visible ? '👁️ Visible' : '👁️‍🗨️ Oculta' }}
                  </button>
                </div>

                <div class="space-y-2">
                  <div>
                    <label class="text-xs text-gray-600">Radio (km)</label>
                    <input
                      v-model.number="zone.radius_km"
                      @input="updateZoneCircle(zone)"
                      type="number"
                      step="0.1"
                      min="0.1"
                      max="20"
                      class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label class="text-xs text-gray-600">Costo delivery ($)</label>
                    <input
                      v-model.number="zone.delivery_cost"
                      type="number"
                      min="0"
                      step="100"
                      class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <div class="flex items-center justify-between mb-2">
                      <label class="text-xs text-gray-600">Delivery Gratis</label>
                      <button
                        @click="toggleFreeDelivery(zone)"
                        :class="[
                          'relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
                          zone.free_delivery_enabled ? 'bg-green-600' : 'bg-gray-200'
                        ]"
                      >
                        <span
                          :class="[
                            zone.free_delivery_enabled ? 'translate-x-6' : 'translate-x-1',
                            'inline-block h-4 w-4 transform rounded-full bg-white transition'
                          ]"
                        ></span>
                      </button>
                    </div>
                    <div v-if="zone.free_delivery_enabled" class="space-y-2">
                      <label class="text-xs text-gray-600">Gratis desde ($)</label>
                      <input
                        v-model.number="zone.free_delivery_minimum"
                        type="number"
                        min="0"
                        step="500"
                        class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Ej: 8000"
                      />
                      <p class="text-xs text-green-600">
                        ✨ Los pedidos de ${{ zone.free_delivery_minimum }} o más tendrán delivery gratis
                      </p>
                    </div>
                    <div v-else>
                      <p class="text-xs text-gray-500 italic">
                        🚫 Delivery gratis desactivado - Los clientes siempre pagarán ${{ zone.delivery_cost }}
                      </p>
                    </div>
                  </div>

                  <div class="grid grid-cols-2 gap-2">
                    <div>
                      <label class="text-xs text-gray-600">Tiempo mín</label>
                      <input
                        v-model.number="zone.estimated_time_min"
                        type="number"
                        min="5"
                        max="120"
                        class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label class="text-xs text-gray-600">Tiempo máx</label>
                      <input
                        v-model.number="zone.estimated_time_max"
                        type="number"
                        min="10"
                        max="180"
                        class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <button
                @click="saveAllZones"
                :disabled="savingZones"
                class="w-full px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg transition-colors flex items-center justify-center"
              >
                <span v-if="savingZones">🔄 Guardando...</span>
                <span v-else>💾 Guardar Todas las Zonas</span>
              </button>
            </div>
          </div>

          <!-- Estadísticas -->
          <div class="bg-blue-50 p-4 rounded-xl">
            <h3 class="font-semibold text-blue-900 mb-2 flex items-center">
              📊 Estadísticas
            </h3>
            <div class="space-y-2 text-sm">
              <div class="flex justify-between">
                <span class="text-blue-700">Área total:</span>
                <span class="font-semibold">{{ totalCoverageArea }} km²</span>
              </div>
              <div class="flex justify-between">
                <span class="text-blue-700">Radio máximo:</span>
                <span class="font-semibold">{{ maxRadius }} km</span>
              </div>
              <div class="flex justify-between">
                <span class="text-blue-700">Zonas activas:</span>
                <span class="font-semibold">{{ activeZonesCount }}</span>
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, nextTick } from 'vue'
import L from 'leaflet'
import { toast } from '@/composables/useToast'

// Props
const props = defineProps({
  initialLocation: {
    type: Object,
    default: () => ({
      name: 'OrderFlow Burger House',
      address: 'Av. Hipólito Yrigoyen 1850, M5602 San Rafael, Mendoza, Argentina',
      latitude: -34.6158,
      longitude: -68.3307
    })
  },
  initialZones: {
    type: Array,
    default: () => [
      {
        id: 1,
        name: 'Centro (0-2km)',
        radius_km: 2.0,
        delivery_cost: 2000,
        free_delivery_minimum: 8000,
        free_delivery_enabled: 1,
        estimated_time_min: 20,
        estimated_time_max: 30,
        visible: true
      },
      {
        id: 2,
        name: 'Zona Intermedia (2-5km)',
        radius_km: 5.0,
        delivery_cost: 3500,
        free_delivery_minimum: 12000,
        free_delivery_enabled: 1,
        estimated_time_min: 30,
        estimated_time_max: 45,
        visible: true
      },
      {
        id: 3,
        name: 'Zona Exterior (5-8km)',
        radius_km: 8.0,
        delivery_cost: 5000,
        free_delivery_minimum: 15000,
        free_delivery_enabled: 1,
        estimated_time_min: 45,
        estimated_time_max: 60,
        visible: true
      }
    ]
  }
})

// Emits
const emit = defineEmits(['location-updated', 'zones-updated'])

// State
const map = ref(null)
const restaurantMarker = ref(null)
const zoneCircles = ref([])
const savingLocation = ref(false)
const savingZones = ref(false)

const restaurantData = ref({
  name: props.initialLocation.name,
  address: props.initialLocation.address,
  latitude: props.initialLocation.latitude,
  longitude: props.initialLocation.longitude
})

const zones = ref(props.initialZones.map(zone => ({
  ...zone,
  visible: true,
  free_delivery_enabled: zone.free_delivery_enabled !== undefined ? zone.free_delivery_enabled : 1
})))

// Computed
const totalCoverageArea = computed(() => {
  const maxZone = zones.value.reduce((max, zone) => 
    zone.radius_km > max ? zone.radius_km : max, 0)
  return Math.round(Math.PI * maxZone * maxZone * 100) / 100
})

const maxRadius = computed(() => {
  return Math.max(...zones.value.map(z => z.radius_km))
})

const activeZonesCount = computed(() => {
  return zones.value.filter(z => z.visible).length
})

// Zone colors
const zoneColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

const getZoneColor = (index) => {
  return zoneColors[index % zoneColors.length]
}

// Methods
const initializeMap = async () => {
  await nextTick()
  
  // Fix Leaflet default markers
  delete L.Icon.Default.prototype._getIconUrl
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  })
  
  // Create map centered on San Rafael, Mendoza
  map.value = L.map('zones-map', {
    zoomControl: false, // Remove zoom buttons
    scrollWheelZoom: true,
    doubleClickZoom: true,
    touchZoom: true,
    boxZoom: true,
    keyboard: true
  }).setView([
    restaurantData.value.latitude,
    restaurantData.value.longitude
  ], 13)

  // Add OpenStreetMap tiles (FREE!)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 18
  }).addTo(map.value)

  // Add restaurant marker (draggable)
  const redIcon = L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      background-color: #dc2626;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    "></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10]
  })

  restaurantMarker.value = L.marker([
    restaurantData.value.latitude,
    restaurantData.value.longitude
  ], { 
    draggable: true,
    icon: redIcon
  }).addTo(map.value)

  restaurantMarker.value.bindPopup(`
    <div class="text-center">
      <strong>🏪 ${restaurantData.value.name}</strong><br>
      <small>${restaurantData.value.address}</small><br>
      <em class="text-xs text-gray-500">Arrastra para cambiar ubicación</em>
    </div>
  `)

  // Handle marker drag
  restaurantMarker.value.on('dragend', (e) => {
    const position = e.target.getLatLng()
    restaurantData.value.latitude = position.lat
    restaurantData.value.longitude = position.lng
    updateZoneCircles()
  })

  // Create zone circles
  createZoneCircles()
  
  console.log('🗺️ Mapa inicializado correctamente')
}

const createZoneCircles = () => {
  // Clear existing circles
  zoneCircles.value.forEach(circle => {
    map.value.removeLayer(circle)
  })
  zoneCircles.value = []

  // Create new circles for each zone
  zones.value.forEach((zone, index) => {
    if (zone.visible) {
      const circle = L.circle([
        restaurantData.value.latitude,
        restaurantData.value.longitude
      ], {
        radius: zone.radius_km * 1000, // Convert km to meters
        color: getZoneColor(index),
        fillColor: getZoneColor(index),
        fillOpacity: 0.15,
        weight: 3,
        interactive: true
      }).addTo(map.value)

      // Enhanced popup with editing instructions
      const freeDeliveryStatus = zone.free_delivery_enabled ? 
        `<span>✨ Gratis desde: <strong>$${zone.free_delivery_minimum}</strong></span><br>` :
        `<span>🚫 Delivery: <strong>Siempre $${zone.delivery_cost}</strong></span><br>`
      
      circle.bindPopup(`
        <div class="text-center p-2">
          <strong style="color: ${getZoneColor(index)}">${zone.name}</strong><br>
          <span>📏 Radio: <strong>${zone.radius_km}km</strong></span><br>
          <span>💰 Costo: <strong>$${zone.delivery_cost}</strong></span><br>
          ${freeDeliveryStatus}
          <span>⏰ Tiempo: <strong>${zone.estimated_time_min}-${zone.estimated_time_max} min</strong></span><br>
          <hr style="margin: 8px 0; border: 1px solid #eee;">
          <small style="color: #666;">
            💡 <strong>Tip:</strong> Usa Ctrl+Click para cambiar el radio<br>
            📝 Edita valores en el panel lateral
          </small>
        </div>
      `)

      // Add interactive features
      circle.zoneId = zone.id
      circle.zoneIndex = index
      
      // Handle Ctrl+Click to resize circle
      circle.on('click', (e) => {
        if (e.originalEvent.ctrlKey) {
          e.preventDefault()
          
          // Calculate distance from center to click point
          const centerLat = restaurantData.value.latitude
          const centerLng = restaurantData.value.longitude
          const clickLat = e.latlng.lat
          const clickLng = e.latlng.lng
          
          // Calculate distance using Haversine formula
          const R = 6371 // Earth's radius in km
          const dLat = (clickLat - centerLat) * Math.PI / 180
          const dLng = (clickLng - centerLng) * Math.PI / 180
          const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                    Math.cos(centerLat * Math.PI / 180) * Math.cos(clickLat * Math.PI / 180) *
                    Math.sin(dLng/2) * Math.sin(dLng/2)
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
          const distance = R * c
          
          // Update zone radius (minimum 0.1km, maximum 20km)
          const newRadius = Math.max(0.1, Math.min(20, Math.round(distance * 10) / 10))
          
          // Find the zone and update it
          const zoneToUpdate = zones.value.find(z => z.id === zone.id)
          if (zoneToUpdate) {
            zoneToUpdate.radius_km = newRadius
            
            // Update the circle
            circle.setRadius(newRadius * 1000)
            
            // Update popup
            const updatedFreeDeliveryStatus = zone.free_delivery_enabled ? 
              `<span>✨ Gratis desde: <strong>$${zone.free_delivery_minimum}</strong></span><br>` :
              `<span>🚫 Delivery: <strong>Siempre $${zone.delivery_cost}</strong></span><br>`
            
            circle.setPopupContent(`
              <div class="text-center p-2">
                <strong style="color: ${getZoneColor(index)}">${zone.name}</strong><br>
                <span>📏 Radio: <strong>${newRadius}km</strong></span><br>
                <span>💰 Costo: <strong>$${zone.delivery_cost}</strong></span><br>
                ${updatedFreeDeliveryStatus}
                <span>⏰ Tiempo: <strong>${zone.estimated_time_min}-${zone.estimated_time_max} min</strong></span><br>
                <hr style="margin: 8px 0; border: 1px solid #eee;">
                <small style="color: #666;">
                  ✅ <strong>Radio actualizado a ${newRadius}km</strong><br>
                  💾 No olvides guardar los cambios
                </small>
              </div>
            `)
            
            // Show toast notification
            toast.success('Radio actualizado', `${zone.name}: ${newRadius}km`)
          }
        }
      })
      
      // Change cursor on hover
      circle.on('mouseover', () => {
        map.value.getContainer().style.cursor = 'pointer'
      })
      
      circle.on('mouseout', () => {
        map.value.getContainer().style.cursor = ''
      })

      zoneCircles.value.push(circle)
    }
  })
}

const updateZoneCircles = () => {
  zoneCircles.value.forEach((circle, index) => {
    const zone = zones.value.filter(z => z.visible)[index]
    if (zone && circle) {
      circle.setLatLng([restaurantData.value.latitude, restaurantData.value.longitude])
      circle.setRadius(zone.radius_km * 1000)
    }
  })
}

const updateZoneCircle = (updatedZone) => {
  createZoneCircles()
}

const toggleZoneVisibility = (zoneId) => {
  const zone = zones.value.find(z => z.id === zoneId)
  if (zone) {
    zone.visible = !zone.visible
    createZoneCircles()
  }
}

const toggleFreeDelivery = (zone) => {
  const oldValue = zone.free_delivery_enabled
  zone.free_delivery_enabled = zone.free_delivery_enabled ? 0 : 1
  console.log(`🏛️ Toggle Zona ${zone.id}: ${oldValue} -> ${zone.free_delivery_enabled}`)
  
  // Update circles to reflect new status
  createZoneCircles()
}

const centerMap = () => {
  if (map.value && restaurantMarker.value) {
    map.value.setView([restaurantData.value.latitude, restaurantData.value.longitude], 13)
  }
}

const zoomIn = () => {
  if (map.value) {
    map.value.zoomIn()
  }
}

const zoomOut = () => {
  if (map.value) {
    map.value.zoomOut()
  }
}

const saveRestaurantLocation = async () => {
  savingLocation.value = true
  try {
    // Emit event to parent component
    emit('location-updated', {
      name: restaurantData.value.name,
      address: restaurantData.value.address,
      latitude: restaurantData.value.latitude,
      longitude: restaurantData.value.longitude
    })
    
    toast.success('Ubicación guardada', 'La ubicación del local se ha actualizado correctamente')
  } catch (error) {
    console.error('Error saving location:', error)
    toast.error('Error', 'No se pudo guardar la ubicación')
  } finally {
    savingLocation.value = false
  }
}

const saveAllZones = async () => {
  savingZones.value = true
  try {
    // Prepare data to save
    const zonesToSave = zones.value.map(zone => ({
      id: zone.id,
      name: zone.name,
      radius_km: zone.radius_km,
      delivery_cost: zone.delivery_cost,
      free_delivery_minimum: zone.free_delivery_minimum,
      free_delivery_enabled: zone.free_delivery_enabled !== undefined ? zone.free_delivery_enabled : 0,
      estimated_time_min: zone.estimated_time_min,
      estimated_time_max: zone.estimated_time_max,
      is_active: zone.visible ? 1 : 0
    }))
    
    console.log('💾 Guardando zonas:', zonesToSave)
    
    // Emit event to parent component
    emit('zones-updated', zonesToSave)
    
    toast.success('Zonas guardadas', 'La configuración de zonas se ha actualizado correctamente')
  } catch (error) {
    console.error('Error saving zones:', error)
    toast.error('Error', 'No se pudieron guardar las zonas')
  } finally {
    savingZones.value = false
  }
}

// Keyboard interaction for Ctrl key
const handleKeyDown = (e) => {
  if (e.key === 'Control' && map.value) {
    map.value.getContainer().classList.add('ctrl-mode')
  }
}

const handleKeyUp = (e) => {
  if (e.key === 'Control' && map.value) {
    map.value.getContainer().classList.remove('ctrl-mode')
  }
}

// Lifecycle
onMounted(() => {
  initializeMap()
  
  // Add keyboard event listeners
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)
})

onUnmounted(() => {
  if (map.value) {
    map.value.remove()
  }
  
  // Remove keyboard event listeners
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('keyup', handleKeyUp)
})
</script>

<style scoped>
.delivery-zones-map {
  @apply w-full;
}

/* Custom marker styles */
:deep(.custom-marker) {
  background: transparent !important;
  border: none !important;
}

/* Interactive map cursor styles */
:deep(.leaflet-container) {
  transition: all 0.2s ease;
  border-radius: 12px;
}

/* Hide any remaining zoom controls */
:deep(.leaflet-control-zoom) {
  display: none !important;
}

/* Hide attribution that might be cut off */
:deep(.leaflet-control-attribution) {
  font-size: 10px !important;
  background: rgba(255, 255, 255, 0.8) !important;
  border-radius: 4px !important;
  margin: 4px !important;
}

:deep(.leaflet-container.ctrl-mode) {
  cursor: crosshair !important;
}

/* Enhanced popup styles */
:deep(.leaflet-popup-content) {
  margin: 0 !important;
  border-radius: 8px;
}

:deep(.leaflet-popup-content-wrapper) {
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
}

/* Zone circle hover effects */
:deep(.leaflet-interactive:hover) {
  filter: brightness(1.1);
  transition: filter 0.2s ease;
}

/* Scrollbar styles for panel */
.space-y-4::-webkit-scrollbar {
  width: 6px;
}

.space-y-4::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 3px;
}

.space-y-4::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.space-y-4::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* Responsive grid improvements */
@media (max-width: 1280px) {
  .xl\:flex-row {
    flex-direction: column !important;
  }
  
  .xl\:w-96 {
    width: 100% !important;
  }
}

/* Better spacing for larger panel */
@media (min-width: 1280px) {
  .xl\:w-96 {
    min-width: 24rem; /* 384px - ensures minimum comfortable width */
    max-width: 28rem; /* 448px - prevents it from getting too wide */
  }
}

/* Animation for zone updates */
.zone-update {
  animation: pulse 0.5s ease-in-out;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}
</style>
