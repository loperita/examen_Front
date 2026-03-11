// checkout.js - Página de checkout (checkout.html)

var DOMICILIO_CHECKOUT = 5.00

document.addEventListener('DOMContentLoaded', function() {
    mostrarResumenCheckout()

    document.querySelectorAll('[name="metodo-pago"]').forEach(function(radio) {
        radio.addEventListener('change', recalcularTotal)
    })

    var form = document.getElementById('form-checkout')
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault()
            procesarPedido()
        })
    }
})

function mostrarResumenCheckout() {
    var carrito = obtenerCarrito()
    var detalle = document.getElementById('detalle-productos-checkout')
    if (!detalle) return

    detalle.innerHTML = ''

    if (carrito.length === 0) {
        detalle.innerHTML = '<p>Carrito vacío. <a href="index.html">Volver</a></p>'
        return
    }

    carrito.forEach(function(item) {
        var div = document.createElement('div')
        div.style.cssText = 'display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #eee;margin-bottom:6px'
        div.innerHTML =
            '<span>' +
                '<img src="' + item.imagen + '" style="width:34px;height:34px;object-fit:cover;border-radius:4px;margin-right:8px">' +
                item.nombre + ' x' + item.cantidad +
            '</span>' +
            '<strong>$' + (item.precio * item.cantidad).toFixed(2) + '</strong>'
        detalle.appendChild(div)
    })

    recalcularTotal()
}

function recalcularTotal() {
    var metodo    = document.querySelector('[name="metodo-pago"]:checked')
    var costo     = (metodo && metodo.value === 'contra-entrega') ? DOMICILIO_CHECKOUT : 0
    var resultado = calcularTotal(costo, 0)
    var elTotal   = document.getElementById('total-checkout')
    if (elTotal) elTotal.textContent = '$' + resultado.total.toFixed(2)
}

function procesarPedido() {
    var nombres   = document.getElementById('nombres-checkout').value.trim()
    var apellidos = document.getElementById('apellidos-checkout').value.trim()
    var email     = document.getElementById('email-checkout').value.trim()
    var celular   = document.getElementById('celular-checkout').value.trim()
    var direccion = document.getElementById('direccion-checkout').value.trim()
    var notas     = document.getElementById('notas-checkout') ? document.getElementById('notas-checkout').value.trim() : ''
    var metodo    = document.querySelector('[name="metodo-pago"]:checked')
    var metodoPago = metodo ? metodo.value : 'contra-entrega'

    if (!nombres || !apellidos || !email || !celular || !direccion) {
        alert('Por favor completa todos los campos obligatorios')
        return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert('El formato del correo electrónico no es válido')
        return
    }

    var carrito = obtenerCarrito()
    if (carrito.length === 0) {
        alert('Tu carrito está vacío')
        return
    }

    var costo     = metodoPago === 'contra-entrega' ? DOMICILIO_CHECKOUT : 0
    var resultado = calcularTotal(costo, 0)

    // Paso 1: intentar crear cliente
    // Si ya existe (409), buscar su id en GET /api/clientes por email
    fetch('http://localhost:3000/api/clientes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            nombre     : nombres,
            apellido   : apellidos,
            email      : email,
            celular    : celular,
            direccion  : direccion,
            descripcion: 'Pedido online'
        })
    })
    .then(function(res) {
        if (res.status === 409) {
            // Cliente ya existe → buscar por email en la lista
            return fetch('http://localhost:3000/api/clientes')
                .then(function(r) { return r.json() })
                .then(function(clientes) {
                    var existente = clientes.find(function(c) {
                        return c.email === email
                    })
                    if (!existente) throw new Error('No se pudo obtener el cliente existente')
                    // Devolver mismo formato que POST
                    return { id: existente.id_cliente }
                })
        }
        if (!res.ok) throw new Error('Error al crear cliente: ' + res.status)
        return res.json()
    })
    .then(function(dataCliente) {
        var idCliente = dataCliente.id || dataCliente.id_cliente

        return fetch('http://localhost:3000/api/pedidos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id_cliente  : parseInt(idCliente),
                metodo_pago : metodoPago,
                descuento   : 0,
                aumento     : costo,
                productos   : carrito.map(function(item) {
                    return {
                        id_producto : parseInt(item.id),
                        precio      : parseFloat(item.precio),
                        cantidad    : parseInt(item.cantidad)
                    }
                })
            })
        })
    })
    .then(function(res) {
        if (!res.ok) throw new Error('Error al crear pedido: ' + res.status)
        return res.json()
    })
    .then(function(dataPedido) {
        localStorage.setItem('numeroPedido', dataPedido.id || dataPedido.id_pedido || '---')
        localStorage.setItem('tiempoEntrega', '30-45 minutos')
        limpiarCarrito()
        window.location.href = 'thankyou.html'
    })
    .catch(function(error) {
        console.error('Error:', error)
        alert('Error al procesar el pedido: ' + error.message + '\nVerifica que el backend esté corriendo en puerto 3000.')
    })
}
