
import { localDataStore } from "../../../assets/js/data-loader/localDataStore.js";

export const productsService = {

    async getProducts() {
        return localDataStore.getProducts();
    },

    async getProductsPagination(page, limit = 5) {
        return localDataStore.getProductsPagination(page, limit);
    },

    async getProductById(id_producto) {
        return localDataStore.getProductById(id_producto);
    },

    getProductsLength() {
        return localDataStore.getProductsLength();
    },

    async createProduct(product) {
        return localDataStore.createProduct(product);
    },

    async updateProduct(id_producto, product) {
        return localDataStore.updateProduct(id_producto, product);
    },

    async deleteProduct(id_producto) {
        return localDataStore.deleteProduct(id_producto);
    },

}
