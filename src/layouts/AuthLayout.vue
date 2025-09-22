<template>
  <div class="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center p-4">
    <div class="w-full max-w-md">
      <!-- Logo -->
      <div class="text-center mb-8">
        <router-link to="/home" class="inline-flex items-center space-x-3">
          <div class="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center">
            <span class="text-white font-bold text-xl">OF</span>
          </div>
          <span class="text-2xl font-bold text-gray-900">OrderFlow</span>
        </router-link>
      </div>

      <!-- Auth form container -->
      <div class="bg-white rounded-2xl shadow-xl p-8">
        <router-view />
      </div>

      <!-- Footer -->
      <div class="text-center mt-8 text-sm text-gray-600">
        <p>&copy; 2024 OrderFlow. Todos los derechos reservados.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
// This layout is for authentication pages like login and register
</script>