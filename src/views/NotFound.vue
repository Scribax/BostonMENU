<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50">
    <div class="text-center">
      <div class="text-6xl mb-8">🍔</div>
      <h1 class="text-4xl font-bold text-gray-900 mb-4">404</h1>
      <h2 class="text-2xl font-semibold text-gray-700 mb-4">Página no encontrada</h2>
      <p class="text-gray-600 mb-8 max-w-md">
        Lo sentimos, no pudimos encontrar la página que buscas. 
        ¿Qué tal si echas un vistazo a nuestro delicioso menú?
      </p>
      <div class="space-x-4">
        <router-link to="/home" class="btn btn-primary">
          Ir al Inicio
        </router-link>
        <router-link to="/menu" class="btn btn-secondary">
          Ver Menú
        </router-link>
      </div>
    </div>
  </div>
</template>