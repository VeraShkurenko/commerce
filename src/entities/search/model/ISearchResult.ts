import type IProduct from "../../product/model/IProduct";
import type IProductSection from "../../section/model/SectionType";

export default interface ISearchResult {
    products: Array<IProduct>,
    sections: Array<IProductSection>,
}
