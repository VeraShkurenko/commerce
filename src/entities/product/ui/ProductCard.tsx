import './ProductCard.css';
import type IProduct from "../model/IProduct";
import Label from '../../../features/label/Label';
import LabelTypes from '../../../features/label/types/LabelTypes';
import SiteButton from '../../../features/buttons/SiteButton';
import { Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AppContext } from '../../../features/app_context/AppContext';
import ButtonTypes from '../../../features/buttons/types/ButtonTypes';

export default function ProductCard({product}:{product: IProduct}) {
    const {cart, setCart, showToast} = useContext(AppContext);
    const navigate = useNavigate();

    const versions = product.versions ?? [];
    // кнопка "Придбати" є лише у товара з однією версією, бо інакше
    // незрозуміло, яку саме з версій додавати до кошику
    const singleVersion = versions.length === 1 ? versions[0] : null;
    const imageUrl = singleVersion?.imageUrl ?? product.imageUrl ?? versions[0]?.imageUrl;
    const minPrice = Math.min(...versions.map(v => v.price));
    const isSamePrice = versions.every(v => v.price === minPrice);

    const buyClick = () => {
        if(!singleVersion) {
            return;
        }
        setCart({
            ...cart,
            price: cart.price + singleVersion.price,
            cartItems: [...(cart.cartItems ?? []), {
                id: "",
                cartId: cart.id ?? "",
                productVersionId: singleVersion.id,
                productVersion: {...singleVersion, product: {...product, versions: []}},
                quantity: 1,
                price: singleVersion.price,
            }],
        });
        showToast({message: "Додано до кошику " + product.title});
    };

    return <div className="product-card">
        <Link to={"/product/" + (product.slug ?? product.id)}>
            {product.discount && product.discount > 0 &&
                <div className='product-card-discount'>
                    <Label type={LabelTypes.Violet} title={product.discount + " ₴"} />
                </div>}

            <div className='product-card-imgs'>
                <img src={imageUrl} alt={product.title} />
            </div>

            <div className='product-card-rating' title={`Середня оцінка: ${product.rating}`}>
                {Array.from({ length: Math.round(product.rating ?? 1) }, 
                    (_,i) => <span key={i}>★</span>)}
                {Array.from({ length: Math.round(5-(product.rating ?? 1)) }, 
                    (_,i) => <span key={Math.round(product.rating ?? 1) + i}>☆</span>)}
            </div>
            
            <p className='two-line-ellipsis'>{product.title}</p>
        </Link>
        <div className='product-card-footer'>
            {versions.length > 1
            ? <span className="product-card-versions">
                {versions.length} {"верс".ending(versions.length, "ій", "ія", "ії")}
              </span>
            : (cart.cartItems ?? []).find(ci => ci.productVersionId == singleVersion?.id)
            ? <SiteButton action={() => navigate("/cart")}>
                <i className="bi bi-cart-check"></i>&thinsp;
                <span>У кошику</span>
              </SiteButton>
            : !singleVersion || singleVersion.stock === 0
                ? <SiteButton buttonType={ButtonTypes.White}>
                    <span>Нема</span>
                  </SiteButton>
                : <SiteButton action={buyClick} >
                    <i className="bi bi-cart"></i>&thinsp;
                    <span>Придбати</span>
                </SiteButton>
            }
            {versions.length > 0 && <span>{!isSamePrice && "від "}{minPrice} грн</span>}
        </div>
    </div>;
}