// thankyou.js - Página de confirmación (thankyou.html)
// NOTA: carrito.js NO se carga en thankyou.html, por eso limpiarCarrito está aquí también

document.addEventListener('DOMContentLoaded', function() {

    // Mostrar número de pedido
    var numEl = document.getElementById('numero-pedido-final')
    if (numEl) {
        var num = localStorage.getItem('numeroPedido') || '---'
        numEl.textContent = '#PED-' + String(num).padStart(6, '0')
    }

    // Mostrar tiempo de entrega
    var tiempoEl = document.getElementById('tiempo-entrega')
    if (tiempoEl) {
        tiempoEl.textContent = localStorage.getItem('tiempoEntrega') || '30-45 minutos'
    }

    // Limpiar localStorage
    localStorage.removeItem('numeroPedido')
    localStorage.removeItem('tiempoEntrega')
    localStorage.removeItem('carrito')
})
