const d = document

let nameInput = d.querySelector("#productos-select")
let priceInput = d.querySelector("#precio-pro")
let stockInput = d.querySelector("#stock-pro")
let descriptionInput = d.querySelector("#des-pro")
let imageInput = d.querySelector("#imagen-pro")
let btnCreate = d.querySelector(".btn-create")
let productUpdate

let nameUser = d.querySelector("#nombre-usuario")
let btnLogout = d.querySelector("#btnLogout")



//evento para el boton de logout
btnLogout.addEventListener('click', ()=>{
    localStorage.removeItem("userLogin")
    location.href = "../frontend-apicrud/login.html"
})

let getUser = ()=>{
    let user = JSON.parse(localStorage.getItem("userLogin"))
    nameUser.textContent = user.rol
}
// 

d.addEventListener('DOMContentLoaded',()=>{
    getUser()
    productUpdate = JSON.parse(localStorage.getItem("productEdit"))
    if (productUpdate != null) {
        updateProduct(productUpdate)
    }
})

///evento al boton del formulario

btnCreate.addEventListener("click",()=>{
    localStorage.removeItem("productEdit")
    let produt = getDataProduct()

    if (produt!=undefined){
        sendDataProduct(produt)
    }
})

//Funcion para validar formulario y obtener los datos

let getDataProduct = ()=>{
    
    //Valdar formulario
    let product 
    if(nameInput.value && priceInput.value && stockInput.value && imageInput.src && descriptionInput.value){

        product = {
            nombre:nameInput.value,
            descripcion:descriptionInput.value,
            precio:priceInput.value,
            stock:stockInput.value,
            imagen:imageInput.src
        }

        priceInput.value=""
        descriptionInput.value=""
        stockInput.value = ""

        console.log(product);
        return product
    }else{
        
        alert("Todos los campos son obligatorios")        
    }
    
    
}

let sendDataProduct = async (data) =>{
    let url = "http://localhost:3000/api/productos" 
    
    try {
       
        let response = await fetch(url,{
            method : "POST",
            headers : {
                "Content-Type": "application/json" 
            },
            body : JSON.stringify(data)
        }) 
        if (response.status === 406){
            alert("Los datos enviados no son admitidos")
        } else {
            let messageCreation = await response.json()
            console.log(messageCreation.message);   
            alert("EL producto " + data.nombre +" ha sido creada correctamente") 
            location.href = "../frontend-apicrud/listado-pro.html"        
        }

        

    } catch (error) {
        console.log(error)
    }    

    console.log("termino");

}

// funcion mpara editar el producto
let updateProduct = (pro)=>{
    let product
    
    nameInput.value = productUpdate.nombre
    priceInput.value = productUpdate.precio
    stockInput.value = productUpdate.stock
    descriptionInput.value = productUpdate.descripcion
    imageInput.src = productUpdate.imagen

    //alternar el  boton de editar y guardar
    let btnEdit = d.querySelector(".btn-update")
    btnCreate.classList.toggle("d-none")
    btnEdit.classList.toggle("d-none")

    btnEdit.addEventListener("click",()=>{
        product = {
            id:pro.id,
            nombre:nameInput.value,
            descripcion:descriptionInput.value,
            precio:priceInput.value,
            stock:stockInput.value,
            imagen:imageInput.src
        }
        console.log("nuevamente productos",product);
        localStorage.removeItem("productEdit")
        sendUpdateProduct(product)
        
    })
}

let sendUpdateProduct = async (pro)=>{
    let url = `http://localhost:3000/api/productos/${pro.id}`
    console.log(pro)
    try {
       
        let response = await fetch(url,{
            method : "PUT",
            headers : {
                "Content-Type": "application/json" 
            },
            body : JSON.stringify(pro)
        }) 
        if (response.status === 406){
            alert("Los datos enviados no son admitidos")
        } else {
            let messageCreation = await response.json()
            console.log(messageCreation.message);  
            alert("El producto "+ pro.nombre +" ha sido actualizado correctamente")
            localStorage.removeItem("productEdit") 
            location.href = "../frontend-apicrud/listado-pro.html"       
            
        }

        

    } catch (error) {
        console.log(error)
    }    

    console.log("termino");
}