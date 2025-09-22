<template>
  <div class="container py-8">
    <h1 class="text-3xl font-bold text-gray-900 mb-8">Tu Carrito</h1>
    
    <div class="text-center py-16">
      <div class="text-6xl mb-4">🛒</div>
      <h2 class="text-2xl font-bold text-gray-900 mb-4">Página del Carrito</h2>
      <p class="text-gray-600 mb-8">
        Esta página estará disponible pronto. Por ahora puedes usar el carrito lateral.
      </p>
      <p class="text-sm text-gray-500">
        Productos en carrito: {{ cartStore.itemsCount }} | Total: ${{ formatPrice(cartStore.total) }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { useCartStore } from '@/stores/cart'

const cartStore = useCartStore()

const formatPrice = (price) => {
  return new Intl.NumberFormat('es-CL', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price)
}
</script>