<template>
  <div class="min-h-screen bg-gray-50 flex">
    <!-- Sidebar -->
    <div class="w-64 bg-white shadow-lg">
      <div class="flex flex-col h-full">
        <!-- Header -->
        <div class="px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700">
          <div class="flex items-center">
            <div class="text-2xl font-bold text-white">🍔</div>
            <div class="ml-3">
              <h2 class="text-lg font-bold text-white">OrderFlow</h2>
              <p class="text-xs text-blue-100">Panel Admin</p>
            </div>
          </div>
        </div>
        
        <!-- Navigation -->
        <nav class="flex-1 px-4 py-6 space-y-2">
          <router-link
            to="/admin/dashboard"
            class="nav-item"
            :class="{ 'nav-item-active': $route.name === 'AdminDashboard' }"
          >
            <span class="text-lg">📊</span>
            <span class="ml-3">Dashboard</span>
          </router-link>
          
          <router-link
            to="/admin/orders"
            class="nav-item"
            :class="{ 'nav-item-active': $route.name === 'AdminOrders' }"
          >
            <span class="text-lg">📦</span>
            <span class="ml-3">Pedidos</span>
          </router-link>
          
          <router-link
            to="/admin/products"
            class="nav-item"
            :class="{ 'nav-item-active': $route.name === 'AdminProducts' }"
          >
            <span class="text-lg">🍕</span>
            <span class="ml-3">Productos</span>
          </router-link>
          
          <router-link
            to="/admin/zones"
            class="nav-item"
            :class="{ 'nav-item-active': $route.name === 'AdminDeliveryZones' }"
          >
            <span class="text-lg">🗺️</span>
            <span class="ml-3">Zonas de Entrega</span>
          </router-link>
          
          <router-link
            to="/admin/schedules"
            class="nav-item"
            :class="{ 'nav-item-active': $route.name === 'AdminSchedules' }"
          >
            <span class="text-lg">⏰</span>
            <span class="ml-3">Horarios</span>
          </router-link>
          
          <router-link
            to="/admin/customers"
            class="nav-item"
            :class="{ 'nav-item-active': $route.name === 'AdminCustomers' }"
          >
            <span class="text-lg">👥</span>
            <span class="ml-3">Clientes</span>
          </router-link>
          
          <router-link
            to="/admin/reports"
            class="nav-item"
            :class="{ 'nav-item-active': $route.name === 'AdminReports' }"
          >
            <span class="text-lg">📈</span>
            <span class="ml-3">Reportes</span>
          </router-link>
          
          <router-link
            to="/admin/settings"
            class="nav-item"
            :class="{ 'nav-item-active': $route.name === 'AdminSettings' }"
          >
            <span class="text-lg">⚙️</span>
            <span class="ml-3">Configuración</span>
          </router-link>
        </nav>
        
        <!-- User section -->
        <div class="px-4 py-4 border-t border-gray-200">
          <div class="flex items-center">
            <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
              <span class="text-sm font-bold text-white">A</span>
            </div>
            <div class="ml-3 flex-1">
              <p class="text-sm font-medium text-gray-900">Admin</p>
              <p class="text-xs text-gray-500">Administrador</p>
            </div>
            <router-link 
              to="/home"
              class="text-gray-400 hover:text-gray-600 transition-colors"
              title="Volver al sitio"
            >
              <span class="text-lg">🏠</span>
            </router-link>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Main content -->
    <div class="flex-1 overflow-hidden">
      <main class="h-full">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
// Admin layout with sidebar navigation
</script>

<style scoped>
.nav-item {
  @apply flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors;
}

.nav-item-active {
  @apply bg-blue-50 text-blue-700 hover:bg-blue-100;
}
</style>
