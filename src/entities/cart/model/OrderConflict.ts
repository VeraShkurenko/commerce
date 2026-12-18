// Позиція, через яку сервер не оформив замовлення (дані відповіді 409 на POST /cart)
export default interface OrderConflict {
    productVersionId: string,
    title:            string|null,
    reason:           "missing"|"stock"|"price",
    stock:            number,
    price:            number,
}
