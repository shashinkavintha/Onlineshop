
/**
 * Cart Manager Module
 * Handles all cart operations using LocalStorage
 */

const CART_STORAGE_KEY = 'luxe_attire_cart';

export const cart = {
    /**
     * Get all items from the cart
     * @returns {Array} Array of cart items
     */
    getItems() {
        const stored = localStorage.getItem(CART_STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    },

    /**
     * Add an item to the cart
     * @param {Object} product Product object
     * @param {string} size Selected size
     * @param {string} color Selected color (optional)
     */
    addItem(product, size, color = 'Standard') {
        const items = this.getItems();
        const existingItemIndex = items.findIndex(item =>
            item.id === product.id && item.size === size && item.color === color
        );

        if (existingItemIndex > -1) {
            items[existingItemIndex].quantity += 1;
        } else {
            items.push({
                ...product,
                cartId: `${product.id}-${size}-${color}-${Date.now()}`,
                size,
                color,
                quantity: 1
            });
        }

        this.saveItems(items);
        this.updateCartCount();
        this.showNotification(`Added ${product.name} to cart`);
    },

    /**
     * Remove an item from the cart
     * @param {string} cartId The unique cart item ID
     */
    removeItem(cartId) {
        const items = this.getItems().filter(item => item.cartId !== cartId);
        this.saveItems(items);
        this.updateCartCount();
    },

    /**
     * Update quantity of an item
     * @param {string} cartId 
     * @param {number} newQuantity 
     */
    updateQuantity(cartId, newQuantity) {
        if (newQuantity < 1) return;
        const items = this.getItems();
        const item = items.find(i => i.cartId === cartId);
        if (item) {
            item.quantity = newQuantity;
            this.saveItems(items);
            this.updateCartCount();
        }
    },

    /**
     * Calculate total price
     */
    getTotal() {
        return this.getItems().reduce((total, item) => total + (item.price * item.quantity), 0);
    },

    /**
     * Save items to LocalStorage
     */
    saveItems(items) {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
        // Dispatch event for other components to listen
        window.dispatchEvent(new Event('cartUpdated'));
    },

    /**
     * Update the cart count badge in the DOM
     */
    updateCartCount() {
        const count = this.getItems().reduce((acc, item) => acc + item.quantity, 0);
        const badge = document.getElementById('nav-cart-count');
        if (badge) {
            badge.innerText = count;
            badge.classList.toggle('opacity-0', count === 0);
        }
    },

    /**
     * Simple toast notification
     */
    showNotification(message) {
        const toast = document.createElement('div');
        toast.className = 'fixed bottom-4 right-4 bg-gray-900 text-white px-6 py-3 rounded-lg shadow-xl transform transition-all duration-300 translate-y-20 z-50 flex items-center gap-3';
        toast.innerHTML = `<i class="ph ph-check-circle text-green-400 text-xl"></i> <span>${message}</span>`;

        document.body.appendChild(toast);

        // Animate in
        requestAnimationFrame(() => {
            toast.classList.remove('translate-y-20');
        });

        // Remove after 3s
        setTimeout(() => {
            toast.classList.add('translate-y-20', 'opacity-0');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    },

    /**
     * Initialize cart state on page load
     */
    init() {
        this.updateCartCount();
        window.addEventListener('storage', () => this.updateCartCount()); // Sync tabs
    }
};
