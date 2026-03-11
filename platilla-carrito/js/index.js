// index.js - Página principal

document.addEventListener('DOMContentLoaded', function() {

    // ── Agregar al carrito con delegación de eventos ─────────
    document.addEventListener('click', function(e) {
        var boton = e.target.closest('.btn-product')
        if (!boton) return
        e.preventDefault()
        e.stopPropagation()
        var tarjeta = boton.closest('.card.producto')
        if (!tarjeta) return
        agregarAlCarrito(tarjeta.dataset.id)
        renderDropdownCarrito()  // actualizar dropdown al agregar
    })

    // ── Toggle del dropdown del carrito ─────────────────────
    var divCarrito = document.querySelector('.carrito')
    var listCart   = document.querySelector('.list-cart')

    if (divCarrito && listCart) {
        // Ocultar por defecto
        listCart.style.display = 'none'

        divCarrito.style.cursor = 'pointer'
        divCarrito.addEventListener('click', function(e) {
            e.stopPropagation()
            var visible = listCart.style.display !== 'none'
            listCart.style.display = visible ? 'none' : 'block'
            if (!visible) renderDropdownCarrito()
        })

        // Cerrar al hacer click fuera
        document.addEventListener('click', function() {
            listCart.style.display = 'none'
        })

        listCart.addEventListener('click', function(e) {
            e.stopPropagation()
        })
    }

    // ── Llenar el dropdown con productos del carrito ─────────
    function renderDropdownCarrito() {
        var tbody = document.querySelector('.list-cart tbody')
        if (!tbody) return

        var carrito = obtenerCarrito()
        tbody.innerHTML = ''

        if (carrito.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:10px;color:#666">Carrito vacío</td></tr>'
        } else {
            carrito.forEach(function(item) {
                var tr = document.createElement('tr')
                tr.innerHTML =
                    '<td>' + item.id + '</td>' +
                    '<td><img src="' + item.imagen + '" style="width:35px;height:35px;object-fit:cover;border-radius:4px"></td>' +
                    '<td style="font-size:12px">' + item.nombre + ' x' + item.cantidad + '</td>' +
                    '<td style="font-size:12px">$' + (item.precio * item.cantidad).toFixed(2) + '</td>'
                tbody.appendChild(tr)
            })
        }

        // Botón "Ver carrito completo" — agregar solo una vez
        var btnExistente = document.querySelector('.list-cart .btn-ir-carrito')
        if (!btnExistente) {
            var tfoot = document.createElement('tfoot')
            tfoot.innerHTML =
                '<tr><td colspan="4" style="text-align:center;padding:8px">' +
                    '<a href="cart.html" class="btn btn-warning btn-sm btn-ir-carrito" style="width:100%">🛒 Ver carrito</a>' +
                '</td></tr>'
            document.querySelector('.list-cart').appendChild(tfoot)
        }
    }

    // Renderizar al cargar por si hay productos guardados
    renderDropdownCarrito()
})
