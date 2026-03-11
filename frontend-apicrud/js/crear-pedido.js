// ============================================================
// crear-pedido.js - Módulo para crear pedidos en el dashboard
// ============================================================

const d = document

// Referencias a elementos del DOM
const selectCliente      = d.getElementById("id_cliente")
const selectMetodoPago   = d.getElementById("metodo_pago")
const selectProducto     = d.getElementById("producto-select")
const inputCantidad      = d.getElementById("cantidad-producto")
const btnAgregar         = d.getElementById("btn-agregar-producto")
const tablaBody          = d.querySelector("#tabla-carrito tbody")
const inputDescuento     = d.getElementById("descuento")
const inputAumento       = d.getElementById("aumento")
const spanTotal          = d.getElementById("total-pedido")
const formulario         = d.getElementById("formulario-pedido")

// Lista interna de productos seleccionados
let productosEnPedido = []

// Al cargar la pagina
d.addEventListener("DOMContentLoaded", () => {
    cargarClientes()
    cargarProductos()
})

// Cargar clientes en el select
async function cargarClientes() {
    try {
        const res = await fetch("http://localhost:3000/api/clientes", {
            headers: { "Content-Type": "application/json" }
        })
        if (!res.ok) throw new Error("Error al cargar clientes")
        const clientes = await res.json()
        clientes.forEach(c => {
            const opt = d.createElement("option")
            opt.value = c.id_cliente
            opt.textContent = c.nombre + " " + c.apellido + " - " + c.email
            selectCliente.appendChild(opt)
        })
    } catch (err) {
        console.error("cargarClientes:", err)
        alert("No se pudieron cargar los clientes. Verifica que el backend este corriendo.")
    }
}

// Cargar productos en el select
async function cargarProductos() {
    try {
        const res = await fetch("http://localhost:3000/api/productos", {
            headers: { "Content-Type": "application/json" }
        })
        if (!res.ok) throw new Error("Error al cargar productos")
        const productos = await res.json()
        productos.forEach(p => {
            const opt = d.createElement("option")
            opt.value = p.id
            opt.textContent = p.nombre + "  -  $" + parseFloat(p.precio).toFixed(2)
            opt.dataset.precio = p.precio
            opt.dataset.nombre = p.nombre
            selectProducto.appendChild(opt)
        })
    } catch (err) {
        console.error("cargarProductos:", err)
        alert("No se pudieron cargar los productos.")
    }
}

// Boton Agregar producto
btnAgregar.addEventListener("click", () => {
    const idSel = selectProducto.value
    if (!idSel) {
        alert("Selecciona un producto primero")
        return
    }

    const optSeleccionada = selectProducto.options[selectProducto.selectedIndex]
    const idProducto  = parseInt(idSel)
    const nombre      = optSeleccionada.dataset.nombre
    const precio      = parseFloat(optSeleccionada.dataset.precio)
    const cantidad    = parseInt(inputCantidad.value) || 1

    // Si ya existe en la lista, sumar cantidad
    const existente = productosEnPedido.find(p => p.id_producto === idProducto)
    if (existente) {
        existente.cantidad += cantidad
        existente.subtotal  = existente.cantidad * existente.precio
    } else {
        productosEnPedido.push({
            id_producto: idProducto,
            nombre,
            precio,
            cantidad,
            subtotal: precio * cantidad
        })
    }

    selectProducto.value = ""
    inputCantidad.value  = 1

    renderTabla()
    actualizarTotal()
})

// Renderizar tabla de productos del pedido
function renderTabla() {
    tablaBody.innerHTML = ""

    if (productosEnPedido.length === 0) {
        tablaBody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">No hay productos agregados aun</td></tr>'
        return
    }

    productosEnPedido.forEach((pro, idx) => {
        const tr = d.createElement("tr")
        tr.innerHTML = '<td>' + pro.nombre + '</td>' +
            '<td>$' + pro.precio.toFixed(2) + '</td>' +
            '<td><input type="number" value="' + pro.cantidad + '" min="1" class="form-control form-control-sm" style="width:75px" onchange="cambiarCantidad(' + idx + ', this.value)"></td>' +
            '<td><strong>$' + pro.subtotal.toFixed(2) + '</strong></td>' +
            '<td><button type="button" class="btn btn-danger btn-sm" onclick="quitarProducto(' + idx + ')" title="Eliminar"><i class="fas fa-trash"></i></button></td>'
        tablaBody.appendChild(tr)
    })
}

// Cambiar cantidad desde la tabla
function cambiarCantidad(idx, val) {
    let qty = parseInt(val)
    if (isNaN(qty) || qty < 1) qty = 1
    productosEnPedido[idx].cantidad = qty
    productosEnPedido[idx].subtotal = qty * productosEnPedido[idx].precio
    renderTabla()
    actualizarTotal()
}

// Quitar producto de la tabla
function quitarProducto(idx) {
    productosEnPedido.splice(idx, 1)
    renderTabla()
    actualizarTotal()
}

// Calcular y mostrar total
function actualizarTotal() {
    const subtotal  = productosEnPedido.reduce((s, p) => s + p.subtotal, 0)
    const descuento = parseFloat(inputDescuento.value) || 0
    const aumento   = parseFloat(inputAumento.value)   || 0
    const total     = subtotal - descuento + aumento
    spanTotal.textContent = "$" + total.toFixed(2)
    return total
}

inputDescuento.addEventListener("input", actualizarTotal)
inputAumento.addEventListener("input", actualizarTotal)

// Enviar pedido
formulario.addEventListener("submit", async (e) => {
    e.preventDefault()

    if (!selectCliente.value || selectCliente.value === "Seleccionar Cliente") {
        alert("Selecciona un cliente")
        return
    }
    if (!selectMetodoPago.value || selectMetodoPago.value === "Seleccionar Metodo de Pago") {
        alert("Selecciona un metodo de pago")
        return
    }
    if (productosEnPedido.length === 0) {
        alert("Agrega al menos un producto al pedido")
        return
    }

    const total = actualizarTotal()

    const pedido = {
        id_cliente  : parseInt(selectCliente.value),
        metodo_pago : selectMetodoPago.value,
        estado      : "pendiente",
        total       : total,
        productos   : productosEnPedido.map(p => ({
            id_producto : p.id_producto,
            cantidad    : p.cantidad,
            precio      : p.precio,
            subtotal    : p.subtotal
        }))
    }

    console.log("Enviando pedido:", pedido)

    try {
        const res = await fetch("http://localhost:3000/api/pedidos", {
            method  : "POST",
            headers : { "Content-Type": "application/json" },
            body    : JSON.stringify(pedido)
        })

        if (res.ok) {
            const data = await res.json()
            console.log("Pedido creado:", data)
            alert("Pedido creado correctamente (ID: " + (data.id_pedido || data.id || "N/A") + ")")
            productosEnPedido = []
            location.href = "listado-pedidos.html"
        } else if (res.status === 406) {
            alert("Los datos enviados no son admitidos")
        } else {
            const err = await res.json().catch(() => ({}))
            alert("Error al crear el pedido: " + (err.message || res.status))
        }
    } catch (err) {
        console.error("Error de red:", err)
        alert("Error de conexion. Verifica que el backend este corriendo en puerto 3000.")
    }
})

// Exponer funciones al scope global (llamadas desde HTML inline)
window.cambiarCantidad = cambiarCantidad
window.quitarProducto  = quitarProducto
