const d = document

d.addEventListener('DOMContentLoaded', () => {

    let tablaUsuarios = d.getElementById("tabla-usuarios")
    let searchInput   = d.querySelector(".form-control.hide-focus")

    // Limpiar edición residual al entrar al listado
    localStorage.removeItem("usuarioEdit")

    // ── Cargar usuarios ──────────────────────────────────────
    let cargarUsuarios = async () => {
        try {
            let res = await fetch("http://localhost:3000/api/usuarios", {
                headers: { "Content-Type": "application/json" }
            })
            if (!res.ok) throw new Error("Error " + res.status)
            let data = await res.json()
            console.log("Usuarios:", data)
            localStorage.setItem("datosUsuarios", JSON.stringify(data))
            tablaUsuarios.innerHTML = ""
            data.forEach((u, i) => agregarFila(u, i))
        } catch (err) {
            console.error(err)
            alert("No se pudo conectar con el servidor")
        }
    }

    // ── Renderizar fila ──────────────────────────────────────
    // API devuelve: { id, rol, usuario }
    let agregarFila = (u, i) => {
        let colores = { administrador: "danger", admin: "danger", vendedor: "primary", cajero: "success" }
        let color   = colores[u.rol] || "secondary"
        let tr      = d.createElement("tr")
        tr.innerHTML =
            "<td>" + (i + 1) + "</td>" +
            "<td>" + u.usuario + "</td>" +
            "<td><span class='badge badge-" + color + "'>" + u.rol + "</span></td>" +
            "<td>-</td>" +
            "<td>" +
                "<button class='btn btn-warning btn-sm mr-1' onclick='editarUsuario(" + u.id + ")'>" +
                    "<i class='fas fa-pencil-alt'></i>" +
                "</button>" +
                "<button class='btn btn-danger btn-sm' onclick='eliminarUsuario(" + u.id + ")'>" +
                    "<i class='fas fa-trash'></i>" +
                "</button>" +
            "</td>"
        tablaUsuarios.appendChild(tr)
    }

    // ── Editar ───────────────────────────────────────────────
    window.editarUsuario = (id) => {
        let lista = JSON.parse(localStorage.getItem("datosUsuarios")) || []
        let user  = lista.find(u => u.id === id)
        if (!user) { alert("Usuario no encontrado"); return }
        localStorage.setItem("usuarioEdit", JSON.stringify(user))
        location.href = "crear-usuario.html"
    }

    // ── Eliminar ─────────────────────────────────────────────
    window.eliminarUsuario = async (id) => {
        let lista = JSON.parse(localStorage.getItem("datosUsuarios")) || []
        let user  = lista.find(u => u.id === id)
        if (!user) return
        if (!confirm("¿Eliminar al usuario: " + user.usuario + "?")) return
        try {
            let res = await fetch("http://localhost:3000/api/usuarios/" + id, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" }
            })
            if (res.ok) {
                alert("Usuario eliminado correctamente")
                cargarUsuarios()
            } else {
                alert("Error al eliminar")
            }
        } catch (err) {
            alert("Error de conexión")
        }
    }

    // ── Búsqueda ─────────────────────────────────────────────
    if (searchInput) {
        searchInput.addEventListener("keyup", () => {
            let lista      = JSON.parse(localStorage.getItem("datosUsuarios")) || []
            let texto      = searchInput.value.toLowerCase()
            tablaUsuarios.innerHTML = ""
            lista.filter(u => u.usuario.toLowerCase().includes(texto))
                 .forEach((u, i) => agregarFila(u, i))
        })
    }

    cargarUsuarios()
})
