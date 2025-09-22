<template>
  <div class="container py-8">
    <h1 class="text-3xl font-bold text-gray-900 mb-8">Mi Perfil</h1>
    
    <div class="text-center py-16">
      <div class="text-6xl mb-4">👤</div>
      <h2 class="text-2xl font-bold text-gray-900 mb-4">Perfil de Usuario</h2>
      <p class="text-gray-600 mb-4">Gestiona tu información personal</p>
      <div v-if="authStore.user" class="text-sm text-gray-500">
        Hola, {{ authStore.user.first_name }} {{ authStore.user.last_name }}!
      </div>
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
</script>