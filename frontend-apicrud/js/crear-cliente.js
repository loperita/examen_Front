const d = document

let nameInput = d.querySelector("#nombre-cli")
let lastInput = d.querySelector("#apellido-cli")
let emailInput = d.querySelector("#email-cli")
let celInput = d.querySelector("#celular-cli")
let addressInput = d.querySelector("#direccion-cli")
let address2Input = d.querySelector("#direccion2-cli")
let descriptionInput = d.querySelector("#descripcion-cli")

let btnCreateClient = d.querySelector(".btn-create-client")
let clientUpdate

let nameUser = d.querySelector("#nombre-usuario")


let getUser = ()=>{
    let user = JSON.parse(localStorage.getItem("userLogin"))
    nameUser.textContent = user.rol
}
// 

d.addEventListener('DOMContentLoaded',()=>{
    getUser()
    clientUpdate = JSON.parse(localStorage.getItem("clientEdit"))
    if (clientUpdate != null) {
        
        updateClient(clientUpdate)
    }
})

///evento al boton del formulario

btnCreateClient.addEventListener("click",()=>{
    localStorage.removeItem("clientEdit")
    let client = getDataClient()

    if (client!=undefined){
        sendDataClient(client)
    }
})

//Funcion para validar formulario y obtener los datos

let validateEmail = (email) => {
    const regex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    return regex.test(email);
}

let getDataClient = ()=>{
    
    //Valdar formulario
    let client 
    if(nameInput.value && lastInput.value && emailInput.value && celInput.value 
        && addressInput.value && address2Input.value && descriptionInput.value){
        if(validateEmail(emailInput.value)){
            client = {
                nombre:nameInput.value,
                apellido:lastInput.value,
                email:emailInput.value,
                celular:celInput.value,
                direccion:addressInput.value,
                direccion2:address2Input.value,
                descripcion:descriptionInput.value
            }

            nameInput.value=""
            lastInput.value=""
            emailInput.value = ""
            celInput.value = ""
            addressInput.value = ""
            address2Input.value = ""
            descriptionInput.value = ""

            console.log(client);
            return client
        } else {
            alert("El formato del correo no es correcto")
        }
        
    }else{
        
        alert("Todos los campos son obligatorios")        
    }
    
    
}

let sendDataClient = async (data) =>{
    let url = "http://localhost:3000/api/clientes" 
    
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
            alert("El cliente " + data.nombre +" "+data.apellido+" ha sido creada correctamente") 
            location.href = "../frontend-apicrud/listado-clientes.html"        
        }

        

    } catch (error) {
        console.log(error)
    }    

    console.log("termino");

}

// funcion mpara editar el producto
let updateClient = (cli)=>{
    let client
    console.log("Entro por aca"+cli);
    nameInput.value = clientUpdate.nombre
    lastInput.value = clientUpdate.apellido
    emailInput.value = clientUpdate.email
    celInput.value = clientUpdate.celular
    addressInput.value = clientUpdate.direccion
    address2Input.value = clientUpdate.direccion2
    descriptionInput.value = clientUpdate.descripcion
    //alternar el  boton de editar y guardar
    let btnEditClient = d.querySelector(".btn-update-client")
    btnCreateClient.classList.toggle("d-none")
    btnEditClient.classList.toggle("d-none")

    btnEditClient.addEventListener("click",()=>{
        client = {
            id_cliente:cli.id_cliente,
            nombre:nameInput.value,
            apellido:lastInput.value,
            email:emailInput.value,
            celular:celInput.value,
            direccion:addressInput.value,
            direccion2:address2Input.value,
            descripcion:descriptionInput.value
        }
        
        localStorage.removeItem("clientEdit")
        sendUpdateClient(client)
        
    })
}

let sendUpdateClient = async (cli)=>{
    let url = `http://localhost:3000/api/clientes/${cli.id_cliente}`
    console.log(cli)
    try {
       
        let response = await fetch(url,{
            method : "PUT",
            headers : {
                "Content-Type": "application/json" 
            },
            body : JSON.stringify(cli)
        }) 
        if (response.status === 406){
            alert("Los datos enviados no son admitidos")
        } else {
            let messageCreation = await response.json()
            console.log(messageCreation.message);  
            alert("El cliente "+ cli.nombre +" "+cli.apellido+" ha sido actualizado correctamente")
            localStorage.removeItem("clientEdit") 
            location.href = "../frontend-apicrud/listado-clientes.html"       
            
        }

        

    } catch (error) {
        console.log(error)
    }    

    console.log("termino");
}