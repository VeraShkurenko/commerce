import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../../../features/app_context/AppContext';
import SiteButton from '../../../features/buttons/SiteButton';
import ButtonTypes from '../../../features/buttons/types/ButtonTypes';
import type IProduct from '../model/IProduct';
import type IProductVersion from '../model/IProductVersion';

// Кнопка покупки конкретної версії товару:
// "Придбати" / "У кошику" (перехід до кошику) / "Нема" (немає на складі)
export default function BuyButton({product, version}:{product: IProduct, version: IProductVersion|null}) {
    const {cart, setCart, showToast} = useContext(AppContext);
    const navigate = useNavigate();

    if(version && (cart.cartItems ?? []).some(ci => ci.productVersionId == version.id)) {
        return <SiteButton action={() => navigate("/cart")}>
            <i className="bi bi-cart-check"></i>&thinsp;
            <span>У кошику</span>
        </SiteButton>;
    }

    if(!version || version.stock === 0) {
        return <SiteButton buttonType={ButtonTypes.White}>
            <span>Нема</span>
        </SiteButton>;
    }

    const buyClick = () => {
        setCart({
            ...cart,
            price: cart.price + version.price,
            cartItems: [...(cart.cartItems ?? []), {
                id: "",
                cartId: cart.id ?? "",
                productVersionId: version.id,
                productVersion: {...version, product: {...product, versions: []}},
                quantity: 1,
                price: version.price,
            }],
        });
        showToast({message: `Додано до кошику ${product.title} ${version.titleAddon ?? ""}`});
    };

    return <SiteButton action={buyClick}>
        <i className="bi bi-cart"></i>&thinsp;
        <span>Придбати</span>
    </SiteButton>;
}
