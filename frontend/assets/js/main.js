import { renderNavbar, renderFooter } from './modules/ui.js';
import { initSlider } from './modules/slider.js';
import { initHeroTiltEffect } from './modules/interactions.js';
import { fetchProductsFromApi, createProductCard } from './modules/products.js';
import { wishlist } from './modules/wishlist.js';

document.addEventListener('DOMContentLoaded', () => {
    // Render global UI components
    renderNavbar();
    renderFooter();

    // Initialize Slider
    initSlider();

    // Initialize Interactive Effects
    initHeroTiltEffect();

    // Load Latest Products
    loadLatestProducts();
});

async function loadLatestProducts() {
    const container = document.getElementById('latest-products-grid');
    if (!container) return;

    try {
        // Fetch products sorted by newest
        const products = await fetchProductsFromApi({ sort: 'newest' });

        // Take top 8 to have enough for marquee
        let latest = products.slice(0, 8);
        if (latest.length < 4) return; // Need minimal items

        // Duplicate for infinite loop illusion
        const displayItems = [...latest, ...latest];

        container.innerHTML = displayItems.map(product => `
            <div class="w-72 flex-shrink-0 group relative">
                 ${createProductCard(product)}
            </div>
        `).join('');

        // Apply CSS Animation
        container.style.width = 'max-content';
        container.animate([
            { transform: 'translateX(-50%)' },
            { transform: 'translateX(0)' }
        ], {
            duration: 40000,
            iterations: Infinity,
            easing: 'linear'
        });

        // Pause on Hover
        container.addEventListener('mouseenter', () => container.getAnimations().forEach(anim => anim.pause()));
        container.addEventListener('mouseleave', () => container.getAnimations().forEach(anim => anim.play()));

        // Sync Wishlist Status
        await updateWishlistUI(latest);

    } catch (error) {
        console.error('Error loading latest products:', error);
        container.innerHTML = '<div class="w-full text-center text-red-400">Failed to load products.</div>';
    }
}

async function updateWishlistUI(products) {
    const userStr = localStorage.getItem('user');
    if (!userStr) return;

    try {
        const user = JSON.parse(userStr);
        const wishlistItems = await wishlist.getItems(user.id);
        const wishlistIds = new Set(wishlistItems.map(p => p.id));

        document.querySelectorAll('#latest-products-grid [class*="wishlist-icon-"]').forEach(icon => {
            const classes = Array.from(icon.classList);
            const idClass = classes.find(c => c.startsWith('wishlist-icon-'));
            if (idClass) {
                const id = parseInt(idClass.replace('wishlist-icon-', ''));
                if (wishlistIds.has(id)) {
                    icon.classList.remove('ph-heart');
                    icon.classList.add('ph-heart-fill', 'text-dark-rose');
                }
            }
        });
    } catch (error) {
        console.error("Error syncing wishlist UI:", error);
    }
}
