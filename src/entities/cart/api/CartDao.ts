import GlobalState from "../../../features/global_state/GlobalState";
import RestError from "../../_rest/model/RestError";
import type IRestResponse from "../../_rest/model/IRestResponse";
import Config from "../../config/Config";
import type CartType from "../model/CartType";

export default class CartDao {    
    static #cartKey = "cart-231";
    static #cartDefault:CartType = {cartItems:[], price: 0};

    // Спільний запит до API кошиків (/cart...): додає токен, розбирає RestResponse
    // та повертає його data. Будь-яка невдача - reject(RestError)
    static async #requestApi<T>(path:string, init?:RequestInit):Promise<T> {
        const headers = new Headers(init?.headers);
        if(GlobalState.token && !headers.has("Authorization")) {
            headers.set("Authorization", "Bearer " + GlobalState.token);
        }

        let response:Response;
        try {
            response = await fetch(Config.backendUrl + "cart" + path, {...init, headers});
        }
        catch {
            throw new RestError({code: 0, message: "Network error"});
        }

        let rest:IRestResponse|null = null;
        try {
            rest = await response.json();
        }
        catch { /* тіло не JSON, напр. HTML-сторінка помилки сервера */ }

        if(!rest?.status) {
            throw new RestError({
                code: response.ok ? 500 : response.status,
                message: "Response is not a RestResponse"
            });
        }
        // Результат визначає саме RestResponse: помилка може прийти і з HTTP-кодом 200
        if(!rest.status.isOk) {
            throw new RestError(rest.status, rest.data);
        }
        return rest.data;
    }

    static save(cart:CartType) {
        window.localStorage.setItem(CartDao.#cartKey, JSON.stringify(cart));
    }

    static restoreSaved():CartType {
        const data = window.localStorage.getItem(CartDao.#cartKey);
        if(data) {
            try {
                return JSON.parse( data );
            }
            catch(err) {
                console.error("Cart restore error:", err);
            }
        }
        return CartDao.#cartDefault;
    }

    static loadHistory():Promise<Array<CartType>> {
        return CartDao.#requestApi("/history");
    }

    static loadOrderDetails(id:string):Promise<CartType> {
        return CartDao.#requestApi("/id/" + encodeURIComponent(id));
    }

    // Оформлення замовлення. Ціну за одиницю передаємо, щоб сервер
    // відмовив (409), якщо вона змінилась після додавання до кошику
    static order(cart:CartType):Promise<CartType> {
        return CartDao.#requestApi("", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                cartItems: cart.cartItems.map(ci => ({
                    productVersionId: ci.productVersionId,
                    quantity: ci.quantity,
                    price: ci.productVersion.price,
                })),
            }),
        });
    }

     static calcPrices(cart:CartType) {
        let total = 0.0;
        for(let ci of cart.cartItems) {
            // if(ci.product.isInDiscount...)
            ci.price = ci.productVersion.price * ci.quantity;
            total += ci.price;
        }
        cart.price = total;
    }

}
/*
class CartDaoAsp {
>>>>>>> f4e5b0c4bc5656fa6abf43fb2562aa1359c622a2
    static #cartKey = "cart-231";
    static #cartDefault:CartType = {cartItems:[], price: 0};

    static loadHistory(): Promise<Array<CartType>> {
        
        return new Promise((resolve, reject) => {
            fetch("http://localhost:8080/java231web/cart/history", {
                headers: {
                    "Authorization": "Bearer " + GlobalState.token
                }
            })
                .then(r => {
                    if (r.ok) {
                        return r.json();
                    }
                    reject(r.status);
                })
                .then(j => {
                    // console.log(j)
                    resolve(j.data);
                })
                .catch(reject);
        });
        
    }
    static save(cart:CartType) {
        window.localStorage.setItem(CartDao.#cartKey, JSON.stringify(cart));
    }

    static restoreSaved():CartType {
        const data = window.localStorage.getItem(CartDao.#cartKey);
        if(data) {
            try {
                return JSON.parse( data );
            }
            catch(err) {
                console.error("Cart restore error:", err);
            }
        }
        return CartDao.#cartDefault;
    }
}*/

/*class CartDao {
    static #cartKey = "cart-231";
    static #cartDefault:CartType = {cartItems:[], price: 0};

    static loadOrderDetails(id:string):Promise<CartType> {
        return new Promise((resolve, reject) => {
             BaseDao.request(`api://cart/${id}`)
             .then(r => { 
                if(r.ok) {
                    return r.json();
                }
                reject(r.status);
            })
            .then(j => {
                console.log("loadOrderDetails", j)
                resolve(j.data);
            })
            .catch(reject);
        });
    }

    static loadHistory():Promise<Array<CartType>> {
        return new Promise((resolve, reject) => {
            BaseDao.request("api://cart/")
            .then(r => { 
                if(r.ok) {
                    return r.json();
                }
                reject(r.status);
            })
            .then(j => {
                // console.log(j)
                resolve(j.data);
            })
            .catch(reject);
        });
    }

    static order(cart:CartType) {
        return new Promise((resolve, reject) => {
                    BaseDao.request("api://cart/", {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            price: cart.price,
                            cartItems: cart.cartItems.map(ci => {return {
                                productId: ci.product.id,
                                cnt: ci.quantity,
                                price: ci.price
                            }})
                        })
                    })
                    .then(r => { 
                        if(r.ok) {
                            return r.json();
                        }
                        reject(r.status);
                    })
                    .then(j => {
                        resolve(j)
                    })
                    .catch(reject);
                });
    }

    static save(cart:CartType) {
        window.localStorage.setItem(CartDao.#cartKey, JSON.stringify(cart));
    }

    static restoreSaved():CartType {
        const data = window.localStorage.getItem(CartDao.#cartKey);
        if(data) {
            try {
                return JSON.parse( data );
            }
            catch(err) {
                console.error("Cart restore error:", err);
            }
        }
        return CartDao.#cartDefault;
    }

    static calcPrices(cart:CartType) {
        let total = 0.0;
        for(let ci of cart.cartItems) {
            // if(ci.product.isInDiscount...)
            ci.price = ci.product.price * ci.quantity;
            total += ci.price;
        }
        cart.price = total;
    }
*/