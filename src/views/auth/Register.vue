<template>
  <div>
    <div class="text-center mb-8">
      <h1 class="text-2xl font-bold text-gray-900 mb-2">Crear Cuenta</h1>
      <p class="text-gray-600">Únete a OrderFlow y disfruta de deliciosa comida</p>
    </div>

    <form @submit.prevent="handleRegister">
      <div class="space-y-6">
        <!-- Names -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="form-label">Nombre</label>
            <input
              v-model="form.first_name"
              type="text"
              class="form-input"
              :class="{ 'border-red-300': errors.first_name }"
              placeholder="Juan"
              required
            />
            <p v-if="errors.first_name" class="text-red-600 text-sm mt-1">{{ errors.first_name }}</p>
          </div>
          <div>
            <label class="form-label">Apellido</label>
            <input
              v-model="form.last_name"
              type="text"
              class="form-input"
              :class="{ 'border-red-300': errors.last_name }"
              placeholder="Pérez"
              required
            />
            <p v-if="errors.last_name" class="text-red-600 text-sm mt-1">{{ errors.last_name }}</p>
          </div>
        </div>

        <!-- Email -->
        <div>
          <label class="form-label">Correo Electrónico</label>
          <input
            v-model="form.email"
            type="email"
            class="form-input"
            :class="{ 'border-red-300': errors.email }"
            placeholder="juan@email.com"
            required
          />
          <p v-if="errors.email" class="text-red-600 text-sm mt-1">{{ errors.email }}</p>
        </div>

        <!-- Phone -->
        <div>
          <label class="form-label">Teléfono (opcional)</label>
          <input
            v-model="form.phone"
            type="tel"
            class="form-input"
            :class="{ 'border-red-300': errors.phone }"
            placeholder="+56 9 1234 5678"
          />
          <p v-if="errors.phone" class="text-red-600 text-sm mt-1">{{ errors.phone }}</p>
        </div>

        <!-- Password -->
        <div>
          <label class="form-label">Contraseña</label>
          <input
            v-model="form.password"
            type="password"
            class="form-input"
            :class="{ 'border-red-300': errors.password }"
            placeholder="Mínimo 6 caracteres"
            required
          />
          <p v-if="errors.password" class="text-red-600 text-sm mt-1">{{ errors.password }}</p>
        </div>

        <!-- Confirm Password -->
        <div>
          <label class="form-label">Confirmar Contraseña</label>
          <input
            v-model="form.confirmPassword"
            type="password"
            class="form-input"
            :class="{ 'border-red-300': errors.confirmPassword }"
            placeholder="Confirma tu contraseña"
            required
          />
          <p v-if="errors.confirmPassword" class="text-red-600 text-sm mt-1">{{ errors.confirmPassword }}</p>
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
          {{ loading ? 'Creando Cuenta...' : 'Crear Cuenta' }}
        </button>
      </div>
    </form>

    <!-- Login link -->
    <div class="mt-6 text-center">
      <p class="text-sm text-gray-600">
        ¿Ya tienes una cuenta?
        <router-link to="/auth/login" class="text-primary-600 hover:text-primary-700 font-medium">
          Inicia sesión aquí
        </router-link>
      </p>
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
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: ''
})

const errors = reactive({
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: ''
})

// Methods
const handleRegister = async () => {
  // Clear previous errors
  generalError.value = ''
  Object.keys(errors).forEach(key => errors[key] = '')

  // Client-side validation
  if (form.password !== form.confirmPassword) {
    errors.confirmPassword = 'Las contraseñas no coinciden'
    return
  }

  if (form.password.length < 6) {
    errors.password = 'La contraseña debe tener al menos 6 caracteres'
    return
  }
  
  loading.value = true

  try {
    // Prepare data for API
    const userData = {
      first_name: form.first_name,
      last_name: form.last_name,
      email: form.email,
      phone: form.phone,
      password: form.password
    }

    await authStore.register(userData)
    
    // Redirect to home after successful registration
    router.push('/home')
  } catch (error) {
    console.error('Register error:', error)
    
    if (error.details && Array.isArray(error.details)) {
      // Handle validation errors
      error.details.forEach(detail => {
        if (detail.path && errors.hasOwnProperty(detail.path)) {
          errors[detail.path] = detail.msg
        }
      })
    } else {
      // Handle general error
      generalError.value = error.error || 'Error al crear la cuenta'
    }
  } finally {
    loading.value = false
  }
}
</script>