import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

// Layouts
import ClientLayout from '@/layouts/ClientLayout.vue'
import AdminLayout from '@/layouts/AdminLayout.vue'
import AuthLayout from '@/layouts/AuthLayout.vue'

// Client Views
import Home from '@/views/client/Home.vue'
import Menu from '@/views/client/Menu.vue'
import Cart from '@/views/client/Cart.vue'
import Checkout from '@/views/client/Checkout.vue'
import Orders from '@/views/client/Orders.vue'
import Profile from '@/views/client/Profile.vue'

// Admin Views
import Dashboard from '@/views/admin/Dashboard.vue'
import Products from '@/views/admin/Products.vue'
import AdminOrders from '@/views/admin/Orders.vue'
import Customers from '@/views/admin/Customers.vue'
import Reports from '@/views/admin/Reports.vue'
import Settings from '@/views/admin/Settings.vue'
import DeliveryZones from '@/views/admin/DeliveryZones.vue'
import Schedules from '@/views/admin/Schedules.vue'

// Auth Views
import Login from '@/views/auth/Login.vue'
import Register from '@/views/auth/Register.vue'

const routes = [
  // Redirect root to client home
  {
    path: '/',
    redirect: '/home'
  },
  
  // Client routes
  {
    path: '/',
    component: ClientLayout,
    children: [
      {
        path: 'home',
        name: 'Home',
        component: Home
      },
      {
        path: 'menu',
        name: 'Menu',
        component: Menu
      },
      {
        path: 'cart',
        name: 'Cart',
        component: Cart
      },
      {
        path: 'checkout',
        name: 'Checkout',
        component: Checkout
        // Sin restricción de autenticación - checkout simplificado
      },
      {
        path: 'orders',
        name: 'Orders',
        component: Orders,
        meta: { requiresAuth: true }
      },
      {
        path: 'profile',
        name: 'Profile',
        component: Profile,
        meta: { requiresAuth: true }
      }
    ]
  },

  // Admin routes
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      {
        path: '',
        redirect: '/admin/dashboard'
      },
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: Dashboard
      },
      {
        path: 'products',
        name: 'AdminProducts',
        component: Products
      },
      {
        path: 'orders',
        name: 'AdminOrders',
        component: AdminOrders
      },
      {
        path: 'customers',
        name: 'AdminCustomers',
        component: Customers
      },
      {
        path: 'reports',
        name: 'AdminReports',
        component: Reports
      },
      {
        path: 'settings',
        name: 'AdminSettings',
        component: Settings
      },
      {
        path: 'zones',
        name: 'AdminDeliveryZones',
        component: DeliveryZones
      },
      {
        path: 'schedules',
        name: 'AdminSchedules',
        component: Schedules
      }
    ]
  },

  // Auth routes
  {
    path: '/auth',
    component: AuthLayout,
    children: [
      {
        path: 'login',
        name: 'Login',
        component: Login,
        meta: { hideForAuth: true }
      },
      {
        path: 'register',
        name: 'Register',
        component: Register,
        meta: { hideForAuth: true }
      }
    ]
  },

  // Catch all 404
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

// Navigation guards
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  
  // Initialize auth state if not already done
  if (!authStore.initialized) {
    await authStore.initialize()
  }

  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  const requiresAdmin = to.matched.some(record => record.meta.requiresAdmin)
  const hideForAuth = to.matched.some(record => record.meta.hideForAuth)

  // Redirect authenticated users away from auth pages
  if (hideForAuth && authStore.isAuthenticated) {
    if (authStore.user.role === 'admin') {
      next('/admin/dashboard')
    } else {
      next('/home')
    }
    return
  }

  // Check if route requires authentication
  if (requiresAuth && !authStore.isAuthenticated) {
    next('/auth/login')
    return
  }

  // Check if route requires admin privileges
  if (requiresAdmin && (!authStore.isAuthenticated || authStore.user.role !== 'admin')) {
    next('/home')
    return
  }

  next()
})

export default router