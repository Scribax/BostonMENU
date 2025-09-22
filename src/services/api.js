import axios from 'axios'

// Base URL for API
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    console.error('API Error:', error)

    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response

      if (status === 401) {
        // Unauthorized - token might be invalid
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        window.location.href = '/auth/login'
      }

      // Return server error message
      return Promise.reject(data || { error: 'Error del servidor' })
    } else if (error.request) {
      // Network error
      return Promise.reject({
        error: 'Error de conexión',
        message: 'No se pudo conectar al servidor'
      })
    } else {
      // Request setup error
      return Promise.reject({
        error: 'Error de petición',
        message: error.message
      })
    }
  }
)

// Auth API
export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (profileData) => api.put('/auth/profile', profileData),
  changePassword: (passwordData) => api.put('/auth/change-password', passwordData),
  verifyToken: () => api.get('/auth/verify-token'),
}

// Products API
export const productsApi = {
  getAll: (params = {}) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  getFeatured: () => api.get('/products/featured'),
  getByCategory: (categoryId) => api.get(`/products/category/${categoryId}`),
  search: (query) => api.get('/products/search', { params: { q: query } }),
}

// Categories API
export const categoriesApi = {
  getAll: () => api.get('/categories'),
  getById: (id) => api.get(`/categories/${id}`),
}

// Orders API
export const ordersApi = {
  getAll: (params = {}) => api.get('/orders', { params }),
  getById: (id) => api.get(`/orders/${id}`),
  create: (orderData) => api.post('/orders', orderData),
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, { status }),
  cancel: (id) => api.delete(`/orders/${id}`),
}

// Delivery Zones API
export const deliveryZonesApi = {
  getAll: () => api.get('/delivery-zones'),
  getById: (id) => api.get(`/delivery-zones/${id}`),
  calculateCost: (zoneId, subtotal) => 
    api.post('/delivery-zones/calculate-cost', { zoneId, subtotal }),
}

// Admin API
export const adminApi = {
  // Dashboard
  getDashboard: () => api.get('/admin/dashboard'),
  
  // Products Management
  products: {
    getAll: (params = {}) => api.get('/admin/products', { params }),
    getById: (id) => api.get(`/admin/products/${id}`),
    create: (productData) => api.post('/admin/products', productData),
    update: (id, productData) => api.put(`/admin/products/${id}`, productData),
    delete: (id) => api.delete(`/admin/products/${id}`),
    uploadImage: (id, imageFile) => {
      const formData = new FormData()
      formData.append('image', imageFile)
      return api.post(`/admin/products/${id}/upload-image`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
    },
  },

  // Categories Management
  categories: {
    getAll: () => api.get('/admin/categories'),
    getById: (id) => api.get(`/admin/categories/${id}`),
    create: (categoryData) => api.post('/admin/categories', categoryData),
    update: (id, categoryData) => api.put(`/admin/categories/${id}`, categoryData),
    delete: (id) => api.delete(`/admin/categories/${id}`),
  },

  // Orders Management
  orders: {
    getAll: (params = {}) => api.get('/admin/orders', { params }),
    getById: (id) => api.get(`/admin/orders/${id}`),
    updateStatus: (id, status, notes) => 
      api.put(`/admin/orders/${id}/status`, { status, notes }),
    getStatistics: () => api.get('/admin/orders/statistics'),
  },

  // Users Management
  users: {
    getAll: (params = {}) => api.get('/admin/users', { params }),
    getById: (id) => api.get(`/admin/users/${id}`),
    update: (id, userData) => api.put(`/admin/users/${id}`, userData),
    activate: (id) => api.put(`/admin/users/${id}/activate`),
    deactivate: (id) => api.put(`/admin/users/${id}/deactivate`),
  },

  // Delivery Zones Management
  deliveryZones: {
    getAll: () => api.get('/admin/delivery-zones'),
    getById: (id) => api.get(`/admin/delivery-zones/${id}`),
    create: (zoneData) => api.post('/admin/delivery-zones', zoneData),
    update: (id, zoneData) => api.put(`/admin/delivery-zones/${id}`, zoneData),
    delete: (id) => api.delete(`/admin/delivery-zones/${id}`),
  },

  // Reports
  reports: {
    getSalesReport: (period) => api.get('/admin/reports/sales', { params: { period } }),
    getProductsReport: () => api.get('/admin/reports/products'),
    getCustomersReport: () => api.get('/admin/reports/customers'),
    exportData: (type, format = 'csv') => 
      api.get(`/admin/reports/export/${type}`, { params: { format } }),
  },

  // Settings
  settings: {
    getAll: () => api.get('/admin/settings'),
    update: (settings) => api.put('/admin/settings', settings),
  },
}

// Generic API helpers
export const apiHelpers = {
  // Upload file
  uploadFile: (file, endpoint = '/upload') => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post(endpoint, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },

  // Download file
  downloadFile: (url, filename) => {
    return api.get(url, { responseType: 'blob' }).then(response => {
      const blob = new Blob([response])
      const downloadUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(downloadUrl)
    })
  },
}

export default api