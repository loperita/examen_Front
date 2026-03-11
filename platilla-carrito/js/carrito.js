// carrito.js - Funciones compartidas del carrito
// Se carga en index.html, cart.html, checkout.html

// Leer carrito del localStorage
function obtenerCarrito() {
    return JSON.parse(localStorage.getItem('carrito')) || []
}

// Guardar carrito en localStorage
function guardarCarrito(carrito) {
    localStorage.setItem('carrito', JSON.stringify(carrito))
}

// Agregar producto al carrito
function agregarAlCarrito(idProducto) {
    var tarjeta = document.querySelector('[data-id="' + idProducto + '"]')
    if (!tarjeta) return

    var id     = tarjeta.dataset.id
    var nombre = tarjeta.dataset.name
    var precio = parseFloat(tarjeta.dataset.price)
    var imagen = tarjeta.dataset.image

    var carrito   = obtenerCarrito()
    var existente = carrito.find(function(i) { return i.id == id })

    if (existente) {
        existente.cantidad += 1
    } else {
        carrito.push({ id: parseInt(id), nombre: nombre, precio: precio, cantidad: 1, imagen: imagen })
    }

    guardarCarrito(carrito)
    actualizarContador()
    mostrarNotificacion(nombre)
}

// Actualizar el contador de ítems en el navbar
function actualizarContador() {
    var carrito  = obtenerCarrito()
    var total    = carrito.reduce(function(s, i) { return s + i.cantidad }, 0)
    var contador = document.querySelector('.contar-pro')
    if (contador) contador.textContent = total
}

// Notificación verde flotante
function mostrarNotificacion(nombre) {
    var notif = document.getElementById('notif-carrito')
    if (!notif) {
        notif = document.createElement('div')
        notif.id = 'notif-carrito'
        notif.style.cssText = 'position:fixed;top:20px;right:20px;z-index:9999;background:#28a745;color:white;padding:12px 20px;border-radius:8px;font-weight:bold;font-size:14px;box-shadow:0 4px 12px rgba(0,0,0,0.3);transition:opacity 0.3s'
        document.body.appendChild(notif)
    }
    notif.textContent = '✓ ' + nombre + ' agregado al carrito'
    notif.style.opacity = '1'
    clearTimeout(notif._t)
    notif._t = setTimeout(function() { notif.style.opacity = '0' }, 2000)
}

// Cambiar cantidad de un producto
function actualizarCantidad(id, nuevaCantidad) {
    var carrito = obtenerCarrito()
    var item    = carrito.find(function(i) { return i.id == id })
    if (item) {
        item.cantidad = parseInt(nuevaCantidad)
        if (item.cantidad <= 0) {
            carrito = carrito.filter(function(i) { return i.id != id })
        }
    }
    guardarCarrito(carrito)
}

// Eliminar producto del carrito
function eliminarDelCarrito(id) {
    guardarCarrito(obtenerCarrito().filter(function(i) { return i.id != id }))
}

// Calcular totales
function calcularTotal(domicilio, descuento) {
    if (domicilio  === undefined) domicilio  = 5.00
    if (descuento  === undefined) descuento  = 0
    var carrito  = obtenerCarrito()
    var subtotal = carrito.reduce(function(s, i) { return s + (i.precio * i.cantidad) }, 0)
    var total    = subtotal + domicilio - descuento
    return { subtotal: subtotal, domicilio: domicilio, descuento: descuento, total: total }
}

// Limpiar carrito completo
function limpiarCarrito() {
    localStorage.removeItem('carrito')
}

// Inicializar contador en cada página
document.addEventListener('DOMContentLoaded', function() {
    actualizarContador()
})
