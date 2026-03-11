// cart.js - Página del carrito (cart.html)

var DOMICILIO = 5.00

document.addEventListener('DOMContentLoaded', function() {
    renderCarrito()
})

function renderCarrito() {
    var carrito = obtenerCarrito()
    var tbody   = document.getElementById('carrito-items')
    if (!tbody) return

    tbody.innerHTML = ''

    if (carrito.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:30px">Tu carrito está vacío. <a href="index.html">¡Agrega productos!</a></td></tr>'
    } else {
        carrito.forEach(function(item) {
            var tr = document.createElement('tr')
            tr.innerHTML =
                '<td>' +
                    '<button onclick="quitarItem(\'' + item.id + '\')" class="btn btn-danger btn-sm" style="margin-right:8px">✕</button>' +
                    '<img src="' + item.imagen + '" alt="' + item.nombre + '" style="width:50px;height:50px;object-fit:cover;border-radius:4px;margin-right:8px">' +
                    item.nombre +
                '</td>' +
                '<td>$' + parseFloat(item.precio).toFixed(2) + '</td>' +
                '<td>' +
                    '<input type="number" value="' + item.cantidad + '" min="1" ' +
                    'style="width:70px" class="form-control" ' +
                    'onchange="cambiarCantidad(\'' + item.id + '\', this.value)">' +
                '</td>' +
                '<td>$' + (item.precio * item.cantidad).toFixed(2) + '</td>'
            tbody.appendChild(tr)
        })
    }

    actualizarResumen()
}

function actualizarResumen() {
    var resultado = calcularTotal(DOMICILIO, 0)

    var elSub  = document.getElementById('subtotal-resumen')
    var elDom  = document.getElementById('domicilio-resumen')
    var elDesc = document.getElementById('descuento-resumen')
    var elTot  = document.getElementById('total-resumen')

    if (elSub)  elSub.textContent  = '$' + resultado.subtotal.toFixed(2)
    if (elDom)  elDom.textContent  = '$' + resultado.domicilio.toFixed(2)
    if (elDesc) elDesc.textContent = '$' + resultado.descuento.toFixed(2)
    if (elTot)  elTot.textContent  = '$' + resultado.total.toFixed(2)
}

function cambiarCantidad(id, val) {
    var qty = parseInt(val)
    if (isNaN(qty) || qty < 1) qty = 1
    actualizarCantidad(id, qty)
    renderCarrito()
    actualizarContador()
}

function quitarItem(id) {
    eliminarDelCarrito(id)
    renderCarrito()
    actualizarContador()
}
