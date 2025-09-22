<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">⏰ Horarios de Funcionamiento</h1>
        <p class="mt-2 text-gray-600">
          Configura los horarios de delivery y salón para cada día de la semana.
        </p>
        
        <!-- Estado actual -->
        <div class="mt-4 p-4 bg-white rounded-lg shadow-sm border border-gray-200">
          <div class="flex items-center space-x-4">
            <div class="flex items-center space-x-2">
              <div 
                class="w-3 h-3 rounded-full"
                :class="currentStatus?.delivery?.is_open ? 'bg-green-500' : 'bg-red-500'"
              ></div>
              <span class="text-sm font-medium">
                Delivery: {{ currentStatus?.delivery?.is_open ? '🟢 ABIERTO' : '🔴 CERRADO' }}
              </span>
            </div>
            <div class="flex items-center space-x-2">
              <div 
                class="w-3 h-3 rounded-full"
                :class="currentStatus?.salon?.is_open ? 'bg-green-500' : 'bg-red-500'"
              ></div>
              <span class="text-sm font-medium">
                Salón: {{ currentStatus?.salon?.is_open ? '🟢 ABIERTO' : '🔴 CERRADO' }}
              </span>
            </div>
            <div class="ml-auto text-sm text-gray-500">
              {{ currentStatus?.current_day }} • {{ currentStatus?.current_time }}
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Delivery Schedule -->
        <div class="bg-white rounded-xl shadow-lg p-6">
          <div class="flex items-center space-x-3 mb-6">
            <div class="p-3 bg-blue-100 rounded-lg">
              <span class="text-2xl">🚚</span>
            </div>
            <div>
              <h2 class="text-xl font-bold text-gray-900">Horarios de Delivery</h2>
              <p class="text-gray-600">Configura cuándo está disponible el delivery</p>
            </div>
          </div>

          <div class="space-y-4">
            <div 
              v-for="day in schedules.delivery" 
              :key="`delivery-${day.day_of_week}`"
              class="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div class="w-20">
                <span class="text-sm font-medium text-gray-900">{{ day.day_name }}</span>
              </div>
              
              <div class="flex items-center space-x-3">
                <label class="flex items-center">
                  <input
                    type="checkbox"
                    v-model="day.is_open"
                    class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    @change="updateDayStatus(day, 'delivery')"
                  />
                  <span class="ml-2 text-sm text-gray-700">Abierto</span>
                </label>
              </div>

              <div v-if="day.is_open" class="flex items-center space-x-2 flex-1">
                <div>
                  <label class="block text-xs text-gray-500 mb-1">Abre</label>
                  <input
                    type="time"
                    v-model="day.open_time"
                    class="block w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500"
                    @change="updateDayTimes(day, 'delivery')"
                  />
                </div>
                <span class="text-gray-400">-</span>
                <div>
                  <label class="block text-xs text-gray-500 mb-1">Cierra</label>
                  <input
                    type="time"
                    v-model="day.close_time"
                    class="block w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500"
                    @change="updateDayTimes(day, 'delivery')"
                  />
                </div>
              </div>

              <div v-else class="flex-1">
                <span class="text-sm text-gray-400 italic">Cerrado</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Salon Schedule -->
        <div class="bg-white rounded-xl shadow-lg p-6">
          <div class="flex items-center space-x-3 mb-6">
            <div class="p-3 bg-orange-100 rounded-lg">
              <span class="text-2xl">🏪</span>
            </div>
            <div>
              <h2 class="text-xl font-bold text-gray-900">Horarios de Salón</h2>
              <p class="text-gray-600">Configura cuándo está abierto el salón</p>
            </div>
          </div>

          <div class="space-y-4">
            <div 
              v-for="day in schedules.salon" 
              :key="`salon-${day.day_of_week}`"
              class="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div class="w-20">
                <span class="text-sm font-medium text-gray-900">{{ day.day_name }}</span>
              </div>
              
              <div class="flex items-center space-x-3">
                <label class="flex items-center">
                  <input
                    type="checkbox"
                    v-model="day.is_open"
                    class="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                    @change="updateDayStatus(day, 'salon')"
                  />
                  <span class="ml-2 text-sm text-gray-700">Abierto</span>
                </label>
              </div>

              <div v-if="day.is_open" class="flex items-center space-x-2 flex-1">
                <div>
                  <label class="block text-xs text-gray-500 mb-1">Abre</label>
                  <input
                    type="time"
                    v-model="day.open_time"
                    class="block w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:ring-orange-500 focus:border-orange-500"
                    @change="updateDayTimes(day, 'salon')"
                  />
                </div>
                <span class="text-gray-400">-</span>
                <div>
                  <label class="block text-xs text-gray-500 mb-1">Cierra</label>
                  <input
                    type="time"
                    v-model="day.close_time"
                    class="block w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:ring-orange-500 focus:border-orange-500"
                    @change="updateDayTimes(day, 'salon')"
                  />
                </div>
              </div>

              <div v-else class="flex-1">
                <span class="text-sm text-gray-400 italic">Cerrado</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="mt-8 flex justify-between items-center">
        <div class="flex items-center space-x-4">
          <button
            @click="copyDeliveryToSalon"
            class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            📋 Copiar delivery a salón
          </button>
          <button
            @click="setSameScheduleForAll"
            class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            🔄 Aplicar mismo horario a todos los días
          </button>
        </div>

        <div class="flex items-center space-x-3">
          <button
            @click="resetToDefault"
            class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            ↺ Restablecer
          </button>
          <button
            @click="saveSchedules"
            :disabled="saving"
            class="px-6 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            <span v-if="saving">Guardando...</span>
            <span v-else>💾 Guardar Cambios</span>
          </button>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h3 class="text-sm font-medium text-blue-900 mb-3">⚡ Acciones Rápidas</h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            @click="setWeekendHours"
            class="px-4 py-2 text-sm text-blue-700 bg-white border border-blue-300 rounded hover:bg-blue-50"
          >
            🎉 Horario fin de semana (V-S-D)
          </button>
          <button
            @click="setWeekdayHours"
            class="px-4 py-2 text-sm text-blue-700 bg-white border border-blue-300 rounded hover:bg-blue-50"
          >
            📅 Horario entre semana (L-J)
          </button>
          <button
            @click="setCurrentHours"
            class="px-4 py-2 text-sm text-blue-700 bg-white border border-blue-300 rounded hover:bg-blue-50"
          >
            🕐 Horario actual (M-S 20-00)
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { toast } from '@/composables/useToast'
import { getAllSchedules, updateSchedules, getCurrentStatus } from '@/services/schedules'

// State
const schedules = ref({
  delivery: [],
  salon: []
})

const currentStatus = ref(null)
const saving = ref(false)
const loading = ref(false)

// Methods
const loadSchedules = async () => {
  loading.value = true
  try {
    console.log('🕒 Cargando horarios de administración...')
    const data = await getAllSchedules()
    schedules.value = data.schedules
    
    console.log('✅ Horarios cargados:', data.schedules)
  } catch (error) {
    console.error('❌ Error al cargar horarios:', error)
    toast.error('Error', 'No se pudieron cargar los horarios')
  } finally {
    loading.value = false
  }
}

const loadCurrentStatus = async () => {
  try {
    const data = await getCurrentStatus()
    currentStatus.value = data.status
  } catch (error) {
    console.error('❌ Error al cargar estado actual:', error)
  }
}

const updateDayStatus = (day, serviceType) => {
  if (!day.is_open) {
    day.open_time = null
    day.close_time = null
  } else {
    // Set default hours when opening
    day.open_time = '20:00'
    day.close_time = '00:00'
  }
  
  console.log(`🔄 ${serviceType} ${day.day_name}:`, day.is_open ? 'Abierto' : 'Cerrado')
}

const updateDayTimes = (day, serviceType) => {
  console.log(`⏰ ${serviceType} ${day.day_name}: ${day.open_time} - ${day.close_time}`)
}

const copyDeliveryToSalon = () => {
  schedules.value.salon = schedules.value.delivery.map(day => ({
    ...day,
    day_of_week: day.day_of_week,
    day_name: day.day_name,
    is_open: day.is_open,
    open_time: day.open_time,
    close_time: day.close_time
  }))
  
  toast.success('✅ Copiado', 'Horarios de delivery copiados al salón')
}

const setSameScheduleForAll = () => {
  const template = {
    is_open: true,
    open_time: '20:00',
    close_time: '00:00'
  }
  
  // Apply to all days for both services
  schedules.value.delivery = schedules.value.delivery.map(day => ({
    ...day,
    ...template
  }))
  
  schedules.value.salon = schedules.value.salon.map(day => ({
    ...day,
    ...template
  }))
  
  toast.success('🔄 Aplicado', 'Mismo horario aplicado a todos los días')
}

const setWeekendHours = () => {
  // Friday (5), Saturday (6), Sunday (0)
  const weekendDays = [0, 5, 6]
  
  schedules.value.delivery.forEach(day => {
    if (weekendDays.includes(day.day_of_week)) {
      day.is_open = true
      day.open_time = '19:00'
      day.close_time = '01:00'
    } else {
      day.is_open = false
      day.open_time = null
      day.close_time = null
    }
  })
  
  schedules.value.salon.forEach(day => {
    if (weekendDays.includes(day.day_of_week)) {
      day.is_open = true
      day.open_time = '19:00'
      day.close_time = '01:00'
    } else {
      day.is_open = false
      day.open_time = null
      day.close_time = null
    }
  })
  
  toast.success('🎉 Configurado', 'Horario de fin de semana aplicado')
}

const setWeekdayHours = () => {
  // Monday (1) to Thursday (4)
  const weekDays = [1, 2, 3, 4]
  
  schedules.value.delivery.forEach(day => {
    if (weekDays.includes(day.day_of_week)) {
      day.is_open = true
      day.open_time = '18:00'
      day.close_time = '23:00'
    } else {
      day.is_open = false
      day.open_time = null
      day.close_time = null
    }
  })
  
  schedules.value.salon.forEach(day => {
    if (weekDays.includes(day.day_of_week)) {
      day.is_open = true
      day.open_time = '18:00'
      day.close_time = '23:00'
    } else {
      day.is_open = false
      day.open_time = null
      day.close_time = null
    }
  })
  
  toast.success('📅 Configurado', 'Horario entre semana aplicado')
}

const setCurrentHours = () => {
  // Wednesday (3) to Saturday (6) - Current schedule
  const openDays = [3, 4, 5, 6]
  
  schedules.value.delivery.forEach(day => {
    if (openDays.includes(day.day_of_week)) {
      day.is_open = true
      day.open_time = '20:00'
      day.close_time = '00:00'
    } else {
      day.is_open = false
      day.open_time = null
      day.close_time = null
    }
  })
  
  schedules.value.salon.forEach(day => {
    if (openDays.includes(day.day_of_week)) {
      day.is_open = true
      day.open_time = '20:00'
      day.close_time = '00:00'
    } else {
      day.is_open = false
      day.open_time = null
      day.close_time = null
    }
  })
  
  toast.success('🕐 Restaurado', 'Horario actual aplicado (Miércoles a Sábado)')
}

const resetToDefault = async () => {
  await loadSchedules()
  toast.success('↺ Restablecido', 'Horarios restaurados a los valores guardados')
}

const saveSchedules = async () => {
  saving.value = true
  try {
    console.log('💾 Guardando horarios...', schedules.value)
    
    await updateSchedules(schedules.value)
    
    toast.success('💾 Guardado', 'Horarios actualizados correctamente')
    
    // Refresh current status
    await loadCurrentStatus()
    
  } catch (error) {
    console.error('❌ Error al guardar horarios:', error)
    toast.error('Error', 'No se pudieron guardar los horarios')
  } finally {
    saving.value = false
  }
}

// Lifecycle
onMounted(() => {
  loadSchedules()
  loadCurrentStatus()
  
  // Update status every minute
  setInterval(loadCurrentStatus, 60000)
})
</script>