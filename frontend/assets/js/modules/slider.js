
/**
 * Hero Slider Module
 * Handles background image transitions and text updates
 */

const slides = [
    {
        image: './assets/images/1.jpg',
        title: 'Redefine Your <span class="text-dark-rose">Elegance</span>',
        subtitle: 'Discover the finest collection of premium apparel designed for the modern individual.'
    },
    {
        image: './assets/images/2.jpg',
        title: 'Timeless <span class="text-dark-rose">Style</span>',
        subtitle: 'Crafted with precision for those who appreciate the details.'
    },
    {
        image: './assets/images/3.jpg',
        title: 'Modern <span class="text-dark-rose">Essentials</span>',
        subtitle: 'Elevate your everyday wardrobe with our curated selection.'
    },
    {
        image: './assets/images/4.jpg',
        title: 'Bold & <span class="text-dark-rose">Beautiful</span>',
        subtitle: 'Make a statement with our exclusive seasonal pieces.'
    }
];

let currentIndex = 0;
let slideInterval;

export function initSlider() {
    const heroSection = document.getElementById('hero-section');
    const heroTitle = document.getElementById('hero-title');
    const heroSubtitle = document.getElementById('hero-subtitle');
    const prevBtn = document.getElementById('slider-prev');
    const nextBtn = document.getElementById('slider-next');

    if (!heroSection) return;

    // Set initial state
    updateSlide(0);

    // Auto play
    startAutoPlay();

    // Event Listeners
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            stopAutoPlay();
            prevSlide();
            startAutoPlay();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            stopAutoPlay();
            nextSlide();
            startAutoPlay();
        });
    }

    function updateSlide(index) {
        // Preload next image
        const nextIndex = (index + 1) % slides.length;
        new Image().src = slides[nextIndex].image;

        const slide = slides[index];

        // Background Transition
        // We use a pseudo-element or separate div for smooth crossfade ideally, 
        // but for simplicity and performance we'll just swap the background image
        // and use a CSS transition on the container if possible, or just fade text.

        // Better approach for smooth background fade:
        const bgContainer = document.getElementById('hero-bg');
        if (bgContainer) {
            // Create a new layer on top
            const newLayer = document.createElement('div');
            newLayer.className = 'absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000 opacity-0 z-0';
            newLayer.style.backgroundImage = `url('${slide.image}')`;
            bgContainer.appendChild(newLayer);

            // Fade it in
            requestAnimationFrame(() => {
                newLayer.classList.remove('opacity-0');
            });

            // Remove old layers after transition
            setTimeout(() => {
                while (bgContainer.children.length > 1) {
                    bgContainer.removeChild(bgContainer.firstChild);
                }
            }, 1000);
        }

        // Text Animation (Fade Out -> Change -> Fade In)
        if (heroTitle && heroSubtitle) {
            heroTitle.classList.remove('animate-slide-up');
            heroSubtitle.classList.remove('animate-slide-up');

            // Trigger reflow
            void heroTitle.offsetWidth;

            heroTitle.innerHTML = slide.title;
            heroSubtitle.textContent = slide.subtitle;

            heroTitle.classList.add('animate-slide-up');
            heroSubtitle.classList.add('animate-slide-up');
        }

        // Update dots if we had them
        updateDots(index);
    }

    function nextSlide() {
        currentIndex = (currentIndex + 1) % slides.length;
        updateSlide(currentIndex);
    }

    function prevSlide() {
        currentIndex = (currentIndex - 1 + slides.length) % slides.length;
        updateSlide(currentIndex);
    }

    function startAutoPlay() {
        slideInterval = setInterval(nextSlide, 5000);
    }

    function stopAutoPlay() {
        clearInterval(slideInterval);
    }

    function updateDots(index) {
        const dotsContainer = document.getElementById('slider-dots');
        if (!dotsContainer) return;

        dotsContainer.innerHTML = slides.map((_, i) => `
            <button 
                onclick="document.dispatchEvent(new CustomEvent('changeSlide', {detail: ${i}}))"
                class="w-3 h-3 rounded-full transition-all duration-300 ${i === index ? 'bg-white w-8' : 'bg-white/50 hover:bg-white'}"
                aria-label="Go to slide ${i + 1}"
            ></button>
        `).join('');
    }

    // Helper for dots click
    document.addEventListener('changeSlide', (e) => {
        stopAutoPlay();
        currentIndex = e.detail;
        updateSlide(currentIndex);
        startAutoPlay();
    });
}
