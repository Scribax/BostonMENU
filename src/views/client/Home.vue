<template>
  <div>
    <!-- Hero Section -->
    <section class="relative bg-gradient-to-br from-restaurant-warm via-burger-sesame to-restaurant-cozy overflow-hidden">
      <!-- Background Pattern -->
      <div class="absolute inset-0 opacity-5">
        <div class="absolute top-20 left-20 text-8xl">🍔</div>
        <div class="absolute top-40 right-32 text-6xl">🍟</div>
        <div class="absolute bottom-32 left-40 text-7xl">🥤</div>
        <div class="absolute bottom-20 right-20 text-5xl">🧀</div>
      </div>
      
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <!-- Left content -->
          <div class="text-center lg:text-left animate-fade-in">
            <div class="inline-block px-4 py-2 bg-burger-golden/20 rounded-full text-burger-golden font-semibold text-sm mb-4">
              🍔 Boston American Burger - La mejor hamburguesería
            </div>
            <h1 class="text-5xl lg:text-7xl font-bold mb-6 leading-tight">
              <span class="text-gray-900">Sabor</span>
              <span class="block bg-gradient-to-r from-burger-meat to-burger-golden bg-clip-text text-transparent">Americano</span>
              <span class="block text-gray-900">Auténtico</span>
            </h1>
            <p class="text-xl lg:text-2xl text-gray-700 mb-8 max-w-lg">
              Hamburguesas artesanales hechas con ingredientes frescos y carne premium. 
              <span class="font-semibold text-burger-golden">¡Entrega en 25 minutos!</span>
            </p>
            <div class="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <router-link to="/menu" class="btn bg-gradient-to-r from-burger-meat to-burger-golden hover:from-burger-meat/90 hover:to-burger-golden/90 text-white text-lg px-8 py-4 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 flex items-center space-x-2">
                <div class="w-5 h-5 rounded-full overflow-hidden">
                  <img src="/images/burgerA1.PNG" alt="" class="w-full h-full object-cover" />
                </div>
                <span>Ver Nuestro Menú</span>
              </router-link>
              <button 
                @click="scrollToSchedules" 
                class="btn bg-white/90 backdrop-blur-sm text-gray-900 hover:bg-white border-2 border-burger-golden/30 hover:border-burger-golden text-lg px-8 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-2"
              >
                <span>⏰</span>
                <span>Ver Horarios</span>
              </button>
              <a href="#featured" class="btn bg-white/90 backdrop-blur-sm text-gray-900 hover:bg-white border-2 border-burger-golden/30 hover:border-burger-golden text-lg px-8 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300">
                ⭐ Más Populares
              </a>
            </div>
            
            <!-- Stats -->
            <div class="flex items-center justify-center lg:justify-start space-x-8 mt-12">
              <div class="text-center">
                <div class="text-3xl font-bold text-gray-900">10K+</div>
                <div class="text-sm text-gray-600">Clientes felices</div>
              </div>
              <div class="text-center">
                <div class="text-3xl font-bold text-gray-900">4.9</div>
                <div class="text-sm text-gray-600">⭐ Calificación</div>
              </div>
              <div class="text-center">
                <div class="text-3xl font-bold text-gray-900">25min</div>
                <div class="text-sm text-gray-600">Entrega promedio</div>
              </div>
            </div>
          </div>

          <!-- Right content - Hero Logo -->
          <div class="relative animate-bounce-gentle">
            <div class="relative mx-auto w-[450px] h-[450px] max-w-full">
              <!-- Main burger logo illustration -->
              <div class="absolute inset-0 flex items-center justify-center p-2">
                <!-- Fondo sutil para destacar el logo -->
                <div class="absolute inset-0 bg-white/10 backdrop-blur-sm rounded-full"></div>
                <div class="relative z-10 w-full h-full rounded-full overflow-hidden">
                  <img 
                    src="/images/burgerA1.PNG" 
                    alt="Boston American Burger Logo" 
                    class="w-full h-full object-cover scale-105 animate-pulse-slow drop-shadow-2xl"
                  />
                </div>
              </div>
              
              <!-- Floating elements -->
              <div class="absolute -top-2 -right-4 bg-white rounded-2xl p-3 shadow-xl animate-bounce z-20">
                <div class="flex items-center space-x-2">
                  <div 
                    class="w-3 h-3 rounded-full animate-pulse"
                    :class="statusMessage.type === 'open' || statusMessage.type === 'delivery_only' || statusMessage.type === 'salon_only' ? 'bg-success-500' : statusMessage.type === 'closed_today' || statusMessage.type === 'opening_soon' ? 'bg-amber-500' : 'bg-red-500'"
                  ></div>
                  <span class="text-sm font-semibold" :class="statusMessage.color">
                    {{ statusMessage.text }}
                  </span>
                </div>
              </div>
              
              <div class="absolute -bottom-2 -left-4 bg-white rounded-2xl p-3 shadow-xl z-20">
                <div class="flex items-center space-x-2">
                  <span class="text-2xl">🚀</span>
                  <span class="text-sm font-semibold text-gray-900">Entrega súper rápida</span>
                </div>
              </div>
              
              <div class="absolute top-1/2 -left-8 bg-burger-golden text-white rounded-2xl p-3 shadow-xl transform -rotate-12 -translate-y-1/2 z-20">
                <div class="text-xs font-bold">DESDE</div>
                <div class="text-lg font-bold">$5.990</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Wave separator -->
      <div class="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 120" class="w-full h-16 fill-white">
          <path d="M0,64L48,69.3C96,75,192,85,288,80C384,75,480,53,576,48C672,43,768,53,864,58.7C960,64,1056,64,1152,58.7C1248,53,1344,43,1392,37.3L1440,32L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"></path>
        </svg>
      </div>
    </section>

    <!-- Features Section -->
    <section class="py-20 bg-white relative">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <h2 class="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            ¿Por qué somos los
            <span class="bg-gradient-to-r from-burger-meat to-burger-golden bg-clip-text text-transparent">mejores</span>?
          </h2>
          <p class="text-xl text-gray-600 max-w-3xl mx-auto">
            Más de 10 años perfeccionando la receta perfecta. Ingredientes frescos, carne premium y mucho amor en cada hamburguesa.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          <!-- Feature 1 -->
          <div class="group text-center p-8 rounded-3xl bg-gradient-to-br from-restaurant-warm to-white hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
            <div class="w-20 h-20 bg-gradient-to-br from-burger-golden to-burger-cheese rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
              <span class="text-3xl">🚀</span>
            </div>
            <h3 class="text-2xl font-bold text-gray-900 mb-4">Súper Rápido</h3>
            <p class="text-gray-600 text-lg leading-relaxed">
              ¡25 minutos promedio! Nuestro sistema optimizado garantiza que tu hamburguesa llegue caliente y fresca.
            </p>
            <div class="mt-4 inline-flex items-center text-burger-golden font-semibold">
              <span class="text-sm">Garantía de frescura</span>
              <span class="ml-2">✓</span>
            </div>
          </div>

          <!-- Feature 2 -->
          <div class="group text-center p-8 rounded-3xl bg-gradient-to-br from-restaurant-warm to-white hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
            <div class="w-20 h-20 bg-gradient-to-br from-burger-meat to-burger-tomato rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
              <span class="text-3xl">🎖️</span>
            </div>
            <h3 class="text-2xl font-bold text-gray-900 mb-4">Carne Premium</h3>
            <p class="text-gray-600 text-lg leading-relaxed">
              Carne 100% vacuna, madurada 21 días. Sin conservantes, sin químicos. Solo sabor auténtico.
            </p>
            <div class="mt-4 inline-flex items-center text-burger-meat font-semibold">
              <span class="text-sm">Calidad certificada</span>
              <span class="ml-2">🏆</span>
            </div>
          </div>

          <!-- Feature 3 -->
          <div class="group text-center p-8 rounded-3xl bg-gradient-to-br from-restaurant-warm to-white hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
            <div class="w-20 h-20 bg-gradient-to-br from-burger-lettuce to-success-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
              <span class="text-3xl">🥬</span>
            </div>
            <h3 class="text-2xl font-bold text-gray-900 mb-4">Ingredientes Frescos</h3>
            <p class="text-gray-600 text-lg leading-relaxed">
              Verduras frescas diarias, pan artesanal horneado cada mañana. La frescura que puedes saborear.
            </p>
            <div class="mt-4 inline-flex items-center text-burger-lettuce font-semibold">
              <span class="text-sm">Cosecha diaria</span>
              <span class="ml-2">🌱</span>
            </div>
          </div>
        </div>
        
        <!-- Additional features row -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 pt-16 border-t border-gray-100">
          <div class="text-center">
            <div class="text-3xl mb-2">💳</div>
            <div class="font-semibold text-gray-900">Pago Fácil</div>
            <div class="text-sm text-gray-600">Efectivo, tarjeta o app</div>
          </div>
          <div class="text-center">
            <div class="text-3xl mb-2">🌡️</div>
            <div class="font-semibold text-gray-900">Siempre Caliente</div>
            <div class="text-sm text-gray-600">Bolsas térmicas</div>
          </div>
          <div class="text-center">
            <div class="text-3xl mb-2">🌍</div>
            <div class="font-semibold text-gray-900">Eco-Friendly</div>
            <div class="text-sm text-gray-600">Empaques reciclables</div>
          </div>
          <div class="text-center">
            <div class="text-3xl mb-2">👥</div>
            <div class="font-semibold text-gray-900">Para Compartir</div>
            <div class="text-sm text-gray-600">Combos familiares</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Horarios Section -->
    <section id="schedules" class="py-16 bg-white relative">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-12">
          <h2 class="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            ⏰ Nuestros
            <span class="bg-gradient-to-r from-burger-meat to-burger-golden bg-clip-text text-transparent">Horarios</span>
          </h2>
          <p class="text-lg text-gray-600 max-w-2xl mx-auto">
            Conoce nuestros horarios de atención para delivery y salón. ¡Está siempre actualizado!
          </p>
        </div>

        <div class="max-w-4xl mx-auto">
          <div class="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gradient-to-r from-burger-meat to-burger-golden text-white">
                  <tr>
                    <th class="px-6 py-4 text-left text-sm font-semibold">Día</th>
                    <th class="px-6 py-4 text-center text-sm font-semibold">
                      <div class="flex items-center justify-center space-x-2">
                        <span class="text-lg">🚚</span>
                        <span>Delivery</span>
                      </div>
                    </th>
                    <th class="px-6 py-4 text-center text-sm font-semibold">
                      <div class="flex items-center justify-center space-x-2">
                        <span class="text-lg">🏠</span>
                        <span>Salón</span>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-200">
                  <tr 
                    v-for="(day, index) in weekSchedule.delivery" 
                    :key="day.day_name"
                    class="hover:bg-gray-50 transition-colors"
                    :class="{ 'bg-burger-golden/5': day.day_name === statusMessage.type?.includes('today') }"
                  >
                    <td class="px-6 py-4">
                      <div class="flex items-center space-x-3">
                        <div 
                          class="w-3 h-3 rounded-full"
                          :class="getCurrentDayIndicator(day.day_name)"
                        ></div>
                        <span 
                          class="font-medium"
                          :class="{ 'text-burger-golden font-bold': isToday(day.day_name) }"
                        >
                          {{ day.day_name }}
                        </span>
                        <span v-if="isToday(day.day_name)" class="text-xs bg-burger-golden text-white px-2 py-1 rounded-full">
                          Hoy
                        </span>
                      </div>
                    </td>
                    <td class="px-6 py-4 text-center">
                      <span 
                        v-if="day.is_open"
                        class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800"
                      >
                        <span class="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                        {{ day.open_time }} - {{ day.close_time }}
                      </span>
                      <span 
                        v-else
                        class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800"
                      >
                        <span class="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                        Cerrado
                      </span>
                    </td>
                    <td class="px-6 py-4 text-center">
                      <span 
                        v-if="weekSchedule.salon[index]?.is_open"
                        class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800"
                      >
                        <span class="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                        {{ weekSchedule.salon[index]?.open_time }} - {{ weekSchedule.salon[index]?.close_time }}
                      </span>
                      <span 
                        v-else
                        class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800"
                      >
                        <span class="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                        Cerrado
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Nota informativa -->
          <div class="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
            <div class="flex items-start space-x-3">
              <span class="text-2xl">📝</span>
              <div>
                <h4 class="font-semibold text-blue-900">Información importante</h4>
                <p class="text-sm text-blue-700 mt-1">
                  Nuestros horarios se actualizan en tiempo real. Si necesitas hacer un pedido, 
                  verifica el estado actual en la parte superior de la página.
                </p>
                <div class="flex items-center space-x-4 mt-2 text-xs text-blue-600">
                  <div class="flex items-center space-x-1">
                    <span class="w-2 h-2 bg-green-500 rounded-full"></span>
                    <span>Abierto</span>
                  </div>
                  <div class="flex items-center space-x-1">
                    <span class="w-2 h-2 bg-red-500 rounded-full"></span>
                    <span>Cerrado</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Featured Products Section -->
    <section id="featured" class="py-20 bg-gradient-to-br from-gray-50 to-restaurant-warm/30 relative">
      <!-- Background decoration -->
      <div class="absolute inset-0 overflow-hidden">
        <div class="absolute top-20 right-10 w-32 h-32 bg-burger-golden/10 rounded-full blur-3xl"></div>
        <div class="absolute bottom-20 left-10 w-40 h-40 bg-burger-meat/10 rounded-full blur-3xl"></div>
      </div>
      
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <div class="inline-flex items-center px-4 py-2 bg-burger-golden/20 rounded-full text-burger-golden font-semibold mb-4">
            ⭐ Los Más Pedidos
          </div>
          <h2 class="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            Nuestras
            <span class="bg-gradient-to-r from-burger-meat to-burger-golden bg-clip-text text-transparent">Especialidades</span>
          </h2>
          <p class="text-xl text-gray-600 max-w-2xl mx-auto">
            Las hamburguesas que han conquistado los corazones (y estómagos) de miles de clientes.
          </p>
        </div>

        <div v-if="loading" class="flex justify-center py-20">
          <div class="flex items-center space-x-4">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-burger-golden"></div>
            <span class="text-gray-600 font-medium">Cargando deliciosas opciones...</span>
          </div>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
          <ProductCard 
            v-for="product in featuredProducts" 
            :key="product.id"
            :product="product"
            @add-to-cart="addToCart"
            class="transform hover:scale-105 transition-all duration-300"
          />
        </div>

        <!-- CTA Section -->
        <div class="text-center mt-16 pt-16 border-t border-gray-200">
          <div class="bg-white/80 backdrop-blur-sm rounded-3xl p-8 inline-block shadow-xl">
            <div class="w-16 h-16 mx-auto mb-4 rounded-full overflow-hidden shadow-lg">
              <img 
                src="/images/burgerA1.PNG" 
                alt="Hamburguesa" 
                class="w-full h-full object-cover"
              />
            </div>
            <h3 class="text-2xl font-bold text-gray-900 mb-4">¿Te gustó lo que viste?</h3>
            <p class="text-gray-600 mb-6 max-w-md mx-auto">
              Descubre nuestro menú completo con más de 20 variedades de hamburguesas, acompañamientos y bebidas.
            </p>
            <div class="flex flex-col sm:flex-row gap-4 justify-center">
              <router-link to="/menu" class="btn bg-gradient-to-r from-burger-meat to-burger-golden hover:from-burger-meat/90 hover:to-burger-golden/90 text-white text-lg px-8 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-2">
                <span>🏆</span>
                <span>Ver Menú Completo</span>
              </router-link>
              <a href="#popular" class="btn bg-white border-2 border-burger-golden text-burger-golden hover:bg-burger-golden hover:text-white text-lg px-8 py-4 rounded-2xl transition-all duration-300">
                🔥 Ver Ofertas
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Final CTA Section -->
    <section class="py-20 bg-gradient-to-r from-burger-meat to-burger-golden text-white relative overflow-hidden">
      <!-- Background elements -->
      <div class="absolute inset-0">
        <div class="absolute top-10 left-20 text-6xl opacity-10">🍔</div>
        <div class="absolute bottom-20 right-20 text-5xl opacity-10">🍟</div>
        <div class="absolute top-32 right-40 text-4xl opacity-10">🥤</div>
      </div>
      
      <div class="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div class="inline-flex items-center px-4 py-2 bg-white/20 rounded-full text-white/90 font-semibold mb-6">
          🚀 ¡Último paso!
        </div>
        
        <h2 class="text-4xl lg:text-6xl font-bold mb-6">
          ¿Listo para el
          <span class="block text-burger-sesame">mejor sabor</span>
          <span class="block">de tu vida?</span>
        </h2>
        
        <p class="text-xl lg:text-2xl text-white/90 mb-10 max-w-3xl mx-auto">
          Más de <span class="font-bold text-burger-sesame">50,000 hamburguesas</span> entregadas con sonrisas. 
          ¡Sé parte de nuestra familia burger-lover!
        </p>
        
        <!-- Stats Row -->
        <div class="grid grid-cols-3 gap-8 mb-10 max-w-2xl mx-auto">
          <div>
            <div class="text-3xl font-bold text-burger-sesame">25min</div>
            <div class="text-sm text-white/80">Entrega promedio</div>
          </div>
          <div>
            <div class="text-3xl font-bold text-burger-sesame">4.9⭐</div>
            <div class="text-sm text-white/80">Calificación</div>
          </div>
          <div>
            <div class="text-3xl font-bold text-burger-sesame">10K+</div>
            <div class="text-sm text-white/80">Clientes felices</div>
          </div>
        </div>
        
        <div class="flex flex-col sm:flex-row gap-6 justify-center items-center">
          <router-link to="/menu" class="btn bg-white text-burger-meat hover:bg-burger-sesame hover:text-burger-meat text-xl font-bold px-10 py-5 rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 flex items-center space-x-2">
            <div class="w-6 h-6 rounded-full overflow-hidden">
              <img src="/images/burgerA1.PNG" alt="" class="w-full h-full object-cover" />
            </div>
            <span>¡Pedir Ahora!</span>
          </router-link>
          
          <router-link 
            v-if="!authStore.isAuthenticated"
            to="/auth/register" 
            class="btn border-2 border-white text-white hover:bg-white hover:text-burger-meat text-lg px-8 py-4 rounded-2xl font-semibold transition-all duration-300"
          >
            🎆 Crear Cuenta Gratis
          </router-link>
        </div>
        
        <!-- Special offer -->
        <div class="mt-8 inline-block bg-white/10 backdrop-blur-sm rounded-2xl px-6 py-3 text-white/90">
          <span class="text-sm">🎁 <strong>Oferta especial:</strong> 20% de descuento en tu primera orden</span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { toast } from '@/composables/useToast'
import ProductCard from '@/components/client/ProductCard.vue'
import { getCurrentStatus, generateStatusMessage, getAllSchedules } from '@/services/schedules'

// Stores
const authStore = useAuthStore()
const cartStore = useCartStore()

// State
const loading = ref(false)
const statusMessage = ref({
  text: 'Disponible ahora',
  type: 'loading',
  color: 'text-success-500'
})
const weekSchedule = ref({
  delivery: [],
  salon: []
})
const featuredProducts = ref([
  {
    id: 1,
    name: 'Burger Clásica',
    description: 'Carne 180g, lechuga, tomate, cebolla caramelizada y nuestra salsa secreta',
    price: 5990,
    emoji: '🍔',
    image: null,
    category: 'Clásicas',
    is_featured: true,
    is_available: true,
    badge: 'Más vendida',
    customizable: true,
    ingredients: [
      { id: 1, name: 'Pan de hamburguesa', category: 'base', required: true, price: 0, removable: false, emoji: '🍞' },
      { id: 2, name: 'Carne 180g', category: 'protein', required: true, price: 0, removable: false, quantity: 1, maxQuantity: 3, pricePerExtra: 1500, emoji: '🥩' },
      { id: 3, name: 'Queso Cheddar', category: 'cheese', required: false, price: 0, removable: true, quantity: 1, maxQuantity: 3, pricePerExtra: 500, emoji: '🧀' },
      { id: 4, name: 'Lechuga fresca', category: 'vegetable', required: false, price: 0, removable: true, emoji: '🥬' },
      { id: 5, name: 'Tomate', category: 'vegetable', required: false, price: 0, removable: true, emoji: '🍅' },
      { id: 6, name: 'Cebolla caramelizada', category: 'vegetable', required: false, price: 0, removable: true, emoji: '🧅' },
      { id: 7, name: 'Salsa secreta', category: 'sauce', required: false, price: 0, removable: true, emoji: '🥫' }
    ],
    extras: [
      { id: 101, name: 'Bacon crujiente', price: 800, category: 'protein', emoji: '🥓' },
      { id: 102, name: 'Aguacate', price: 600, category: 'vegetable', emoji: '🥑' },
      { id: 103, name: 'Huevo frito', price: 400, category: 'protein', emoji: '🍳' },
      { id: 104, name: 'Cebolla morada', price: 200, category: 'vegetable', emoji: '🧅' },
      { id: 105, name: 'Pepinillos', price: 300, category: 'vegetable', emoji: '🥒' }
    ]
  },
  {
    id: 2,
    name: 'Burger Cheese Deluxe',
    description: 'Doble carne, doble queso cheddar, bacon crujiente y papas fritas',
    price: 7990,
    emoji: '🧀',
    image: null,
    category: 'Premium',
    is_featured: true,
    is_available: true,
    badge: 'Premium',
    customizable: true,
    ingredients: [
      { id: 1, name: 'Pan brioche', category: 'base', required: true, price: 0, removable: false, emoji: '🍞' },
      { id: 2, name: 'Carne premium 180g', category: 'protein', required: true, price: 0, removable: false, quantity: 2, maxQuantity: 4, pricePerExtra: 1800, emoji: '🥩' },
      { id: 3, name: 'Queso Cheddar', category: 'cheese', required: false, price: 0, removable: true, quantity: 2, maxQuantity: 4, pricePerExtra: 500, emoji: '🧀' },
      { id: 8, name: 'Bacon crujiente', category: 'protein', required: false, price: 0, removable: true, emoji: '🥓' },
      { id: 4, name: 'Lechuga', category: 'vegetable', required: false, price: 0, removable: true, emoji: '🥬' },
      { id: 5, name: 'Tomate', category: 'vegetable', required: false, price: 0, removable: true, emoji: '🍅' }
    ],
    extras: [
      { id: 106, name: 'Queso azul', price: 700, category: 'cheese', emoji: '🧀' },
      { id: 107, name: 'Cebolla crispy', price: 400, category: 'vegetable', emoji: '🧅' },
      { id: 108, name: 'Salsa BBQ', price: 200, category: 'sauce', emoji: '🍶' }
    ]
  },
  {
    id: 3,
    name: 'BBQ Burger',
    description: 'Carne premium, salsa BBQ casera, aros de cebolla y queso ahumado',
    price: 6990,
    emoji: '🍖',
    image: null,
    category: 'Especiales',
    is_featured: true,
    is_available: true,
    badge: 'Especial',
    customizable: true,
    ingredients: [
      { id: 1, name: 'Pan artesanal', category: 'base', required: true, price: 0, removable: false, emoji: '🍞' },
      { id: 2, name: 'Carne premium', category: 'protein', required: true, price: 0, removable: false, quantity: 1, maxQuantity: 3, pricePerExtra: 1600, emoji: '🥩' },
      { id: 9, name: 'Queso ahumado', category: 'cheese', required: false, price: 0, removable: true, emoji: '🧀' },
      { id: 10, name: 'Aros de cebolla', category: 'vegetable', required: false, price: 0, removable: true, emoji: '🧅' },
      { id: 11, name: 'Salsa BBQ casera', category: 'sauce', required: false, price: 0, removable: true, emoji: '🍶' }
    ]
  },
  {
    id: 4,
    name: 'Veggie Burger',
    description: 'Hamburguesa vegetal, aguacate, rúcula, tomate cherry y mayo de hierbas',
    price: 5490,
    emoji: '🥒',
    image: null,
    category: 'Vegetarianas',
    is_featured: true,
    is_available: true,
    badge: 'Veggie',
    customizable: true,
    ingredients: [
      { id: 1, name: 'Pan integral', category: 'base', required: true, price: 0, removable: false, emoji: '🍞' },
      { id: 12, name: 'Hamburguesa vegetal', category: 'protein', required: true, price: 0, removable: false, emoji: '🥒' },
      { id: 13, name: 'Aguacate', category: 'vegetable', required: false, price: 0, removable: true, emoji: '🥑' },
      { id: 14, name: 'Rúcula', category: 'vegetable', required: false, price: 0, removable: true, emoji: '🥬' },
      { id: 15, name: 'Tomate cherry', category: 'vegetable', required: false, price: 0, removable: true, emoji: '🍅' },
      { id: 16, name: 'Mayo de hierbas', category: 'sauce', required: false, price: 0, removable: true, emoji: '🥫' }
    ]
  },
  {
    id: 5,
    name: 'Papas Deluxe',
    description: 'Papas súper crujientes con queso cheddar, bacon y cebollino',
    price: 3990,
    emoji: '🍟',
    image: null,
    category: 'Acompañamientos',
    is_featured: true,
    is_available: true,
    badge: 'Acompañamiento'
  },
  {
    id: 6,
    name: 'Milkshake Oreo',
    description: 'Batido cremoso de vainilla con galletas Oreo trituradas y crema batida',
    price: 2990,
    emoji: '🥤',
    image: null,
    category: 'Bebidas',
    is_featured: true,
    is_available: true,
    badge: 'Postre'
  }
])

// Methods
const addToCart = (product, quantity = 1, customizations = {}) => {
  cartStore.addItem(product, quantity, customizations)
  
  // Show beautiful toast notification
  toast.burgerAdded(product.name)
}

const loadFeaturedProducts = async () => {
  loading.value = true
  try {
    // Here you would fetch from the API
    // const response = await productsApi.getFeatured()
    // featuredProducts.value = response.products
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000))
  } catch (error) {
    console.error('Error loading featured products:', error)
  } finally {
    loading.value = false
  }
}

const loadCurrentStatus = async () => {
  try {
    console.log('🕒 Cargando estado actual de horarios...')
    const status = await getCurrentStatus()
    const message = generateStatusMessage(status)
    statusMessage.value = message
    
    console.log('✅ Estado de horarios cargado:', message)
  } catch (error) {
    console.error('❌ Error al cargar estado de horarios:', error)
    // Mantener mensaje por defecto en caso de error
    statusMessage.value = {
      text: 'Consultando horarios...',
      type: 'loading',
      color: 'text-gray-500'
    }
  }
}

const loadWeekSchedule = async () => {
  try {
    console.log('📅 Cargando horarios de la semana...')
    const data = await getAllSchedules()
    weekSchedule.value = data.schedules
    
    console.log('✅ Horarios de la semana cargados:', data.schedules)
  } catch (error) {
    console.error('❌ Error al cargar horarios de la semana:', error)
  }
}

// Helper functions for schedule table
const isToday = (dayName) => {
  const today = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][new Date().getDay()]
  return dayName === today
}

const getCurrentDayIndicator = (dayName) => {
  if (isToday(dayName)) {
    return 'bg-burger-golden animate-pulse'
  }
  return 'bg-gray-300'
}

const scrollToSchedules = () => {
  const schedulesSection = document.getElementById('schedules')
  if (schedulesSection) {
    schedulesSection.scrollIntoView({ 
      behavior: 'smooth',
      block: 'start'
    })
  }
}

onMounted(() => {
  loadFeaturedProducts()
  loadCurrentStatus()
  loadWeekSchedule()
})
</script>