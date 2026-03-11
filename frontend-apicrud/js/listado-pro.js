//variables globales
const d = document
let tablePro = d.querySelector("#table-pro > tbody")
let searchInput = d.querySelector("#search-input")

let nameUser = d.querySelector("#nombre-usuario")
let btnLogout = d.querySelector("#btnLogout")


// evento para probar campode bscar
searchInput.addEventListener("keyup",()=>{
    //console.log(searchInput.value);
    searchProduct()
})


d.addEventListener('DOMContentLoaded',()=>{
    getTableData()
    getUser()
})


//evento para el boton de logout
btnLogout.addEventListener('click', ()=>{
    localStorage.removeItem("userLogin")
    location.href = "../frontend-apicrud/login.html"
})

let getUser = ()=>{
    let user = JSON.parse(localStorage.getItem("userLogin"))
    nameUser.textContent = user.rol
}
// funcion para traer los datos de la bd a la tabla
let getTableData = async ()=>{
    let url = "http://localhost:3000/api/productos"

    try {
       
        let response = await fetch(url,{
            method : "GET",
            headers : {
                "Content-Type": "application/json" 
            }
        }) 

        if (response.status === 204){
            console.log("No hay datos en la base de datos")
        } else {
            let tableData = await response.json()
            console.log(tableData)
            //agregar los datos de la tabla a localStorage
            localStorage.setItem("datosTabla",JSON.stringify(tableData))
            //agregar datos a la tabla
            tableData.forEach((dato,i) => {
                let row = d.createElement("tr")
                row.innerHTML = `
                    <td> ${i+1} </td>
                    <td> ${dato.nombre} </td>
                    <td> ${dato.descripcion} </td>
                    <td> ${dato.precio} </td>
                    <td> ${dato.stock} </td>
                    <td> <img src = "${dato.imagen}" width = "100"> </td>
                    <td>
                        <button id="btn-edit" onclick="editDataTable(${dato.id})" type="button" class="btn btn-warning">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-pencil-square" viewBox="0 0 16 16">
                        <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z"/>
                            <path fill-rule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z"/>
                        </svg>
                        </button> 
                        ${nameUser.textContent !== 'vendedor' ? `- <button id="btn-delete" onclick="deleteDataTable(${dato.id})" type="button" class="btn btn-danger">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-trash3-fill" viewBox="0 0 16 16">
                            <path d="M11 1.5v1h3.5a.5.5 0 0 1 0 1h-.538l-.853 10.66A2 2 0 0 1 11.115 16h-6.23a2 2 0 0 1-1.994-1.84L2.038 3.5H1.5a.5.5 0 0 1 0-1H5v-1A1.5 1.5 0 0 1 6.5 0h3A1.5 1.5 0 0 1 11 1.5m-5 0v1h4v-1a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5M4.5 5.029l.5 8.5a.5.5 0 1 0 .998-.06l-.5-8.5a.5.5 0 1 0-.998.06m6.53-.528a.5.5 0 0 0-.528.47l-.5 8.5a.5.5 0 0 0 .998.058l.5-8.5a.5.5 0 0 0-.47-.528M8 4.5a.5.5 0 0 0-.5.5v8.5a.5.5 0 0 0 1 0V5a.5.5 0 0 0-.5-.5"/>
                        </svg>
                        </button>`:""}
                    </td>
                        
                `
                tablePro.appendChild(row)
            });
        }
         

    } catch (error) {
        console.log(error)
    }    
}


// funcion para editar

let editDataTable = (id)=>{
    let products = []
    let productsSave = JSON.parse(localStorage.getItem("datosTabla"))
    if (productsSave != null){
        products = productsSave
    }
    let singleProduct = products.find(product => product.id === id)
    console.log(singleProduct)
    localStorage.setItem("productEdit",JSON.stringify(singleProduct))
    localStorage.removeItem("datosTabla")
    location.href = "../frontend-apicrud/crear-pro.html"
    
}

let deleteDataTable = (id)=>{
    let products = []
    let productsSave = JSON.parse(localStorage.getItem("datosTabla"))
    if (productsSave != null){
        products = productsSave
    }
    let singleProduct = products.find(product => product.id === id)
    let IDProduct = {
        id:singleProduct.id,
        nombre:singleProduct.nombre
    }
    let confirmar = confirm(`Deseas eliminar ${singleProduct.nombre}`)
    if (confirmar){
        sendDeleteProduct(IDProduct)
    }
    
}

// eliminar producto

let sendDeleteProduct = async (id)=>{
    let url = `http://localhost:3000/api/productos/${id.id}` 
    
    try {
       
        let response = await fetch(url,{
            method : "DELETE",
            headers : {
                "Content-Type": "application/json" 
            }
        }) 
        if (response.status === 406){
            alert("EL ID enviado no es admitido")
        } else {
            let messageCreation = await response.json()
            console.log(messageCreation.message);   
            alert("El producto "+ id.nombre +" ha sido eliminado correctamente") 
            location.reload()
        }

        

    } catch (error) {
        console.log(error)
    }    

    console.log("termino");
}

//funcion para quitar produtos dfe la tabla

let clearDataTable = ()=>{
    let rowTable = d.querySelectorAll("#table-pro > tbody > tr")
    rowTable.forEach((row)=>{
        row.remove()
    })
}

// funcion para buscar un producto de la tabla

let searchProduct = ()=>{

    let products = []
    let productsSave = JSON.parse(localStorage.getItem("datosTabla"))
    if (productsSave != null){
        products = productsSave
    }

    // obtener lo escrito
    let textSearch = searchInput.value.toLowerCase()
    //console.log(textSearch);
    clearDataTable()
    let i = 0
    for (let product of products) {
        //comprobar coincidenias
        if (product.nombre.toLowerCase().indexOf(textSearch) !=-1){
            //console.log("Encontre algo",product.nombre);
            let row = d.createElement("tr")
                row.innerHTML = `
                    <td> ${i+1} </td>
                    <td> ${product.nombre} </td>
                    <td> ${product.descripcion} </td>
                    <td> ${product.precio} </td>
                    <td> ${product.stock} </td>
                    <td> <img src = "${product.imagen}" width = "100"> </td>
                    <td>
                        <button id="btn-edit" onclick="editDataTable(${product.id})" type="button" class="btn btn-warning">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-pencil-square" viewBox="0 0 16 16">
                        <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z"/>
                            <path fill-rule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z"/>
                        </svg>
                        </button> 
                        ${nameUser.textContent !== 'vendedor' ? `- <button id="btn-delete" onclick="deleteDataTable(${product.id})" type="button" class="btn btn-danger">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-trash3-fill" viewBox="0 0 16 16">
                            <path d="M11 1.5v1h3.5a.5.5 0 0 1 0 1h-.538l-.853 10.66A2 2 0 0 1 11.115 16h-6.23a2 2 0 0 1-1.994-1.84L2.038 3.5H1.5a.5.5 0 0 1 0-1H5v-1A1.5 1.5 0 0 1 6.5 0h3A1.5 1.5 0 0 1 11 1.5m-5 0v1h4v-1a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5M4.5 5.029l.5 8.5a.5.5 0 1 0 .998-.06l-.5-8.5a.5.5 0 1 0-.998.06m6.53-.528a.5.5 0 0 0-.528.47l-.5 8.5a.5.5 0 0 0 .998.058l.5-8.5a.5.5 0 0 0-.47-.528M8 4.5a.5.5 0 0 0-.5.5v8.5a.5.5 0 0 0 1 0V5a.5.5 0 0 0-.5-.5"/>
                        </svg>
                        </button>`:""}
                    </td>
                        
                `
                i ++
                tablePro.appendChild(row)
        }
    }
}