import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCartStore = defineStore('cart', () => {
  // State
  const items = ref([])
  const deliveryZone = ref(null)
  const deliveryAddress = ref('')
  const customerNotes = ref('')

  // Load cart from localStorage on initialization
  const loadCart = () => {
    try {
      const savedCart = localStorage.getItem('cart')
      if (savedCart) {
        const cartData = JSON.parse(savedCart)
        items.value = cartData.items || []
        deliveryZone.value = cartData.deliveryZone || null
        deliveryAddress.value = cartData.deliveryAddress || ''
        customerNotes.value = cartData.customerNotes || ''
      }
    } catch (error) {
      console.error('Error loading cart from localStorage:', error)
    }
  }

  // Save cart to localStorage
  const saveCart = () => {
    try {
      const cartData = {
        items: items.value,
        deliveryZone: deliveryZone.value,
        deliveryAddress: deliveryAddress.value,
        customerNotes: customerNotes.value
      }
      localStorage.setItem('cart', JSON.stringify(cartData))
    } catch (error) {
      console.error('Error saving cart to localStorage:', error)
    }
  }

  // Getters
  const itemsCount = computed(() => {
    return items.value.reduce((total, item) => total + item.quantity, 0)
  })

  const subtotal = computed(() => {
    return items.value.reduce((total, item) => {
      return total + (item.price * item.quantity)
    }, 0)
  })

  const deliveryCost = computed(() => {
    if (!deliveryZone.value) return 0
    return deliveryZone.value.cost || 0
  })

  const total = computed(() => {
    return subtotal.value + deliveryCost.value
  })

  const isEmpty = computed(() => items.value.length === 0)

  // Actions
  const addItem = (product, quantity = 1, customizations = {}) => {
    const existingItemIndex = items.value.findIndex(item => 
      item.id === product.id && 
      JSON.stringify(item.customizations) === JSON.stringify(customizations)
    )

    if (existingItemIndex > -1) {
      items.value[existingItemIndex].quantity += quantity
    } else {
      const newItem = {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category,
        quantity,
        customizations,
        addedAt: new Date().toISOString()
      }
      items.value.push(newItem)
    }

    saveCart()
  }

  const removeItem = (itemIndex) => {
    if (itemIndex >= 0 && itemIndex < items.value.length) {
      items.value.splice(itemIndex, 1)
      saveCart()
    }
  }

  const updateQuantity = (itemIndex, newQuantity) => {
    if (itemIndex >= 0 && itemIndex < items.value.length) {
      if (newQuantity <= 0) {
        removeItem(itemIndex)
      } else {
        items.value[itemIndex].quantity = newQuantity
        saveCart()
      }
    }
  }

  const clearCart = () => {
    items.value = []
    deliveryZone.value = null
    deliveryAddress.value = ''
    customerNotes.value = ''
    localStorage.removeItem('cart')
  }

  const setDeliveryZone = (zone) => {
    deliveryZone.value = zone
    saveCart()
  }

  const setDeliveryAddress = (address) => {
    deliveryAddress.value = address
    saveCart()
  }

  const setCustomerNotes = (notes) => {
    customerNotes.value = notes
    saveCart()
  }

  const getItemById = (productId) => {
    return items.value.find(item => item.id === productId)
  }

  const getItemQuantity = (productId, customizations = {}) => {
    const item = items.value.find(item => 
      item.id === productId && 
      JSON.stringify(item.customizations) === JSON.stringify(customizations)
    )
    return item ? item.quantity : 0
  }

  const canAddItem = (product, quantity = 1) => {
    // Check if product is available
    if (!product.available) return false
    
    // Check stock if applicable
    if (product.stock !== undefined && product.stock !== null) {
      const currentQuantity = getItemQuantity(product.id)
      return (currentQuantity + quantity) <= product.stock
    }
    
    return true
  }

  const validateCart = () => {
    const errors = []

    if (isEmpty.value) {
      errors.push('El carrito está vacío')
    }

    if (!deliveryZone.value) {
      errors.push('Debe seleccionar una zona de entrega')
    }

    if (!deliveryAddress.value.trim()) {
      errors.push('Debe proporcionar una dirección de entrega')
    }

    // Validate individual items
    items.value.forEach((item, index) => {
      if (item.quantity <= 0) {
        errors.push(`El producto ${item.name} tiene cantidad inválida`)
      }
    })

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  const getOrderSummary = () => {
    return {
      items: items.value,
      itemsCount: itemsCount.value,
      subtotal: subtotal.value,
      deliveryCost: deliveryCost.value,
      total: total.value,
      deliveryZone: deliveryZone.value,
      deliveryAddress: deliveryAddress.value,
      customerNotes: customerNotes.value
    }
  }

  // Initialize cart
  loadCart()

  return {
    // State
    items,
    deliveryZone,
    deliveryAddress,
    customerNotes,

    // Getters
    itemsCount,
    subtotal,
    deliveryCost,
    total,
    isEmpty,

    // Actions
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    setDeliveryZone,
    setDeliveryAddress,
    setCustomerNotes,
    getItemById,
    getItemQuantity,
    canAddItem,
    validateCart,
    getOrderSummary,
    loadCart,
    saveCart
  }
})