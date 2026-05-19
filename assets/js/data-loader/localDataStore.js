// ======================================================================
//  localDataStore.js — LocalStorage-backed data store
//  Replaces json-server for CRUD operations in a static frontend.
//  Reads seed data from JSON files, writes to localStorage.
// ======================================================================

function getBasePath() {
    const pathname = window.location.pathname;
    const pathParts = pathname.split('/').filter(p => p.length > 0);
    const upperParts = pathParts.map(p => p.toUpperCase());

    if (upperParts.some(p => ['CATALOGO', 'CATALOG', 'CATALOGUE', 'KATALOGOA'].includes(p))) {
        return '../../../';
    } else if (upperParts.includes('404')) {
        return '../../../';
    } else if (upperParts.some(p => ['ES', 'EN', 'FR', 'EU'].includes(p))) {
        return '../';
    } else if (pathParts.some(p => p === 'admin')) {
        // Admin panel pages sit at admin/app/<section>/index.html (depth 3 from root)
        return '../../';
    } else if (pathParts.length === 0 || (pathParts.length === 1 && pathParts[0] === 'index.html')) {
        return './';
    } else {
        return '../';
    }
}

function getAssetPath() {
    const basePath = getBasePath();
    return basePath.endsWith('/') ? basePath : `${basePath}/`;
}

const STORAGE_PREFIX = 'gourmet_';

/**
 * Load a JSON file from assets/data/ using a relative path.
 * Handles the wrapping: assets/data/products.json has { "products": [...] }
 * @param {string} fileName - e.g. 'products.json'
 * @returns {Promise<Object>} The parsed JSON object
 */
async function loadJSON(fileName) {
    const assetsPath = getAssetPath();
    const url = `${assetsPath}assets/data/${fileName}`;
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Error ${response.status}: No se pudo cargar ${url}`);
    }
    return response.json();
}

/**
 * Get a collection from localStorage, optionally seeding from a JSON file.
 * @param {string} collectionName - e.g. 'products', 'orders'
 * @param {string} [seedFile] - JSON file to seed from if localStorage is empty
 * @returns {Promise<Array>} The collection array
 */
async function getCollection(collectionName, seedFile) {
    const stored = localStorage.getItem(`${STORAGE_PREFIX}${collectionName}`);
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch (e) {
            // corrupted data, reseed
        }
    }

    // Try to seed from JSON file
    if (seedFile) {
        try {
            const data = await loadJSON(seedFile);
            const items = data[collectionName] || [];
            localStorage.setItem(`${STORAGE_PREFIX}${collectionName}`, JSON.stringify(items));
            return items;
        } catch (e) {
            console.warn(`Could not seed ${collectionName} from ${seedFile}:`, e);
            return [];
        }
    }

    return [];
}

/**
 * Save a collection to localStorage.
 */
function saveCollection(collectionName, items) {
    localStorage.setItem(`${STORAGE_PREFIX}${collectionName}`, JSON.stringify(items));
}

/**
 * Get the next available ID for a collection.
 */
function getNextId(items) {
    if (items.length === 0) return 1;
    const maxId = items.reduce((max, item) => Math.max(max, item.id || 0), 0);
    return maxId + 1;
}

// ======================================================================
//  Exported API — matches the shape of the old json-server-based services
// ======================================================================

export const localDataStore = {

    // ---- Products ----

    async getProducts() {
        return getCollection('products', 'products.json');
    },

    async getProductById(id) {
        const products = await this.getProducts();
        // id can be the numeric id or the string id_producto
        const numericId = Number(id);
        return products.find(p => p.id === numericId || p.id_producto === id);
    },

    async createProduct(product) {
        const products = await this.getProducts();
        product.id = getNextId(products);
        products.push(product);
        saveCollection('products', products);
        return product;
    },

    async updateProduct(id, updatedProduct) {
        const products = await this.getProducts();
        const numericId = Number(id);
        const index = products.findIndex(p => p.id === numericId);
        if (index !== -1) {
            updatedProduct.id = numericId;
            products[index] = { ...products[index], ...updatedProduct };
            saveCollection('products', products);
            return products[index];
        }
        return null;
    },

    async deleteProduct(id) {
        const products = await this.getProducts();
        const numericId = Number(id);
        const index = products.findIndex(p => p.id === numericId);
        if (index !== -1) {
            const deleted = products.splice(index, 1)[0];
            saveCollection('products', products);
            return deleted;
        }
        return null;
    },

    async getProductsLength() {
        const products = await this.getProducts();
        return products.length;
    },

    async getProductsPagination(page = 1, limit = 5) {
        const products = await this.getProducts();
        const total = products.length;
        const start = (page - 1) * limit;
        const paged = products.slice(start, start + limit);
        return { products: paged, total };
    },

    // ---- Categories ----

    async getCategories() {
        return getCollection('categories', 'categories.json');
    },

    async getCategoryById(id) {
        const categories = await this.getCategories();
        return categories.find(c => c.id_categoria === id);
    },

    // ---- Users ----

    async getUsers() {
        return getCollection('users', 'users.json');
    },

    async getUserById(id) {
        const users = await this.getUsers();
        const numericId = Number(id);
        return users.find(u => u.id === numericId);
    },

    async createUser(user) {
        const users = await this.getUsers();
        user.id = getNextId(users);
        users.push(user);
        saveCollection('users', users);
        return user;
    },

    async updateUser(id, updatedUser) {
        const users = await this.getUsers();
        const numericId = Number(id);
        const index = users.findIndex(u => u.id === numericId);
        if (index !== -1) {
            updatedUser.id = numericId;
            users[index] = { ...users[index], ...updatedUser };
            saveCollection('users', users);
            return users[index];
        }
        return null;
    },

    async deleteUser(id) {
        const users = await this.getUsers();
        const numericId = Number(id);
        const index = users.findIndex(u => u.id === numericId);
        if (index !== -1) {
            const deleted = users.splice(index, 1)[0];
            saveCollection('users', users);
            return deleted;
        }
        return null;
    },

    // ---- Orders ----

    async getOrders() {
        return getCollection('orders', 'orders.json');
    },

    async getOrderById(id) {
        const orders = await this.getOrders();
        const numericId = Number(id);
        return orders.find(o => o.id === numericId);
    },

    async createOrder(order) {
        const orders = await this.getOrders();
        order.id = getNextId(orders);
        orders.push(order);
        saveCollection('orders', orders);
        return order;
    },

    async deleteOrder(id) {
        const orders = await this.getOrders();
        const numericId = Number(id);
        const index = orders.findIndex(o => o.id === numericId);
        if (index !== -1) {
            const deleted = orders.splice(index, 1)[0];
            saveCollection('orders', orders);
            return deleted;
        }
        return null;
    },

    async getOrdersLength() {
        const orders = await this.getOrders();
        return orders.length;
    }
};
