<template>
  <div class="delivery-zones-admin">
    <div class="container mx-auto px-4 py-6 max-w-7xl">
      <!-- Navigation breadcrumb -->
      <nav class="mb-6 text-sm">
        <ol class="flex items-center space-x-2 text-gray-600">
          <li>
            <router-link 
              to="/admin/dashboard" 
              class="hover:text-blue-600 transition-colors"
            >
              🏠 Dashboard
            </router-link>
          </li>
          <li class="text-gray-400">/</li>
          <li class="text-gray-900 font-semibold">
            🗺️ Zonas de Entrega
          </li>
        </ol>
      </nav>

      <!-- Loading State -->
      <div v-if="isLoading" class="flex items-center justify-center min-h-96">
        <div class="text-center">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p class="text-gray-600">Cargando configuración de zonas...</p>
        </div>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-xl p-6">
        <div class="flex items-center">
          <div class="text-red-600 text-xl mr-3">⚠️</div>
          <div>
            <h3 class="font-semibold text-red-900">Error al cargar configuración</h3>
            <p class="text-red-700 text-sm mt-1">{{ error }}</p>
            <button 
              @click="loadZonesConfiguration"
              class="mt-3 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm"
            >
              🔄 Reintentar
            </button>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div v-else>
        <!-- Help Info -->
        <div class="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
          <div class="flex items-start">
            <div class="text-blue-600 text-lg mr-3 mt-0.5">💡</div>
            <div class="text-blue-900">
              <h4 class="font-semibold mb-1">¿Cómo usar esta herramienta?</h4>
              <ul class="text-sm space-y-1 text-blue-800">
                <li>• <strong>Arrastra el marcador rojo</strong> para cambiar la ubicación de tu local</li>
                <li>• <strong>Ajusta los radios</strong> de las zonas usando los controles del panel derecho</li>
                <li>• <strong>Configura costos y tiempos</strong> para cada zona de entrega</li>
                <li>• <strong>Oculta/muestra zonas</strong> para ver mejor el mapa</li>
                <li>• <strong>Guarda los cambios</strong> para aplicarlos al sistema de pedidos</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Map Component -->
        <DeliveryZonesMap
          :initial-location="restaurantLocation"
          :initial-zones="deliveryZones"
          @location-updated="handleLocationUpdate"
          @zones-updated="handleZonesUpdate"
        />

        <!-- Actions Footer -->
        <div class="mt-6 p-4 bg-gray-50 rounded-xl">
          <div class="flex items-center justify-between">
            <div class="text-sm text-gray-600">
              <p>💾 Los cambios se guardan automáticamente al hacer clic en los botones "Guardar"</p>
              <p class="text-xs text-gray-500 mt-1">
                Última actualización: {{ lastUpdated ? formatDate(lastUpdated) : 'Nunca' }}
              </p>
            </div>
            
            <div class="flex space-x-3">
              <router-link
                to="/admin/dashboard"
                class="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg transition-colors text-sm"
              >
                ← Volver al Dashboard
              </router-link>
              
              <button
                @click="exportConfiguration"
                :disabled="isExporting"
                class="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg transition-colors text-sm flex items-center"
              >
                <span v-if="isExporting">🔄 Exportando...</span>
                <span v-else>📊 Exportar Configuración</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import DeliveryZonesMap from '@/components/admin/DeliveryZonesMap.vue'
import { toast } from '@/composables/useToast'

// State
const isLoading = ref(true)
const isExporting = ref(false)
const error = ref(null)
const lastUpdated = ref(null)

const restaurantLocation = ref({
  name: 'OrderFlow Burger House',
  address: 'Av. Hipólito Yrigoyen 1850, M5602 San Rafael, Mendoza, Argentina',
  latitude: -34.6158,
  longitude: -68.3307
})

const deliveryZones = ref([
  {
    id: 1,
    name: 'Centro (0-2km)',
    radius_km: 2.0,
    delivery_cost: 2000,
    free_delivery_minimum: 8000,
    free_delivery_enabled: 1,
    estimated_time_min: 20,
    estimated_time_max: 30,
    is_active: 1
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
    is_active: 1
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
    is_active: 1
  }
])

// Methods
const loadZonesConfiguration = async () => {
  isLoading.value = true
  error.value = null
  
  try {
    console.log('🔄 Cargando configuración de zonas...')
    
    // Load restaurant location
    const locationResponse = await fetch('http://localhost:3001/api/admin/restaurant')
    if (!locationResponse.ok) {
      throw new Error(`Error ${locationResponse.status}: ${locationResponse.statusText}`)
    }
    const locationData = await locationResponse.json()
    
    if (locationData.success && locationData.data) {
      restaurantLocation.value = {
        name: locationData.data.name || 'OrderFlow Burger House',
        address: locationData.data.address || 'Av. San Martín 123, San Rafael, Mendoza, Argentina',
        latitude: locationData.data.latitude || -34.6177,
        longitude: locationData.data.longitude || -68.3301
      }
      console.log('📍 Ubicación del local cargada:', restaurantLocation.value)
    }

    // Load delivery zones
    const zonesResponse = await fetch('http://localhost:3001/api/admin/delivery-zones')
    if (!zonesResponse.ok) {
      throw new Error(`Error ${zonesResponse.status}: ${zonesResponse.statusText}`)
    }
    const zonesData = await zonesResponse.json()
    
    if (zonesData.success && zonesData.data) {
      console.log('🐛 DEBUG - Datos del backend:', zonesData.data)
      
      deliveryZones.value = zonesData.data.map(zone => {
        const mappedZone = {
          ...zone,
          visible: zone.is_active === 1,
          free_delivery_enabled: zone.free_delivery_enabled !== undefined ? zone.free_delivery_enabled : 1
        }
        console.log(`🐛 DEBUG - Zona ${zone.id}: free_delivery_enabled = ${zone.free_delivery_enabled} -> ${mappedZone.free_delivery_enabled}`)
        return mappedZone
      })
      
      console.log('🎯 Zonas de entrega cargadas:', deliveryZones.value.length)
      console.log('🐛 DEBUG - Zonas finales:', deliveryZones.value)
    }

    lastUpdated.value = new Date()
    
  } catch (err) {
    console.error('❌ Error loading zones configuration:', err)
    error.value = err.message || 'Error desconocido al cargar la configuración'
    toast.error('Error', 'No se pudo cargar la configuración de zonas')
  } finally {
    isLoading.value = false
  }
}

const handleLocationUpdate = async (updatedLocation) => {
  try {
    console.log('📍 Actualizando ubicación del local:', updatedLocation)
    
    const response = await fetch('http://localhost:3001/api/admin/restaurant', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updatedLocation)
    })

    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()
    
    if (data.success) {
      restaurantLocation.value = updatedLocation
      lastUpdated.value = new Date()
      console.log('✅ Ubicación del local actualizada correctamente')
    } else {
      throw new Error(data.message || 'Error al actualizar ubicación')
    }
    
  } catch (err) {
    console.error('❌ Error updating location:', err)
    toast.error('Error', 'No se pudo actualizar la ubicación del local')
  }
}

const handleZonesUpdate = async (updatedZones) => {
  try {
    console.log('🎯 Actualizando zonas de entrega:', updatedZones)
    
    const response = await fetch('http://localhost:3001/api/admin/delivery-zones', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ zones: updatedZones })
    })

    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()
    
    if (data.success) {
      deliveryZones.value = updatedZones.map(zone => ({
        ...zone,
        visible: zone.is_active === 1,
        free_delivery_enabled: zone.free_delivery_enabled !== undefined ? zone.free_delivery_enabled : 1
      }))
      lastUpdated.value = new Date()
      console.log('✅ Zonas de entrega actualizadas correctamente')
    } else {
      throw new Error(data.message || 'Error al actualizar zonas')
    }
    
  } catch (err) {
    console.error('❌ Error updating zones:', err)
    toast.error('Error', 'No se pudieron actualizar las zonas de entrega')
  }
}

const exportConfiguration = async () => {
  isExporting.value = true
  
  try {
    const config = {
      restaurant: restaurantLocation.value,
      zones: deliveryZones.value,
      exportDate: new Date().toISOString(),
      exportBy: 'OrderFlow Admin Panel'
    }
    
    const dataStr = JSON.stringify(config, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    
    const link = document.createElement('a')
    link.href = url
    link.download = `orderflow-delivery-zones-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    URL.revokeObjectURL(url)
    
    toast.success('Exportado', 'Configuración exportada correctamente')
    
  } catch (err) {
    console.error('❌ Error exporting configuration:', err)
    toast.error('Error', 'No se pudo exportar la configuración')
  } finally {
    isExporting.value = false
  }
}

const formatDate = (date) => {
  return new Intl.DateTimeFormat('es-AR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

// Lifecycle
onMounted(() => {
  loadZonesConfiguration()
})
</script>

<style scoped>
.delivery-zones-admin {
  @apply min-h-screen bg-gray-50;
}
</style>