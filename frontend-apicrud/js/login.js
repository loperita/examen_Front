//Variables globales
const d = document

let userInput = d.querySelector('#userForm')
let passwordInput = d.querySelector('#passwordForm')
let btnLogin = d.querySelector('.btnLogin')

//Evento al boton del formulario
btnLogin.addEventListener('click', ()=>{
    
    let dataForm = getData()
    sendData(dataForm)
})

//funcion para validar formulario
//obtener datos del formulario

let getData = ()=>{
    //Valdar formulario
    let user 
    if(userInput.value && passwordInput.value){

        user = {
            usuario:userInput.value,
            contrasena :passwordInput.value
        }
        userInput.value=""
        passwordInput.value=""

    }else{
        alert('El usuario y la contraseña es obligatorio')
    }
    
    return user
}

//Funcion para recibir los datos y realizar la peticion al servidor

let sendData = async (data) =>{
    let url = "http://localhost:3000/api/login" 
    
    try {
       
        let response = await fetch(url,{
            method : "POST",
            headers : {
                "Content-Type": "application/json" 
            },
            body : JSON.stringify(data)
        }) 
        if (response.status ===401){
            alert("El usuario y/o la contraseña es incorrecta")
        } else {
            let userLogin = await response.json()
            console.log(userLogin);
            alert(`Bienvenido ${data.usuario}`)        
            //guardar datos en local storage
            localStorage.setItem("userLogin",JSON.stringify(userLogin))
            location.href = "../frontend-apicrud/index.html"
        }

        

    } catch (error) {
        console.log(error)
    }    

    console.log("termino");

}