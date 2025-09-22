<template>
  <div class="container py-8">
    <div class="text-center mb-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-4">Nuestro Menú</h1>
      <p class="text-lg text-gray-600">Descubre todos nuestros deliciosos platillos</p>
    </div>

    <!-- Coming soon message -->
    <div class="text-center py-16">
      <div class="text-6xl mb-4">🍽️</div>
      <h2 class="text-2xl font-bold text-gray-900 mb-4">Página de Menú en Desarrollo</h2>
      <p class="text-gray-600 mb-8">
        Estamos trabajando en una experiencia increíble para explorar nuestro menú completo.
      </p>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
        <ProductCard 
          v-for="product in sampleProducts" 
          :key="product.id"
          :product="product"
          @add-to-cart="addToCart"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useCartStore } from '@/stores/cart'
import ProductCard from '@/components/client/ProductCard.vue'

const cartStore = useCartStore()

const sampleProducts = ref([
  {
    id: 1,
    name: 'Hamburguesa Clásica',
    description: 'Carne 100% vacuna, lechuga, tomate, cebolla y nuestra salsa especial',
    price: 8500,
    image: null,
    category: 'Hamburguesas',
    is_featured: true,
    is_available: true
  },
  {
    id: 2,
    name: 'Pizza Margherita',
    description: 'Salsa de tomate, mozzarella fresca, albahaca y aceite de oliva',
    price: 12000,
    image: null,
    category: 'Pizzas',
    is_featured: true,
    is_available: true
  },
  {
    id: 3,
    name: 'Pasta Carbonara',
    description: 'Espaguetis con panceta, huevo, parmesano y pimienta negra',
    price: 9500,
    image: null,
    category: 'Pastas',
    is_featured: true,
    is_available: true
  }
])

const addToCart = (product, quantity = 1, customizations = {}) => {
  cartStore.addItem(product, quantity, customizations)
  console.log(`${product.name} agregado al carrito`)
}
</script>