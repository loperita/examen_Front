// Variables globales
const d = document
let tablaPedidos = d.querySelector("#tabla-pedidos")
let searchInput  = d.querySelector(".form-control.hide-focus")

d.addEventListener('DOMContentLoaded', () => {
    getTablePedidos()
})

// Traer todos los pedidos y luego el detalle de cada uno para calcular el total
let getTablePedidos = async () => {
    try {
        let response = await fetch("http://localhost:3000/api/pedidos", {
            method: "GET",
            headers: { "Content-Type": "application/json" }
        })

        if (response.status === 204) {
            console.log("No hay pedidos")
            return
        }

        let pedidos = await response.json()
        console.log("Pedidos:", pedidos)

        // Por cada pedido, traer su detalle para calcular el total
        // GET /api/pedidos/:id devuelve pedido + pedido.detalles[]
        let pedidosConTotal = await Promise.all(
            pedidos.map(async (pedido) => {
                try {
                    let detRes = await fetch("http://localhost:3000/api/pedidos/" + pedido.id, {
                        headers: { "Content-Type": "application/json" }
                    })
                    if (!detRes.ok) return { ...pedido, total: 0 }
                    let detalle = await detRes.json()

                    // Calcular total: suma(precio * cantidad) - descuento + aumento
                    let subtotal = (detalle.detalles || []).reduce((sum, item) => {
                        return sum + (parseFloat(item.precio) * parseInt(item.cantidad))
                    }, 0)
                    let descuento = parseFloat(detalle.descuento || 0)
                    let aumento   = parseFloat(detalle.aumento   || 0)
                    let total     = subtotal - descuento + aumento

                    return { ...pedido, total }
                } catch (e) {
                    return { ...pedido, total: 0 }
                }
            })
        )

        // Guardar en localStorage para búsqueda offline
        localStorage.setItem("datosPedidos", JSON.stringify(pedidosConTotal))

        pedidosConTotal.forEach((dato, i) => addRowPedido(dato, i))

    } catch (error) {
        console.error("Error al cargar pedidos:", error)
        alert("No se pudo conectar con el servidor")
    }
}

// Renderizar fila en la tabla
let addRowPedido = (dato, i) => {
    let row = d.createElement("tr")

    let badgeColor = {
        pendiente:  "warning",
        procesando: "info",
        completado: "success",
        cancelado:  "danger"
    }[dato.estado] || "secondary"

    let nombreCliente = (dato.nombre && dato.apellido)
        ? dato.nombre + " " + dato.apellido
        : "Cliente #" + dato.id_cliente

    let fechaMostrada = dato.fecha
        ? dato.fecha.substring(0, 10)
        : dato.created_at
            ? dato.created_at.substring(0, 10)
            : "-"

    row.innerHTML =
        "<td>" + (i + 1) + "</td>" +
        "<td>" + nombreCliente + "</td>" +
        "<td>" + (dato.email || "-") + "</td>" +
        "<td>" + fechaMostrada + "</td>" +
        "<td><strong>$" + parseFloat(dato.total || 0).toFixed(2) + "</strong></td>" +
        "<td><span class='badge badge-" + badgeColor + "'>" + dato.estado + "</span></td>" +
        "<td>" +
            "<select class='form-control form-control-sm' onchange='cambiarEstado(" + dato.id + ", this.value)'>" +
                "<option value='pendiente'"  + (dato.estado === "pendiente"  ? " selected" : "") + ">Pendiente</option>"  +
                "<option value='procesando'" + (dato.estado === "procesando" ? " selected" : "") + ">Procesando</option>" +
                "<option value='completado'" + (dato.estado === "completado" ? " selected" : "") + ">Completado</option>" +
                "<option value='cancelado'"  + (dato.estado === "cancelado"  ? " selected" : "") + ">Cancelado</option>"  +
            "</select>" +
        "</td>"

    tablaPedidos.appendChild(row)
}

// PATCH /api/pedidos/:id/estado
let cambiarEstado = async (id, nuevoEstado) => {
    try {
        let response = await fetch("http://localhost:3000/api/pedidos/" + id + "/estado", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ estado: nuevoEstado })
        })

        if (response.ok) {
            alert("Estado del pedido #" + id + " actualizado a: " + nuevoEstado)
            clearDataTable()
            getTablePedidos()
        } else {
            let err = await response.json().catch(() => ({}))
            alert("Error al actualizar: " + (err.message || response.status))
        }
    } catch (error) {
        console.error("Error:", error)
        alert("Error de conexión al actualizar estado")
    }
}

let clearDataTable = () => {
    tablaPedidos.innerHTML = ""
}

// Búsqueda por nombre de cliente
if (searchInput) {
    searchInput.addEventListener("keyup", () => searchPedido())
}

let searchPedido = () => {
    let pedidos    = JSON.parse(localStorage.getItem("datosPedidos")) || []
    let textSearch = searchInput.value.toLowerCase()
    clearDataTable()
    let i = 0
    for (let pedido of pedidos) {
        let nombre = ((pedido.nombre || "") + " " + (pedido.apellido || "")).toLowerCase()
        if (nombre.indexOf(textSearch) !== -1) {
            addRowPedido(pedido, i)
            i++
        }
    }
}

window.cambiarEstado = cambiarEstado
