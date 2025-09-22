const fetch = require('node-fetch')

const testDeliveryAPI = async () => {
  console.log('🧪 Probando API de cálculo de delivery...')
  
  try {
    // Coordenadas de prueba (Coronel Segovia 45, San Rafael)
    const testCoords = {
      latitude: -34.6140,
      longitude: -68.3280
    }
    
    console.log('📍 Probando con coordenadas:', testCoords)
    
      const response = await fetch('http://localhost:3001/api/zones/calculate-delivery', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testCoords)
    })
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }
    
    const data = await response.json()
    
    console.log('\n✅ Respuesta de la API:')
    console.log(JSON.stringify(data, null, 2))
    
    if (data.success && data.zone) {
      console.log('\n🎯 Detalles de la zona:')
      console.log(`  ID: ${data.zone.id}`)
      console.log(`  Nombre: ${data.zone.name}`)
      console.log(`  Costo delivery: $${data.zone.delivery_cost}`)
      console.log(`  Mínimo gratis: $${data.zone.free_delivery_minimum}`)
      console.log(`  🎛️ Delivery gratis habilitado: ${data.zone.free_delivery_enabled ? 'SÍ' : 'NO'}`)
      console.log(`  Tiempo: ${data.zone.estimated_time}`)
      console.log(`  Distancia: ${data.distance}km`)
      
      if (data.zone.free_delivery_enabled === undefined) {
        console.log('\n❌ PROBLEMA: free_delivery_enabled es undefined!')
      } else if (data.zone.free_delivery_enabled === null) {
        console.log('\n❌ PROBLEMA: free_delivery_enabled es null!')
      } else {
        console.log(`\n✅ free_delivery_enabled tiene valor: ${data.zone.free_delivery_enabled}`)
      }
    }
    
  } catch (error) {
    console.error('❌ Error probando API:', error.message)
  }
}

testDeliveryAPI()