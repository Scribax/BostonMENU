<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-50 to-white">
    <!-- Header -->
    <header class="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200/50 shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Top bar -->
        <div class="flex items-center justify-between h-16">
          <!-- Logo -->
          <router-link to="/home" class="flex items-center space-x-3 group">
            <div class="relative w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105">
              <span class="text-white font-bold text-lg">OF</span>
              <div class="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-xl"></div>
            </div>
            <span class="text-xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">OrderFlow</span>
          </router-link>

          <!-- Navigation -->
          <nav class="hidden md:flex items-center space-x-1">
            <router-link 
              to="/home" 
              class="nav-link text-gray-600 hover:text-gray-900 hover:bg-gray-50 px-4 py-2 rounded-lg font-medium transition-all duration-200"
              :class="{ 'bg-primary-50 text-primary-700 shadow-sm': $route.name === 'Home' }"
            >
              Inicio
            </router-link>
            <router-link 
              to="/menu" 
              class="nav-link text-gray-600 hover:text-gray-900 hover:bg-gray-50 px-4 py-2 rounded-lg font-medium transition-all duration-200"
              :class="{ 'bg-primary-50 text-primary-700 shadow-sm': $route.name === 'Menu' }"
            >
              Menú
            </router-link>
          </nav>

          <!-- Right side actions -->
          <div class="flex items-center space-x-3">
            <!-- Cart button -->
            <button 
              @click="toggleCart"
              class="relative group p-3 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all duration-200"
            >
              <ShoppingCartIcon class="w-5 h-5" />
              <span 
                v-if="cartStore.itemsCount > 0"
                class="absolute -top-1 -right-1 bg-gradient-to-r from-primary-500 to-primary-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold shadow-lg animate-pulse"
              >
                {{ cartStore.itemsCount }}
              </span>
              <!-- Tooltip -->
              <div class="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                Ver carrito
              </div>
            </button>

            <!-- User menu -->
            <div class="relative" ref="userMenuRef">
              <button 
                v-if="authStore.isAuthenticated"
                @click="toggleUserMenu"
                class="flex items-center space-x-2 p-2 rounded-xl hover:bg-gray-50 transition-all duration-200 group"
              >
                <div class="relative w-8 h-8 bg-gradient-to-br from-primary-100 to-primary-200 text-primary-600 rounded-full flex items-center justify-center ring-2 ring-primary-100 group-hover:ring-primary-200 transition-all">
                  <UserIcon class="w-4 h-4" />
                  <div class="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent rounded-full"></div>
                </div>
                <span class="hidden md:block text-sm font-medium text-gray-700 group-hover:text-gray-900">
                  {{ authStore.user?.first_name }}
                </span>
                <ChevronDownIcon class="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" :class="{ 'rotate-180': showUserMenu }" />
              </button>

              <router-link 
                v-else
                to="/auth/login"
                class="btn bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white px-6 py-2.5 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
              >
                Iniciar Sesión
              </router-link>

              <!-- User dropdown -->
              <div 
                v-if="showUserMenu && authStore.isAuthenticated"
                class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50"
              >
                <router-link 
                  to="/profile" 
                  class="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  @click="showUserMenu = false"
                >
                  <UserIcon class="w-4 h-4 mr-3" />
                  Mi Perfil
                </router-link>
                <router-link 
                  to="/orders" 
                  class="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  @click="showUserMenu = false"
                >
                  <ClipboardDocumentListIcon class="w-4 h-4 mr-3" />
                  Mis Pedidos
                </router-link>
                <div class="border-t border-gray-100 my-1"></div>
                <button 
                  @click="handleLogout"
                  class="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <ArrowRightOnRectangleIcon class="w-4 h-4 mr-3" />
                  Cerrar Sesión
                </button>
              </div>
            </div>

            <!-- Mobile menu button -->
            <button 
              @click="toggleMobileMenu"
              class="md:hidden p-2 text-gray-600 hover:text-primary-600"
            >
              <Bars3Icon v-if="!showMobileMenu" class="w-6 h-6" />
              <XMarkIcon v-else class="w-6 h-6" />
            </button>
          </div>
        </div>

        <!-- Mobile menu -->
        <div 
          v-if="showMobileMenu"
          class="md:hidden border-t border-gray-200 py-4"
        >
          <nav class="flex flex-col space-y-2">
            <router-link 
              to="/home"
              class="px-4 py-2 text-gray-600 hover:text-primary-600 hover:bg-gray-50 rounded-lg transition-colors"
              @click="showMobileMenu = false"
            >
              Inicio
            </router-link>
            <router-link 
              to="/menu"
              class="px-4 py-2 text-gray-600 hover:text-primary-600 hover:bg-gray-50 rounded-lg transition-colors"
              @click="showMobileMenu = false"
            >
              Menú
            </router-link>
            <div v-if="!authStore.isAuthenticated" class="px-4 pt-2 border-t border-gray-200">
              <router-link 
                to="/auth/login"
                class="btn btn-primary w-full justify-center"
                @click="showMobileMenu = false"
              >
                Iniciar Sesión
              </router-link>
            </div>
          </nav>
        </div>
      </div>
    </header>

    <!-- Main content -->
    <main class="flex-1">
      <router-view />
    </main>

    <!-- Footer -->
    <footer class="bg-gradient-to-br from-gray-900 via-gray-800 to-burger-meat/20 text-white relative overflow-hidden">
      <!-- Background decoration -->
      <div class="absolute inset-0 opacity-5">
        <div class="absolute top-10 left-20 text-6xl">🍔</div>
        <div class="absolute bottom-10 right-32 text-5xl">🍟</div>
        <div class="absolute top-20 right-20 text-4xl">🥤</div>
      </div>
      
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <!-- Main footer content -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <!-- Company info -->
          <div class="lg:col-span-2">
            <div class="flex items-center space-x-3 mb-6">
              <div class="w-12 h-12 bg-gradient-to-br from-burger-golden to-burger-cheese rounded-2xl flex items-center justify-center shadow-lg">
                <span class="text-white font-bold text-xl">OF</span>
              </div>
              <div>
                <span class="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">OrderFlow</span>
                <p class="text-burger-golden text-sm font-semibold">🍔 La mejor hamburguesería</p>
              </div>
            </div>
            <p class="text-gray-300 mb-6 max-w-md leading-relaxed">
              Más de 10 años creando las hamburguesas más deliciosas de la ciudad. 
              Ingredientes frescos, carne premium y mucho amor en cada bocado.
            </p>
            
            <!-- Social media -->
            <div class="flex space-x-4">
              <a href="#" class="w-10 h-10 bg-white/10 hover:bg-burger-golden/20 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110">
                <span class="text-lg">📱</span>
              </a>
              <a href="#" class="w-10 h-10 bg-white/10 hover:bg-burger-golden/20 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110">
                <span class="text-lg">📷</span>
              </a>
              <a href="#" class="w-10 h-10 bg-white/10 hover:bg-burger-golden/20 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110">
                <span class="text-lg">📺</span>
              </a>
            </div>
          </div>

          <!-- Quick Links -->
          <div>
            <h3 class="text-lg font-bold mb-4 text-burger-golden">🍽️ Menú Rápido</h3>
            <ul class="space-y-3">
              <li><router-link to="/home" class="text-gray-300 hover:text-white hover:translate-x-1 transition-all duration-200 flex items-center">
                <span class="mr-2">🏠</span> Inicio
              </router-link></li>
              <li><router-link to="/menu" class="text-gray-300 hover:text-white hover:translate-x-1 transition-all duration-200 flex items-center">
                <span class="mr-2">🍔</span> Nuestras Burgers
              </router-link></li>
              <li><a href="#" class="text-gray-300 hover:text-white hover:translate-x-1 transition-all duration-200 flex items-center">
                <span class="mr-2">🔥</span> Ofertas Especiales
              </a></li>
              <li><a href="#" class="text-gray-300 hover:text-white hover:translate-x-1 transition-all duration-200 flex items-center">
                <span class="mr-2">❤️</span> Sobre Nosotros
              </a></li>
            </ul>
          </div>

          <!-- Contact & Hours -->
          <div>
            <h3 class="text-lg font-bold mb-4 text-burger-golden">📞 Contáctanos</h3>
            <div class="space-y-3">
              <div class="flex items-start space-x-3">
                <span class="text-burger-golden mt-0.5">📍</span>
                <div>
                  <p class="text-white font-medium">Av. Principal 123</p>
                  <p class="text-gray-300 text-sm">Santiago, Chile</p>
                </div>
              </div>
              <div class="flex items-center space-x-3">
                <span class="text-burger-golden">📞</span>
                <div>
                  <p class="text-white font-medium">+56 9 8765 4321</p>
                  <p class="text-gray-300 text-sm">WhatsApp disponible</p>
                </div>
              </div>
              <div class="flex items-center space-x-3">
                <span class="text-burger-golden">⏰</span>
                <div>
                  <p class="text-white font-medium">Lun - Dom</p>
                  <p class="text-gray-300 text-sm">11:00 - 23:00 hrs</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Guarantee section -->
        <div class="border-t border-gray-700/50 pt-8 mb-8">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div class="flex items-center justify-center space-x-3">
              <span class="text-2xl">🚀</span>
              <div class="text-left">
                <p class="text-white font-semibold">Entrega en 25min</p>
                <p class="text-gray-400 text-sm">O es gratis</p>
              </div>
            </div>
            <div class="flex items-center justify-center space-x-3">
              <span class="text-2xl">🏆</span>
              <div class="text-left">
                <p class="text-white font-semibold">100% Satisfacción</p>
                <p class="text-gray-400 text-sm">Garantía total</p>
              </div>
            </div>
            <div class="flex items-center justify-center space-x-3">
              <span class="text-2xl">🌡️</span>
              <div class="text-left">
                <p class="text-white font-semibold">Siempre Caliente</p>
                <p class="text-gray-400 text-sm">Bolsas térmicas</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom bar -->
        <div class="border-t border-gray-700/50 pt-8 flex flex-col md:flex-row justify-between items-center">
          <div class="flex items-center space-x-4 mb-4 md:mb-0">
            <p class="text-gray-400 text-sm">
              &copy; 2024 OrderFlow Burger House. Todos los derechos reservados.
            </p>
          </div>
          <div class="flex items-center space-x-6">
            <a href="#" class="text-gray-400 hover:text-white text-sm transition-colors">Políticas de Privacidad</a>
            <a href="#" class="text-gray-400 hover:text-white text-sm transition-colors">Términos de Servicio</a>
            <div class="flex items-center space-x-1">
              <span class="text-sm text-gray-400">Hecho con</span>
              <span class="text-red-500 animate-pulse">❤️</span>
              <span class="text-sm text-gray-400">y mucha hambre</span>
            </div>
          </div>
        </div>
      </div>
    </footer>

    <!-- Cart Sidebar -->
    <CartSidebar :show="showCart" @close="showCart = false" />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import {
  ShoppingCartIcon,
  UserIcon,
  Bars3Icon,
  XMarkIcon,
  ChevronDownIcon,
  ClipboardDocumentListIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/vue/24/outline'
import CartSidebar from '@/components/client/CartSidebar.vue'

const router = useRouter()
const authStore = useAuthStore()
const cartStore = useCartStore()

// Reactive state
const showCart = ref(false)
const showUserMenu = ref(false)
const showMobileMenu = ref(false)
const userMenuRef = ref(null)

// Methods
const toggleCart = () => {
  showCart.value = !showCart.value
}

const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
}

const toggleMobileMenu = () => {
  showMobileMenu.value = !showMobileMenu.value
}

const handleLogout = async () => {
  try {
    await authStore.logout()
    showUserMenu.value = false
    router.push('/home')
  } catch (error) {
    console.error('Logout error:', error)
  }
}

// Close dropdowns when clicking outside
const handleClickOutside = (event) => {
  if (userMenuRef.value && !userMenuRef.value.contains(event.target)) {
    showUserMenu.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>