
/**
 * Handles interactive UI effects like parallax and tilt
 */

export function initHeroTiltEffect() {
    const heroSection = document.getElementById('hero-section');
    const title = document.getElementById('hero-title');
    const subtitle = document.getElementById('hero-subtitle');

    if (!heroSection || !title || !subtitle) return;

    heroSection.addEventListener('mousemove', (e) => {
        const { offsetWidth: width, offsetHeight: height } = heroSection;
        const { clientX: x, clientY: y } = e;

        // Calculate rotation values (range from -1 to 1)
        const xWalk = (x / width * 2) - 1;
        const yWalk = (y / height * 2) - 1;

        // Max rotation degrees
        const tiltX = yWalk * -10; // Inverted Y for natural feel
        const tiltY = xWalk * 10;

        // Apply transforms
        // Title moves slightly more for depth
        title.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateZ(20px)`;

        // Subtitle moves slightly less
        subtitle.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateZ(10px)`;
    });

    // Reset on mouse leave
    heroSection.addEventListener('mouseleave', () => {
        title.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0)';
        subtitle.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0)';

        // Add transition for smooth reset
        title.style.transition = 'transform 0.5s ease';
        subtitle.style.transition = 'transform 0.5s ease';

        // Remove transition after reset so mousemove is instant
        setTimeout(() => {
            title.style.transition = '';
            subtitle.style.transition = '';
        }, 500);
    });
}
