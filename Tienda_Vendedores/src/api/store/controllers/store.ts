/**
 * store controller
 */

import { factories } from '@strapi/strapi'
import axios from 'axios';


const  vendedorRegistradoEnTienda = async(ctx, FK_sellers)=>{
    console.log("Entrando a la funcion")
    try {
        const token = ctx.request.header.authorization?.split(" ")[1]
        const errores = []
        for(let i = 0; i < FK_sellers.length; i++){
            console.log("documentId de la lista", FK_sellers)
            console.log(FK_sellers[i])
            const infoSeller = await axios.get(`http://127.0.0.1:1337/api/sellers/${FK_sellers[i]}?populate=*`,
                {
                    headers:{
                    "Authorization": `bearer ${token}`,
                    "Content-Type" : "application/json"
                    }
                })

            const sellers = infoSeller.data.data
            console.log(sellers)
            console.log(sellers.FK_store)
            if(sellers.FK_store !== null){
                errores.push(`El vendedor ${FK_sellers[i]} ya se encuentra registrado en una tienda`)
            }
        }

        if(errores.length > 0){
            console.log(errores)
            return ctx.badRequest("Error:", errores)
        }

        return true


    } catch (error) {
        
    }
}


const datosExistentes = (ctx, Name, Addres, Phone, Email, stores) =>{
    const errors = []
    const nameExistente = stores.some(store => store.Name === Name)
    if(nameExistente){
        errors.push('El nombre ya se encuentra registrado')
    }

    const addresExistente = stores.some(store => store.Addres === Addres)
    if(addresExistente){
        errors.push('La direccion ya se encuentra registrada')
    }

    const phoneExistente = stores.some(store => store.Phone === Phone)
    if(phoneExistente){
        errors.push('El telefono ya se encuentra registrada')
    }

    const emailExistente = stores.some(store => store.Email === Email)
    if(emailExistente){
        errors.push('El email ya se encuentra registrada')
    }

    if(errors.length > 0){
        console.log(errors)
        return ctx.badRequest("Los errores son los siguentes", errors)
    }

    return true

}
export default factories.createCoreController('api::store.store', ({strapi})=>({
    async newStore(ctx){
        try {
            const {Name, Addres, Phone, Email, FK_sellers} = ctx.request.body

            if(!Name || !Addres || !Phone || !Email|| !FK_sellers){
                return ctx.badRequest('Error: Todos los campos deben ser rellenados');
            }
            const token = ctx.request.header.authorization?.split(" ")[1]
            const infoStore = await axios.get('http://127.0.0.1:1337/api/stores?populate=*',
                {
                    headers:{
                    "Authorization": `bearer ${token}`,
                    "Content-Type" : "application/json"
                    }
                }
            )

            const stores = infoStore.data.data
            console.log("Informacion de las tiendas:", stores);

            const infoExistente = datosExistentes(ctx, Name, Addres, Phone, Email, stores)
            
            console.log("Retorno de tru o de lista de errores:", infoExistente)
            if(infoExistente !== true){
                return infoExistente
            }

            const sellers = await vendedorRegistradoEnTienda(ctx, FK_sellers)
            // console.log(sellers)
            if(sellers !== true){
                return sellers
            }

            console.log(FK_sellers);
            console.log("Todo bien hasta ahora ")


            const newStore = await axios.post('http://127.0.0.1:1337/api/stores',
                {
                    data:{
                        Name, 
                        Addres,
                        Phone, 
                        Email
                    }
                },
                {
                    headers:{
                    "Authorization": `Bearer ${token}`,
                    "Content-Type" : "application/json"
                    }
                }
            );

            console.log(":::::::::::::::", newStore.data.data.documentId)

            const storeNew = newStore.data.data.documentId
            const actualizarStore = await axios.put(`http://127.0.0.1:1337/api/stores/${storeNew}`,
                {
                    data:{
                        FK_sellers
                    }
                },
                {
                    headers:{
                        "Authorization": `Bearer ${token}`,
                        "Content-Type" : "application/json"
                    }
                }
            );

            
            ctx.send({ message: "La tienda fue creada correctamente", store: newStore.data });



        } catch (error) {
            console.error("Error al crear la tienda:", error);
            return ctx.internalServerError("Ocurrió un error al crear la tienda");
        }

    },

    async storesNumberSellers(ctx){
        try {
            const token = ctx.request.header.authorization?.split(" ")[1]
            const getAllStores = await axios.get('http://127.0.0.1:1337/api/stores?populate=FK_sellers',
                { 
                    headers:{
                    "Authorization": `bearer ${token}`,
                    "Content-Type" : "application/json"
                    }
                }
            )

            const stores = getAllStores.data.data

            console.log(stores)

            // Construimos la respuesta con el mensaje de cada tienda
            const messages = stores.map(store => ({
                message: `La tienda ${store.Name} tiene ${store.FK_sellers.length} vendedores.`
            }));

            return ctx.send({ success: true, data: messages });

        } catch (error) {
            console.error(error) 
        }
    }
}));
