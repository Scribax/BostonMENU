<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-all duration-300 ease-out"
      enter-from-class="transform translate-x-full opacity-0"
      enter-to-class="transform translate-x-0 opacity-100"
      leave-active-class="transition-all duration-300 ease-in"
      leave-from-class="transform translate-x-0 opacity-100"
      leave-to-class="transform translate-x-full opacity-0"
    >
      <div
        v-if="visible"
        class="fixed top-4 right-4 z-50 max-w-sm w-full"
      >
        <div
          class="bg-white rounded-2xl shadow-2xl border overflow-hidden"
          :class="toastClasses"
        >
          <!-- Progress bar -->
          <div
            class="h-1 transition-all duration-75 ease-linear"
            :class="progressBarClasses"
            :style="{ width: `${progress}%` }"
          ></div>
          
          <div class="p-4 flex items-start space-x-3">
            <!-- Icon -->
            <div class="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full" :class="iconBgClasses">
              <span class="text-lg">{{ iconEmoji }}</span>
            </div>
            
            <!-- Content -->
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between">
                <div class="flex-1">
                  <p class="text-sm font-semibold" :class="titleClasses">
                    {{ title }}
                  </p>
                  <p v-if="message" class="text-sm mt-1" :class="messageClasses">
                    {{ message }}
                  </p>
                </div>
                
                <!-- Close button -->
                <button
                  @click="close"
                  class="flex-shrink-0 ml-3 p-1 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                >
                  <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                </button>
              </div>
              
              <!-- Action button -->
              <div v-if="actionText" class="mt-3">
                <button
                  @click="handleAction"
                  class="text-xs font-semibold px-3 py-1.5 rounded-lg transition-all duration-200"
                  :class="actionClasses"
                >
                  {{ actionText }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

// Props
const props = defineProps({
  type: {
    type: String,
    default: 'info',
    validator: (value) => ['success', 'error', 'warning', 'info'].includes(value)
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    default: ''
  },
  duration: {
    type: Number,
    default: 5000
  },
  persistent: {
    type: Boolean,
    default: false
  },
  actionText: {
    type: String,
    default: ''
  }
})

// Emits
const emit = defineEmits(['close', 'action'])

// State
const visible = ref(false)
const progress = ref(100)
let timer = null
let progressTimer = null

// Computed
const toastClasses = computed(() => {
  const classes = {
    success: 'border-l-4 border-l-success-500 bg-success-50/50',
    error: 'border-l-4 border-l-danger-500 bg-danger-50/50',
    warning: 'border-l-4 border-l-warning-500 bg-warning-50/50',
    info: 'border-l-4 border-l-primary-500 bg-primary-50/50'
  }
  return classes[props.type]
})

const progressBarClasses = computed(() => {
  const classes = {
    success: 'bg-gradient-to-r from-success-500 to-success-600',
    error: 'bg-gradient-to-r from-danger-500 to-danger-600',
    warning: 'bg-gradient-to-r from-warning-500 to-warning-600',
    info: 'bg-gradient-to-r from-primary-500 to-primary-600'
  }
  return classes[props.type]
})

const iconBgClasses = computed(() => {
  const classes = {
    success: 'bg-success-100 text-success-600',
    error: 'bg-danger-100 text-danger-600',
    warning: 'bg-warning-100 text-warning-600',
    info: 'bg-primary-100 text-primary-600'
  }
  return classes[props.type]
})

const iconEmoji = computed(() => {
  const emojis = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️'
  }
  return emojis[props.type]
})

const titleClasses = computed(() => {
  const classes = {
    success: 'text-success-800',
    error: 'text-danger-800',
    warning: 'text-warning-800',
    info: 'text-primary-800'
  }
  return classes[props.type]
})

const messageClasses = computed(() => {
  const classes = {
    success: 'text-success-700',
    error: 'text-danger-700',
    warning: 'text-warning-700',
    info: 'text-primary-700'
  }
  return classes[props.type]
})

const actionClasses = computed(() => {
  const classes = {
    success: 'bg-success-600 hover:bg-success-700 text-white',
    error: 'bg-danger-600 hover:bg-danger-700 text-white',
    warning: 'bg-warning-600 hover:bg-warning-700 text-white',
    info: 'bg-primary-600 hover:bg-primary-700 text-white'
  }
  return classes[props.type]
})

// Methods
const show = () => {
  visible.value = true
  if (!props.persistent && props.duration > 0) {
    startTimer()
  }
}

const close = () => {
  visible.value = false
  clearTimers()
  emit('close')
}

const handleAction = () => {
  emit('action')
  close()
}

const startTimer = () => {
  progress.value = 100
  
  // Progress bar animation
  progressTimer = setInterval(() => {
    progress.value -= (100 / (props.duration / 100))
    if (progress.value <= 0) {
      progress.value = 0
      clearInterval(progressTimer)
    }
  }, 100)
  
  // Auto close timer
  timer = setTimeout(() => {
    close()
  }, props.duration)
}

const clearTimers = () => {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
  if (progressTimer) {
    clearInterval(progressTimer)
    progressTimer = null
  }
}

// Lifecycle
onMounted(() => {
  show()
})

onUnmounted(() => {
  clearTimers()
})

// Expose methods for external usage
defineExpose({
  show,
  close
})
</script>