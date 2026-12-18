import { useContext, useEffect, useState } from 'react';
import './ui/Cart.css';
import { AppContext } from '../../features/app_context/AppContext';
import CartItemCard from './ui/CartItemCard';
import SiteButton from '../../features/buttons/SiteButton';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import CartDao from '../../entities/cart/api/CartDao';
import type CartType from '../../entities/cart/model/CartType';
import OrderItemCard from './ui/OrderItemCard';
import RestError from '../../entities/_rest/model/RestError';
import type OrderConflict from '../../entities/cart/model/OrderConflict';
import ButtonTypes from '../../features/buttons/types/ButtonTypes';
import { ModalIcon } from '../../features/modal/ModalIcon';
import useRestError from '../../features/rest_error/useRestError';

// Помилки, властиві саме оформленню; решту (401, 500...) обробляє useRestError
function orderErrorMessage(err:unknown):string|null {
    if(!(err instanceof RestError)) return null;
    if(err.code == 400) return "Сервер не прийняв кошик. Видаліть товари та додайте їх знову";
    if(err.code == 409) return (err.data as Array<OrderConflict>).map(c =>
        c.reason == "stock" ? `${c.title}: доступно лише ${c.stock} шт`
        : c.reason == "price" ? `${c.title}: нова ціна ${c.price} грн, видаліть товар та додайте його знову`
        : "Один з товарів більше не продається, видаліть його з кошику").join("; ");
    return null;
}

export default function Cart() {
    const {cart, setCart, user, setBusy, showModal} = useContext(AppContext);
    const onRestError = useRestError("Кошик");
    const navigate = useNavigate();
    const {id} = useParams();
    const [searchParams, setSearchParams] = useSearchParams();

    const placeOrder = () => {
        setBusy(true);
        CartDao.order(cart)
        .then(order => {
            setCart({price: 0.0, cartItems: []});
            showModal({
                title: "Кошик",
                message: "Замовлення створене",
                icon: ModalIcon.information,
                buttons: [
                    {title: "Переглянути", callback: () => navigate("/cart/" + order.id)},
                    {title: "До покупок", type: ButtonTypes.White, callback: () => navigate("/")},
                ]
            });
        })
        .catch(err => {
            const message = orderErrorMessage(err);
            if(message) {
                showModal({
                    title: "Кошик",
                    message,
                    icon: ModalIcon.warning,
                    buttons: [{title: "Закрити"}],
                });
            }
            else {
                onRestError(err);
            }
        })
        .finally(() => setBusy(false));
    };

    const buyClick = () => {
        if(!user) {
            showModal({
                title: "Кошик",
                message: "Для оформлення замовлення необхідно увійти в систему",
                buttons: [
                    {title: "Увійти", callback: () => navigate('/auth')},
                    {title: "До покупок"},
                ]
            });
        }
        else {
            showModal({
                title: "Кошик",
                message: `Оформити замовлення на суму ${cart.cartItems.reduce((s,ci) => s + ci.price, 0)} грн?`,
                buttons: [
                    {title: "Оформити", callback: placeOrder},
                    {title: "Скасувати", type: ButtonTypes.White},
                ]
            });
        }
    };

    // Д.З. Перехід на /cart?checkout=true починає оформлення замовлення так,
    // наче було натиснуто кнопку "Придбати"
    useEffect(() => {
        if(id || searchParams.get("checkout") !== "true") {
            return;
        }
        // прибираємо параметр, щоб оновлення сторінки не запускало оформлення повторно
        setSearchParams(prev => {
            prev.delete("checkout");
            return prev;
        }, {replace: true});
        // для порожнього кошику кнопки "Придбати" немає, тож і оформлювати нічого
        if(cart.cartItems.length > 0) {
            buyClick();
        }
    }, [id, searchParams]);

    return id ? <CartId id={id} /> : <>
    <h1 className="display-4">
        <i className="bi bi-cart"></i>&thinsp; 
        Мій кошик &thinsp; 
        {cart.cartItems.length} позицій &thinsp; 
        {cart.cartItems.reduce((s,ci) => s + ci.quantity, 0)} товарів &thinsp; 
        на суму {cart.cartItems.reduce((s,ci) => s + ci.price, 0)} грн
    </h1>
  
{cart.cartItems.map(cartItem => (cart.deleteDt ?? cart.orderDt)
    ? <OrderItemCard key={cartItem.productVersionId} cartItem={cartItem} />
    : <CartItemCard key={cartItem.productVersionId} cartItem={cartItem} />
)}

    {cart.cartItems.length > 0 && <SiteButton text='Придбати' action={buyClick} />}
    </>;
}

function CartId({id}:{id:string}) {
    const {user} = useContext(AppContext);
    const [order, setOrder] = useState<CartType|null>(null);
    const [error, setError] = useState<string|null>(null);
    const onRestError = useRestError("Замовлення");

    useEffect(() => {
        setOrder(null);
        setError(null);
        if(!user) {
            setError("Для перегляду замовлення необхідно увійти в систему");
            return;
        }
        // відповідь на застарілий запит (змінився id чи користувач) ігноруємо
        let isActual = true;
        CartDao.loadOrderDetails(id)
            .then(data => { if(isActual) setOrder(data); })
            .catch(err => { if(isActual) setError(onRestError(err)); });
        return () => { isActual = false; };
    }, [id, user]);

    return <>
    {error ? <h1 className="display-6 text-center">{error}</h1>
    : !order ? <i>Loading...</i> : <div>
        <h1 className="display-4">
            <i className="bi bi-cart"></i>&thinsp; 
            Замовлення від {new Date(order.orderDt ?? order.deleteDt ?? order.createDt!).pretty()} &thinsp; 
            {order.cartItems?.length} позицій &thinsp; 
            {order.cartItems?.reduce((s,ci) => s + ci.quantity, 0)} товарів &thinsp; 
            на суму {order.cartItems?.reduce((s,ci) => s + ci.price, 0)} грн
        </h1>
        {order.cartItems?.map(cartItem => <OrderItemCard key={cartItem.productVersionId} cartItem={cartItem} />)}

    </div>}
    </>;
}