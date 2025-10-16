import { config } from "process";

export default[
    {
        method: 'POST',
        path: '/api/stores/newStore',
        handler: 'api::store.store.newStore',
        config:{
            auth: false
        }
    },
    {
        method: 'GET',
        path: '/api/stores/numberSeller',
        handler: 'api::store.store.storesNumberSellers',
        config:{
            auth: false
        }
    }
]