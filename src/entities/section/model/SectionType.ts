import type IProduct from "../../product/model/IProduct";

export default interface IProductSection {
    title?:       string,
    description?: string,
    slug?:        string,
    imageUrl?:    string,
    products:     Array<IProduct>,
    children?:    Array<IProductSection>
}
