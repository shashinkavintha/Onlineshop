import { cart } from './cart.js';
import { wishlist } from './wishlist.js';
import { updateWishlistCount } from './ui.js';

const API_URL = 'http://localhost:8080/api/products';
const BACKEND_URL = 'http://localhost:8080/';

export let products = [];

export async function fetchCategories() {
    try {
        const response = await fetch(`${BACKEND_URL}api/categories`);
        if (!response.ok) throw new Error('Failed to fetch categories');
        return await response.json();
    } catch (error) {
        console.error('Error loading categories:', error);
        return [];
    }
}

export async function fetchProductsFromApi(filters = {}) {
    try {
        const params = new URLSearchParams();
        if (filters.search) params.append('search', filters.search);
        if (filters.category) params.append('category', filters.category);
        if (filters.minPrice) params.append('minPrice', filters.minPrice);
        if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
        if (filters.sort) params.append('sort', filters.sort);

        const url = `${API_URL}?${params.toString()}`;
        const response = await fetch(url);

        if (!response.ok) throw new Error('Failed to fetch products');
        const data = await response.json();

        // Map backend data to frontend structure
        products = data.map(p => ({
            id: p.id,
            name: p.name,
            price: p.price,
            category: p.category,
            // Handle image URL: if http present use it, else prepend backend URL
            image: p.imageUrl ? (p.imageUrl.startsWith('http') ? p.imageUrl : `${BACKEND_URL}${p.imageUrl}`) : 'https://via.placeholder.com/300',
            description: p.description,
            stockQuantity: p.stockQuantity
        }));

        return products;
    } catch (error) {
        console.error('Error loading products:', error);
        return [];
    }
}

export function createProductCard(product) {
    // Check if user is logged in
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    const isOutOfStock = product.stockQuantity <= 0;

    return `
        <div class="group relative ${isOutOfStock ? 'opacity-75' : ''}">
            <div class="aspect-h-1 aspect-w-1 w-full overflow-hidden rounded-md bg-gray-200 lg:aspect-none group-hover:opacity-75 lg:h-80 transition-opacity relative">
                <img src="${product.image}" alt="${product.name}" class="h-full w-full object-cover object-center lg:h-full lg:w-full ${isOutOfStock ? 'grayscale' : ''}">
                ${isOutOfStock ? `
                    <div class="absolute inset-0 bg-black/10 flex items-center justify-center">
                         <span class="bg-brand-black text-white px-3 py-1 text-sm font-bold uppercase tracking-wider rounded">Sold Out</span>
                    </div>
                ` : ''}
            </div>

            <!-- Buttons moved OUTSIDE the image container to ensure they are on top of the generic link overlay -->
            
            <!-- Wishlist Button -->
            <button 
                onclick="window.toggleWishlist(event, '${product.id}')"
                class="absolute top-4 right-4 bg-white/80 backdrop-blur-sm p-2 rounded-full shadow-sm hover:bg-white hover:text-dark-rose transition-all z-50 cursor-pointer"
                title="Add to Wishlist"
            >
                <i class="ph ph-heart text-xl wishlist-icon-${product.id}"></i>
            </button>

            <!-- Quick Add Button (Visible on Hover/Focus) -->
            ${!isOutOfStock ? `
            <button 
                onclick="window.addToCart('${product.id}')"
                class="absolute bottom-4 right-4 bg-white text-brand-black p-3 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 hover:bg-dark-rose hover:text-white focus:opacity-100 z-50"
                title="Add to Cart"
            >
                <i class="ph ph-shopping-bag-open text-xl"></i>
            </button>
            ` : ''}

            <div class="mt-4 flex justify-between">
                <div>
                    <h3 class="text-sm text-gray-700">
                        <a href="product.html?id=${product.id}">
                            <span aria-hidden="true" class="absolute inset-0 z-10"></span> <!-- Link Overlay (z-10) -->
                            ${product.name}
                        </a>
                    </h3>
                    <p class="mt-1 text-sm text-gray-500">${product.category}</p>
                </div>
                <p class="text-sm font-medium text-gray-900">$${product.price ? product.price.toFixed(2) : '0.00'}</p>
            </div>
        </div>
    `;
}

// Global toggle handler
window.toggleWishlist = async (event, productId) => {
    event.preventDefault(); // Stop navigation
    event.stopPropagation(); // Stop bubbling

    console.log('Toggling wishlist for:', productId);

    const userStr = localStorage.getItem('user');
    if (!userStr) {
        alert('Please login to use Wishlist');
        window.location.href = 'login.html';
        return;
    }

    const user = JSON.parse(userStr);
    const icon = event.currentTarget.querySelector('i');

    // Convert to number for backend safety
    const pId = parseInt(productId);

    // Optimistic toggle
    const isFilled = icon.classList.contains('ph-heart-fill');

    if (isFilled) {
        // Remove
        icon.classList.remove('ph-heart-fill', 'text-dark-rose');
        icon.classList.add('ph-heart');
        const success = await wishlist.removeItem(user.id, pId);
        if (!success) {
            // Revert if failed
            icon.classList.add('ph-heart-fill', 'text-dark-rose');
            icon.classList.remove('ph-heart');
            console.error('Failed to remove from wishlist');
            alert('Failed to remove from wishlist');
        } else {
            await updateWishlistCount(); // Update Count

            // Special handling for Wishlist Page: Remove the card entirely
            if (window.location.pathname.endsWith('wishlist.html')) {
                // Find the parent card div and remove it
                const card = event.currentTarget.closest('.group');
                if (card) {
                    card.remove();
                    // Check if empty
                    const remaining = document.querySelectorAll('#wishlist-container .group');
                    if (remaining.length === 0) {
                        window.location.reload(); // To show empty state or just simpler reload
                    }
                }
            }
        }
    } else {
        // Add (should rarely happen on wishlist page unless we implement undo)
        icon.classList.remove('ph-heart');
        icon.classList.add('ph-heart-fill', 'text-dark-rose');
        const success = await wishlist.addItem(user.id, pId);
        if (!success) {
            // Revert if failed
            icon.classList.add('ph-heart');
            icon.classList.remove('ph-heart-fill', 'text-dark-rose');
            console.error('Failed to add to wishlist');
            alert('Failed to add to wishlist');
        } else {
            await updateWishlistCount(); // Update Count
        }
    }
};

// Expose addToCart to window for the inline onclick handlers (simpler than event delegation for now)
window.addToCart = (id) => {
    // Prevent the link click from firing (the link covers the whole card)
    event.preventDefault();
    event.stopPropagation();

    console.log('Adding to cart:', id);

    const product = products.find(p => p.id == id);
    if (!product) return;

    // Check stock locally as well
    if (product.stockQuantity <= 0) {
        alert('Sorry, this item is out of stock.');
        return;
    }

    cart.addItem(product, 'M'); // Default size M for quick add
};

// Fallback synchronous getter (only works if products are loaded)
export function getProductById(id) {
    // Ensure loosely typed equality check for string IDs from URL
    return products.find(p => p.id == id);
}

// New Async API getter
export async function fetchProductById(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) throw new Error('Product not found');
        const p = await response.json();

        // Map backend data to frontend structure (same logic as list)
        return {
            id: p.id,
            name: p.name,
            price: p.price,
            category: p.category,
            image: p.imageUrl ? (p.imageUrl.startsWith('http') ? p.imageUrl : `${BACKEND_URL}${p.imageUrl}`) : 'https://via.placeholder.com/300',
            description: p.description,
            stockQuantity: p.stockQuantity
        };
    } catch (error) {
        console.error('Error fetching product:', error);
        return null;
    }
}
