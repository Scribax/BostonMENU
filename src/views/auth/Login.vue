<template>
  <div>
    <div class="text-center mb-8">
      <h1 class="text-2xl font-bold text-gray-900 mb-2">Iniciar Sesión</h1>
      <p class="text-gray-600">Ingresa a tu cuenta para continuar</p>
    </div>

    <form @submit.prevent="handleLogin">
      <div class="space-y-6">
        <!-- Email -->
        <div>
          <label class="form-label">Correo Electrónico</label>
          <input
            v-model="form.email"
            type="email"
            class="form-input"
            :class="{ 'border-red-300': errors.email }"
            placeholder="tu@email.com"
            required
          />
          <p v-if="errors.email" class="text-red-600 text-sm mt-1">{{ errors.email }}</p>
        </div>

        <!-- Password -->
        <div>
          <label class="form-label">Contraseña</label>
          <input
            v-model="form.password"
            type="password"
            class="form-input"
            :class="{ 'border-red-300': errors.password }"
            placeholder="Tu contraseña"
            required
          />
          <p v-if="errors.password" class="text-red-600 text-sm mt-1">{{ errors.password }}</p>
        </div>

        <!-- Error message -->
        <div v-if="generalError" class="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p class="text-red-600 text-sm">{{ generalError }}</p>
        </div>

        <!-- Submit button -->
        <button
          type="submit"
          :disabled="loading"
          class="btn btn-primary w-full flex items-center justify-center"
          :class="{ 'opacity-50 cursor-not-allowed': loading }"
        >
          <div v-if="loading" class="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
          {{ loading ? 'Iniciando Sesión...' : 'Iniciar Sesión' }}
        </button>
      </div>
    </form>

    <!-- Register link -->
    <div class="mt-6 text-center">
      <p class="text-sm text-gray-600">
        ¿No tienes una cuenta?
        <router-link to="/auth/register" class="text-primary-600 hover:text-primary-700 font-medium">
          Regístrate aquí
        </router-link>
      </p>
    </div>

    <!-- Demo accounts -->
    <div class="mt-6 p-4 bg-gray-50 rounded-lg">
      <p class="text-xs text-gray-500 mb-2 font-medium">Cuentas de demostración:</p>
      <div class="flex gap-2">
        <button
          @click="fillDemo('customer')"
          class="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200 transition-colors"
        >
          Cliente Demo
        </button>
        <button
          @click="fillDemo('admin')"
          class="text-xs px-2 py-1 bg-green-100 text-green-600 rounded hover:bg-green-200 transition-colors"
        >
          Admin Demo
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

// State
const loading = ref(false)
const generalError = ref('')

const form = reactive({
  email: '',
  password: ''
})

const errors = reactive({
  email: '',
  password: ''
})

// Methods
const handleLogin = async () => {
  // Clear previous errors
  generalError.value = ''
  errors.email = ''
  errors.password = ''
  
  loading.value = true

  try {
    await authStore.login(form)
    
    // Redirect based on user role
    if (authStore.user.role === 'admin') {
      router.push('/admin/dashboard')
    } else {
      router.push('/home')
    }
  } catch (error) {
    console.error('Login error:', error)
    
    if (error.details && Array.isArray(error.details)) {
      // Handle validation errors
      error.details.forEach(detail => {
        if (detail.path) {
          errors[detail.path] = detail.msg
        }
      })
    } else {
      // Handle general error
      generalError.value = error.error || 'Error al iniciar sesión'
    }
  } finally {
    loading.value = false
  }
}

const fillDemo = (type) => {
  if (type === 'customer') {
    form.email = 'cliente@demo.com'
    form.password = 'demo123'
  } else if (type === 'admin') {
    form.email = 'admin@demo.com'
    form.password = 'admin123'
  }
}
</script>