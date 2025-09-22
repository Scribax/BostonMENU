<template>
  <div class="fixed inset-0 bg-gradient-to-br from-restaurant-warm/90 to-burger-sesame/90 backdrop-blur-sm flex items-center justify-center z-50" v-if="show">
    <!-- Main loading container -->
    <div class="text-center">
      <!-- Animated burger -->
      <div class="relative mb-8">
        <div class="relative w-32 h-32 mx-auto">
          <!-- Burger base -->
          <div class="absolute inset-0 animate-bounce-gentle">
            <div class="text-8xl">🍔</div>
          </div>
          
          <!-- Cooking effect -->
          <div class="absolute -top-4 left-1/2 transform -translate-x-1/2">
            <div class="animate-pulse text-2xl">💨</div>
          </div>
          
          <!-- Sparkles -->
          <div class="absolute -top-2 -right-2 animate-ping">
            <div class="text-xl">✨</div>
          </div>
          <div class="absolute -bottom-2 -left-2 animate-ping" style="animation-delay: 0.5s">
            <div class="text-lg">⭐</div>
          </div>
        </div>
      </div>

      <!-- Loading text -->
      <div class="mb-6">
        <h2 class="text-2xl lg:text-3xl font-bold text-gray-800 mb-2 animate-pulse">
          {{ currentMessage }}
        </h2>
        <p class="text-gray-600 animate-fade-in">
          {{ subtitle }}
        </p>
      </div>

      <!-- Progress bar -->
      <div v-if="showProgress" class="w-64 mx-auto mb-6">
        <div class="bg-white/50 rounded-full h-2 overflow-hidden shadow-inner">
          <div 
            class="bg-gradient-to-r from-burger-golden to-burger-meat h-full rounded-full transition-all duration-300 ease-out"
            :style="{ width: `${progress}%` }"
          ></div>
        </div>
        <div class="text-sm text-gray-700 mt-2 font-semibold">
          {{ progress }}% completado
        </div>
      </div>

      <!-- Spinning dots -->
      <div v-else class="flex justify-center space-x-2">
        <div 
          v-for="i in 3" 
          :key="i"
          class="w-3 h-3 bg-burger-golden rounded-full animate-bounce"
          :style="{ animationDelay: `${(i - 1) * 0.2}s` }"
        ></div>
      </div>

      <!-- Fun facts -->
      <div v-if="showFacts" class="mt-8 max-w-md mx-auto">
        <div class="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-white/20">
          <div class="text-sm text-gray-700">
            <span class="font-semibold text-burger-meat">💡 ¿Sabías que...?</span>
            <p class="mt-1">{{ currentFact }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

// Props
const props = defineProps({
  show: {
    type: Boolean,
    default: true
  },
  message: {
    type: String,
    default: ''
  },
  subtitle: {
    type: String,
    default: 'Preparando algo delicioso...'
  },
  showProgress: {
    type: Boolean,
    default: false
  },
  progress: {
    type: Number,
    default: 0
  },
  showFacts: {
    type: Boolean,
    default: true
  }
})

// Loading messages specific to burger restaurant
const loadingMessages = [
  '🍔 Preparando tu experiencia...',
  '👨‍🍳 Calentando la parrilla...',
  '🥩 Seleccionando la mejor carne...',
  '🧀 Derritiendo el queso...',
  '🍅 Cortando ingredientes frescos...',
  '🍟 Preparando las papas...',
  '🥤 Llenando las bebidas...',
  '📦 Empacando con amor...'
]

// Fun facts about burgers
const burgerFacts = [
  'La hamburguesa más cara del mundo cuesta $5,000 dólares',
  'Los estadounidenses consumen 50 mil millones de hamburguesas al año',
  'La hamburguesa fue inventada en 1900 por Louis Lassen',
  'El queso cheddar es el más popular en hamburguesas',
  'Una hamburguesa promedio tiene 540 calorías',
  'McDonald\'s vende 75 hamburguesas por segundo',
  'La hamburguesa más grande pesó 913.5 kg',
  'El pan de hamburguesa se inventó para comer con las manos'
]

// State
const currentMessage = ref('')
const currentFact = ref('')
let messageInterval = null
let factInterval = null

// Computed
const finalMessage = computed(() => {
  return props.message || currentMessage.value
})

// Methods
const rotateMessages = () => {
  let messageIndex = 0
  currentMessage.value = loadingMessages[messageIndex]
  
  messageInterval = setInterval(() => {
    messageIndex = (messageIndex + 1) % loadingMessages.length
    currentMessage.value = loadingMessages[messageIndex]
  }, 2000)
}

const rotateFacts = () => {
  let factIndex = Math.floor(Math.random() * burgerFacts.length)
  currentFact.value = burgerFacts[factIndex]
  
  factInterval = setInterval(() => {
    factIndex = Math.floor(Math.random() * burgerFacts.length)
    currentFact.value = burgerFacts[factIndex]
  }, 5000)
}

const cleanup = () => {
  if (messageInterval) {
    clearInterval(messageInterval)
    messageInterval = null
  }
  if (factInterval) {
    clearInterval(factInterval)
    factInterval = null
  }
}

// Watchers
watch(() => props.show, (newVal) => {
  if (newVal) {
    rotateMessages()
    if (props.showFacts) {
      rotateFacts()
    }
  } else {
    cleanup()
  }
})

// Lifecycle
onMounted(() => {
  if (props.show) {
    rotateMessages()
    if (props.showFacts) {
      rotateFacts()
    }
  }
})

onUnmounted(() => {
  cleanup()
})
</script>

<style scoped>
@keyframes bounceGentle {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
}

.animate-bounce-gentle {
  animation: bounceGentle 2s ease-in-out infinite;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fadeIn 0.5s ease-out;
}
</style>