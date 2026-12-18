import { useContext, useEffect, useState } from 'react';
import './ui/Cart.css';
import { AppContext } from '../../features/app_context/AppContext';
import CartItemCard from './ui/CartItemCard';
import SiteButton from '../../features/buttons/SiteButton';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import CartDao from '../../entities/cart/api/CartDao';
import type CartType from '../../entities/cart/model/CartType';
import OrderItemCard from './ui/OrderItemCard';
import useRestError from '../../features/rest_error/useRestError';

export default function Cart() {
    const {cart, setCart, user, setUser, showModal} = useContext(AppContext);
    const navigate = useNavigate();
    const {id} = useParams();
    const [searchParams, setSearchParams] = useSearchParams();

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
            // CartDao.order(cart)
            // .then(_ => {
            //     showModal({
            //         title: "Кошик",
            //         message: "Замовлення створене",
            //     });
            //     setCart({
            //         price: 0.0,
            //         cartItems: []
            //     });
            // })
            // .catch(err => {
            //     if(typeof err == 'number' && err == 401) {
            //         setUser(null);
            //         showModal({
            //             title: "Кошик",
            //             message: "Авторизована сесія добігла кінця",
            //             buttons: [
            //                 {title: "Увійти", callback: () => navigate('/auth')},
            //             ]
            //         });
            //     }
            //     else {
            //         showModal({
            //             title: "Кошик",
            //             message: "Виникла помилка, повторіть спробу пізніше",
            //         });
            //     }
            // });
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
        {order.cartItems?.map(cartItem => <CartItemCard key={cartItem.productVersionId} cartItem={cartItem} />)}

    </div>}
    </>;
}