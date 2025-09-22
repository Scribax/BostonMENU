<template>
  <div class="p-8">
    <h1 class="text-4xl font-bold text-blue-600 mb-4">¡Tailwind CSS funciona! 🎉</h1>
    <div class="bg-blue-100 p-4 rounded-lg border border-blue-300 mb-4">
      <p class="text-blue-800">Si ves este cuadro azul con bordes redondeados, Tailwind está funcionando correctamente.</p>
    </div>
    
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
      <div class="bg-red-500 text-white p-4 rounded shadow-lg">Rojo</div>
      <div class="bg-green-500 text-white p-4 rounded shadow-lg">Verde</div>
      <div class="bg-purple-500 text-white p-4 rounded shadow-lg">Morado</div>
    </div>

    <button class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mt-4 transition-colors">
      Botón de prueba
    </button>
  </div>
</template>

<script setup>
// Componente de prueba para verificar que Tailwind CSS está funcionando
</script>