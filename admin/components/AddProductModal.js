import { config } from "../lib/config/config.js";
import { productsService } from "../lib/actions/productsServices.js";
import { localDataStore } from "../../assets/js/data-loader/localDataStore.js";

export const addProductModal = {
    render: async function () {
        const modal = document.getElementById("productModal");

        if (!modal) {
            console.error("No se encontró el elemento #productModal");
            return;
        }

        let categoryOptions = "";

        try {
            const categories = await localDataStore.getCategories();

            categories.forEach(category => {
                categoryOptions += `<option value="${category.id_categoria}">${category.nombre.ES}</option>`;
            });
        } catch (error) {
            console.error("Error al obtener las categorías:", error);
            categoryOptions = '<option value="">Error al cargar categorías</option>';
        }

        modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>Registro de Producto</h2>
                <span class="close-btn" id="btnClose">&times;</span>
            </div>

            <form id="productForm">
                <div class="form-group">
                    <label for="productName">Nombre:</label>
                    <input type="text" id="productName" name="name" placeholder="Ej. Lomo de Salmón" required>
                </div>
                <div class="form-group">
                    <label for="productDesc">Descripción:</label>
                    <input type="text" id="productDesc" name="description" placeholder="Breve detalle del producto" required>
                </div>
                <div class="form-group">
                    <label for="productUnit">Unidad de medida:</label>
                    <input type="text" id="productUnit" name="unit" placeholder="Ej. 250g, Unidad, Kg" required>
                </div>
                <div class="form-group">
                    <label for="price">Precio (€):</label>
                    <input type="number" id="price" name="price" step="0.01" placeholder="0.00" required>
                </div>
                <div class="form-group">
                    <label for="featured">Características:</label>
                    <select name="featured" id="featured">
                        <option value="true">Destacado</option>
                        <option value="false" selected>No destacado</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="category">Categoría:</label>
                    <select name="id_categoria" id="category">
                        ${categoryOptions}
                    </select>
                </div>

                <button type="submit" class="btn-save">Guardar Producto</button>
            </form>
        </div>
        `;

        const productForm = document.getElementById("productForm");
        const btnClose = document.getElementById("btnClose");

        modal.style.display = "block";

        const closeModal = () => {
            modal.style.display = "none";
            const currentForm = document.getElementById("productForm");
            if (currentForm) currentForm.reset();
        };

        if (btnClose) {
            btnClose.onclick = closeModal;
        }

        window.onclick = (event) => {
            if (event.target === modal) {
                closeModal();
            }
        };

        if (productForm) {
            productForm.onsubmit = async (e) => {
                e.preventDefault();

                const formData = new FormData(productForm);
                const product = Object.fromEntries(formData.entries());

                const totalProducts = await productsService.getProductsLength();
                const categoryParts = product.id_categoria.split("_");
                const prefix = categoryParts.length > 1
                    ? (categoryParts[0][0] + categoryParts[1][0]).toUpperCase()
                    : (categoryParts[0].slice(0, 2)).toUpperCase();

                const id_producto_string = prefix + String(totalProducts + 1).padStart(3, '0');
                const id_producto = totalProducts + 1;

                const cleanName = "img-test";

                const img_url = `assets/img/product-images/${cleanName}.jpg`;

                const newProduct = {
                    id: id_producto,
                    id_producto: id_producto_string,
                    id_categoria: product.id_categoria,
                    nombre: {
                        ES: product.name,
                        EN: product.name,
                        FR: product.name,
                        EU: product.name
                    },
                    descripcion: {
                        ES: product.description,
                        EN: product.description,
                        FR: product.description,
                        EU: product.description
                    },
                    unidad_medida: {
                        ES: product.unit,
                        EN: product.unit,
                        FR: product.unit,
                        EU: product.unit
                    },
                    featured: product.featured === "true",
                    precio: parseFloat(product.price),
                    img_url: img_url
                };

                try {
                    await productsService.createProduct(newProduct);
                    window.dispatchEvent(new CustomEvent('productAdded'));
                    closeModal();
                } catch (error) {
                    console.error("Error al crear el producto:", error);
                    alert("Error al guardar el producto");
                }
            };
        }
    }
};
