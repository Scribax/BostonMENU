import { createApp } from 'vue'
import Toast from '@/components/ui/Toast.vue'

let toastContainer = null
let toastId = 0

// Initialize toast container
const initToastContainer = () => {
  if (!toastContainer) {
    toastContainer = document.createElement('div')
    toastContainer.id = 'toast-container'
    toastContainer.className = 'fixed top-4 right-4 z-50 space-y-2'
    document.body.appendChild(toastContainer)
  }
}

const createToast = (options) => {
  initToastContainer()
  
  const id = `toast-${++toastId}`
  const toastElement = document.createElement('div')
  toastElement.id = id
  toastContainer.appendChild(toastElement)
  
  const app = createApp(Toast, {
    ...options,
    onClose: () => {
      app.unmount()
      if (toastElement.parentNode) {
        toastElement.parentNode.removeChild(toastElement)
      }
      if (options.onClose) {
        options.onClose()
      }
    },
    onAction: () => {
      if (options.onAction) {
        options.onAction()
      }
    }
  })
  
  app.mount(toastElement)
  
  return {
    close: () => {
      app.unmount()
      if (toastElement.parentNode) {
        toastElement.parentNode.removeChild(toastElement)
      }
    }
  }
}

export const useToast = () => {
  return {
    // Success toast for burger-related actions
    success: (title, message, options = {}) => {
      return createToast({
        type: 'success',
        title: `🍔 ${title}`,
        message,
        duration: 4000,
        ...options
      })
    },

    // Error toast
    error: (title, message, options = {}) => {
      return createToast({
        type: 'error',
        title: `😰 ${title}`,
        message,
        duration: 6000,
        ...options
      })
    },

    // Warning toast
    warning: (title, message, options = {}) => {
      return createToast({
        type: 'warning',
        title: `⚠️ ${title}`,
        message,
        duration: 5000,
        ...options
      })
    },

    // Info toast
    info: (title, message, options = {}) => {
      return createToast({
        type: 'info',
        title: `💡 ${title}`,
        message,
        duration: 4000,
        ...options
      })
    },

    // Specialized burger toasts
    burgerAdded: (productName) => {
      return createToast({
        type: 'success',
        title: '🤤 ¡Agregado al carrito!',
        message: `${productName} está esperándote`,
        duration: 3000,
        actionText: 'Ver Carrito'
      })
    },

    orderSuccess: (orderNumber) => {
      return createToast({
        type: 'success',
        title: '🎉 ¡Pedido confirmado!',
        message: `Orden #${orderNumber} - Llegará en 25 minutos`,
        duration: 8000,
        persistent: false,
        actionText: 'Rastrear Pedido'
      })
    },

    deliveryUpdate: (status) => {
      const messages = {
        preparing: '👨‍🍳 Tu hamburguesa está siendo preparada',
        ready: '📦 Tu pedido está listo para recoger',
        onWay: '🚗 El delivery está en camino',
        delivered: '🏠 ¡Tu pedido ha sido entregado!'
      }
      
      return createToast({
        type: 'info',
        title: '📱 Actualización de pedido',
        message: messages[status] || 'Estado del pedido actualizado',
        duration: 6000
      })
    },

    // Quick methods
    burgerError: (message) => {
      return createToast({
        type: 'error',
        title: '😔 Oops...',
        message: message || 'Algo salió mal con tu pedido',
        duration: 5000
      })
    },

    outOfStock: (productName) => {
      return createToast({
        type: 'warning',
        title: '😭 Producto agotado',
        message: `Lo sentimos, ${productName} no está disponible ahora`,
        duration: 5000,
        actionText: 'Ver alternativas'
      })
    }
  }
}

// Global toast instance for direct usage
export const toast = useToast()