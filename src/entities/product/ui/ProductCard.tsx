import './ProductCard.css';
import type IProduct from "../model/IProduct";
import Label from '../../../features/label/Label';
import LabelTypes from '../../../features/label/types/LabelTypes';
import BuyButton from './BuyButton';
import { Link } from 'react-router-dom';

export default function ProductCard({product}:{product: IProduct}) {
    const versions = product.versions ?? [];
    // кнопка "Придбати" є лише у товара з однією версією, бо інакше
    // незрозуміло, яку саме з версій додавати до кошику
    const singleVersion = versions.length === 1 ? versions[0] : null;
    const imageUrl = singleVersion?.imageUrl ?? product.imageUrl ?? versions[0]?.imageUrl;
    const minPrice = Math.min(...versions.map(v => v.price));
    const isSamePrice = versions.every(v => v.price === minPrice);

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
            : <BuyButton product={product} version={singleVersion} />
            }
            {versions.length > 0 && <span>{!isSamePrice && "від "}{minPrice} грн</span>}
        </div>
    </div>;
}