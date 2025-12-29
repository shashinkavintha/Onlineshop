
/**
 * Renders the navigation bar into the #navbar-container element
 */
export function renderNavbar() {
    const container = document.getElementById('navbar-container');
    if (!container) return;

    // We can check cart count here later
    const cartCount = 0;

    container.innerHTML = `
        <nav class="bg-white/60 backdrop-blur-xl border-b border-white/20 transition-all duration-300">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex justify-between h-20 items-center">
                    <!-- Logo -->
                    <div class="flex-shrink-0 flex items-center">
                        <a href="index.html" class="text-2xl font-bold tracking-tighter text-brand-black">
                            Luxe<span class="text-dark-rose">Attire</span>.
                        </a>
                    </div>

                    <!-- Desktop Menu -->
                    <div class="hidden md:flex space-x-8 items-center">
                        <a href="index.html" class="text-brand-black hover:text-dark-rose font-medium transition-colors">Home</a>
                        <a href="shop.html" class="text-brand-black/80 hover:text-dark-rose font-medium transition-colors">Shop</a>
                        <a href="about.html" class="text-brand-black/80 hover:text-dark-rose font-medium transition-colors">About</a>
                        <a href="contact.html" class="text-brand-black/80 hover:text-dark-rose font-medium transition-colors">Contact</a>
                    </div>

                    <!-- Icons -->
                    <div class="flex items-center space-x-6">
                        <button class="text-brand-black/70 hover:text-brand-black transition-colors">
                            <i class="ph ph-magnifying-glass text-2xl"></i>
                        </button>
                        
                        <!-- Auth Icon -->
                        <div id="auth-container" class="relative">
                            <!-- Injected by JS -->
                        </div>

                        <a href="wishlist.html" class="text-brand-black/70 hover:text-dark-rose transition-colors relative group">
                            <i class="ph ph-heart text-2xl"></i>
                            <span id="nav-wishlist-count" class="absolute -top-1 -right-1 bg-dark-rose text-white text-xs font-bold rounded-full h-4 w-4 flex items-center justify-center opacity-0 transition-opacity">
                                0
                            </span>
                        </a>
                        <a href="cart.html" class="text-brand-black/70 hover:text-brand-black transition-colors relative group">
                            <i class="ph ph-shopping-cart text-2xl"></i>
                            <span id="nav-cart-count" class="absolute -top-1 -right-1 bg-dark-rose text-white text-xs font-bold rounded-full h-4 w-4 flex items-center justify-center opacity-0 transition-opacity">
                                ${cartCount}
                            </span>
                        </a>
                        <!-- Mobile Menu Button -->
                        <button id="mobile-menu-btn" class="md:hidden text-brand-black focus:outline-none">
                            <i class="ph ph-list text-2xl"></i>
                        </button>
                    </div>
                </div>
            </div>

            <!-- Mobile Menu Mobile Panel -->
            <div id="mobile-menu" class="hidden md:hidden bg-white/90 backdrop-blur-xl border-t border-gray-100">
                <div class="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                    <a href="index.html" class="block px-3 py-2 rounded-md text-base font-medium text-brand-black bg-white/50">Home</a>
                    <a href="shop.html" class="block px-3 py-2 rounded-md text-base font-medium text-gray-800 hover:text-dark-rose hover:bg-white/50">Shop</a>
                    <a href="about.html" class="block px-3 py-2 rounded-md text-base font-medium text-gray-800 hover:text-dark-rose hover:bg-white/50">About</a>
                    <a href="contact.html" class="block px-3 py-2 rounded-md text-base font-medium text-gray-800 hover:text-dark-rose hover:bg-white/50">Contact</a>
                     <a href="policies.html" class="block px-3 py-2 rounded-md text-base font-medium text-gray-800 hover:text-dark-rose hover:bg-white/50">Policies</a>
                </div>
            </div>
        </nav>
    `;

    // Mobile Menu Logic
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (mobileBtn && mobileMenu) {
        mobileBtn.addEventListener('click', () => {
            const isHidden = mobileMenu.classList.contains('hidden');
            if (isHidden) {
                mobileMenu.classList.remove('hidden');
                mobileBtn.innerHTML = '<i class="ph ph-x text-2xl"></i>';
            } else {
                mobileMenu.classList.add('hidden');
                mobileBtn.innerHTML = '<i class="ph ph-list text-2xl"></i>';
            }
        });
    }

    // Dynamic Header Scroll Effect
    const navbar = container.querySelector('nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 10) {
            navbar.classList.remove('bg-white/60');
            navbar.classList.add('bg-white/90', 'shadow-md');
        } else {
            navbar.classList.remove('bg-white/90', 'shadow-md');
            navbar.classList.add('bg-white/60');
        }
    });

    renderAuth();
    updateWishlistCount(); // Initial check
}

import { wishlist } from './wishlist.js';

export async function updateWishlistCount() {
    const badge = document.getElementById('nav-wishlist-count');
    if (!badge) return;

    const userStr = localStorage.getItem('user');
    if (!userStr) {
        badge.classList.add('opacity-0');
        return;
    }

    try {
        const user = JSON.parse(userStr);
        const items = await wishlist.getItems(user.id);
        const count = items.length;

        if (count > 0) {
            badge.innerText = count;
            badge.classList.remove('opacity-0');
        } else {
            badge.classList.add('opacity-0');
        }
    } catch (e) {
        console.error('Error updating wishlist count', e);
    }
}

function renderAuth() {
    const authContainer = document.getElementById('auth-container');
    const userStr = localStorage.getItem('user');

    if (userStr) {
        const user = JSON.parse(userStr);
        authContainer.innerHTML = `
            <div class="relative group">
                <button class="text-brand-black/70 hover:text-brand-black transition-colors flex items-center space-x-1">
                     <i class="ph ph-user-circle text-2xl"></i>
                </button>
                
                <!-- Dropdown -->
                <div class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden hidden group-hover:block transition-all z-50">
                    <div class="px-4 py-3 border-b border-gray-100">
                        <p class="text-sm font-medium text-gray-900 truncate">${user.fullName}</p>
                        <p class="text-xs text-gray-500 truncate">${user.email}</p>
                    </div>
                    <a href="profile.html" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                        My Profile
                    </a>
                    <button onclick="logoutCustomer()" class="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50 transition-colors">
                        Sign Out
                    </button>
                </div>
            </div>
        `;
        window.logoutCustomer = () => {
            localStorage.removeItem('user');
            window.location.href = 'index.html';
        };
    } else {
        authContainer.innerHTML = `
            <a href="login.html" class="text-brand-black/70 hover:text-brand-black transition-colors" title="Sign In">
                <i class="ph ph-user text-2xl"></i>
            </a>
        `;
    }
}

/**
 * Renders the footer into the #footer-container element
 */
export function renderFooter() {
    const container = document.getElementById('footer-container');
    if (!container) return;

    container.innerHTML = `
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                <!-- Brand -->
                <div class="col-span-1 md:col-span-1">
                     <a href="#" class="text-2xl font-bold tracking-tighter text-white mb-6 block">
                        Luxe<span class="text-dark-rose">Attire</span>.
                    </a>
                    <p class="text-gray-400 text-sm leading-relaxed">
                        Elevating usage style with timeless designs and premium quality materials.
                    </p>
                    <div class="flex space-x-4 mt-6">
                        <a href="#" class="text-gray-400 hover:text-white transition-colors"><i class="ph ph-facebook-logo text-xl"></i></a>
                        <a href="#" class="text-gray-400 hover:text-white transition-colors"><i class="ph ph-instagram-logo text-xl"></i></a>
                        <a href="#" class="text-gray-400 hover:text-white transition-colors"><i class="ph ph-twitter-logo text-xl"></i></a>
                    </div>
                </div>

                <!-- Links -->
                <div>
                    <h4 class="text-white font-semibold mb-6">Shop</h4>
                    <ul class="space-y-3 text-sm text-gray-400">
                        <li><a href="shop.html" class="hover:text-dark-rose transition-colors">All Products</a></li>
                        <li><a href="#" class="hover:text-dark-rose transition-colors">New Arrivals</a></li>
                        <li><a href="#" class="hover:text-dark-rose transition-colors">Best Sellers</a></li>
                        <li><a href="#" class="hover:text-dark-rose transition-colors">Accessories</a></li>
                    </ul>
                </div>

                <!-- Support -->
                <div>
                    <h4 class="text-white font-semibold mb-6">Support</h4>
                     <ul class="space-y-3 text-sm text-gray-400">
                        <li><a href="contact.html" class="hover:text-dark-rose transition-colors">Contact Us</a></li>
                        <li><a href="policies.html" class="hover:text-dark-rose transition-colors">Privacy Policy</a></li>
                        <li><a href="policies.html" class="hover:text-dark-rose transition-colors">Return Policy</a></li>
                        <li><a href="policies.html" class="hover:text-dark-rose transition-colors">Terms of Service</a></li>
                    </ul>
                </div>

                <!-- Newsletter -->
                <div>
                    <h4 class="text-white font-semibold mb-6">Stay Updated</h4>
                    <p class="text-gray-400 text-sm mb-4">Subscribe to receive updates, access to exclusive deals, and more.</p>
                    <form class="flex" onsubmit="event.preventDefault();">
                        <input type="email" placeholder="Enter your email" class="w-full px-4 py-3 bg-gray-900 border border-gray-800 rounded-l-md focus:outline-none focus:border-dark-rose text-white text-sm">
                        <button type="submit" class="bg-dark-rose text-white px-4 py-3 rounded-r-md hover:bg-opacity-90 transition-colors">
                            <i class="ph ph-paper-plane-right text-lg"></i>
                        </button>
                    </form>
                </div>
            </div>
            
            <div class="border-t border-gray-800 pt-8 text-center text-sm text-gray-500">
                &copy; ${new Date().getFullYear()} LuxeAttire. All rights reserved.
            </div>
        </div>
    `;
}
