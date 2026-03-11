const d = document

d.addEventListener('DOMContentLoaded', () => {

    let usuarioInput             = d.getElementById("usuario-pro")
    let contrasenaInput          = d.getElementById("contrasena-pro")
    let confirmarContrasenaInput = d.getElementById("confirmar_contrasena")
    let rolSelect                = d.getElementById("rol-select")
    let formUsuario              = d.getElementById("formulario-usuario")
    let btnSubmit                = formUsuario.querySelector("[type='submit']")

    let usuarioUpdate = null

    // ¿Venimos de editar?
    let stored = localStorage.getItem("usuarioEdit")
    if (stored) {
        usuarioUpdate = JSON.parse(stored)
        usuarioInput.value = usuarioUpdate.usuario || ""
        rolSelect.value    = usuarioUpdate.rol     || ""
        contrasenaInput.removeAttribute("required")
        confirmarContrasenaInput.removeAttribute("required")
        btnSubmit.textContent = "Actualizar Usuario"
        let aviso = d.createElement("div")
        aviso.className = "alert alert-warning mb-3"
        aviso.textContent = "Editando: " + usuarioUpdate.usuario + " — deja la contraseña en blanco para no cambiarla."
        formUsuario.insertBefore(aviso, formUsuario.firstChild)
    }

    // Submit
    formUsuario.addEventListener("submit", async (e) => {
        e.preventDefault()

        let usuario    = usuarioInput.value.trim()
        let contrasena = contrasenaInput.value
        let confirmar  = confirmarContrasenaInput.value
        let rol        = rolSelect.value

        // Validaciones
        if (!rol || rolSelect.selectedIndex === 0) {
            alert("Selecciona un rol")
            return
        }
        if (!usuario) {
            alert("El nombre de usuario es obligatorio")
            return
        }
        if (!usuarioUpdate) {
            // Crear: contraseña obligatoria
            if (contrasena.length < 6) {
                alert("La contraseña debe tener mínimo 6 caracteres")
                return
            }
            if (contrasena !== confirmar) {
                alert("Las contraseñas no coinciden")
                return
            }
        } else if (contrasena !== "") {
            // Editar con nueva contraseña
            if (contrasena.length < 6) {
                alert("La contraseña debe tener mínimo 6 caracteres")
                return
            }
            if (contrasena !== confirmar) {
                alert("Las contraseñas no coinciden")
                return
            }
        }

        let body = { rol, usuario }
        if (contrasena !== "") body.contrasena = contrasena

        try {
            let url    = usuarioUpdate
                ? "http://localhost:3000/api/usuarios/" + usuarioUpdate.id
                : "http://localhost:3000/api/usuarios"
            let method = usuarioUpdate ? "PUT" : "POST"

            let response = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body)
            })

            if (response.status === 409) {
                alert("El usuario '" + usuario + "' ya existe")
                return
            }
            if (response.ok) {
                let accion = usuarioUpdate ? "actualizado" : "creado"
                alert("Usuario " + usuario + " " + accion + " correctamente")
                localStorage.removeItem("usuarioEdit")
                location.href = "listado-usuarios.html"
            } else {
                let err = await response.json().catch(() => ({}))
                alert("Error: " + (err.message || response.status))
            }
        } catch (error) {
            console.error(error)
            alert("Error de conexión con el servidor")
        }
    })
})
