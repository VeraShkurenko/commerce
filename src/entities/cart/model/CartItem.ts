import type IProductVersion from "../../product/model/IProductVersion";


export default interface CartItem {
    id:               string,
    cartId:           string,
    productVersionId: string,
    productVersion:   IProductVersion,
    quantity:         number,
    price:            number
}
