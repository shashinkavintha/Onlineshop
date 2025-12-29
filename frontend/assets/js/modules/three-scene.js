
import * as THREE from 'three';

/**
 * Initializes a basic Three.js scene in the provided container.
 * @param {HTMLElement} container 
 */
export function initThreeScene(container) {
    if (!container) return;

    // Scene Setup
    const scene = new THREE.Scene();
    // scene.background = new THREE.Color(0xF9FAFB); // Match brand-gray
    // scene.fog = new THREE.Fog(0xF9FAFB, 5, 20);

    // Camera
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.z = 6;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // Geometry - Abstract Interactive Shape
    const geometry = new THREE.IcosidodecahedronGeometry(2.2, 1);

    // Improved Material - Phong for reaction to light
    const material = new THREE.MeshPhongMaterial({
        color: 0xBE123C, // Dark Rose
        emissive: 0x440000,
        specular: 0xffffff,
        shininess: 30,
        wireframe: true,
        transparent: true,
        opacity: 0.2
    });

    const sphere = new THREE.Mesh(geometry, material);
    scene.add(sphere);

    // Inner Core
    const coreGeometry = new THREE.IcosahedronGeometry(1.4, 0);
    const coreMaterial = new THREE.MeshPhongMaterial({
        color: 0x111111,
        wireframe: false,
        flatShading: true,
        transparent: true,
        opacity: 0.9
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    scene.add(core);

    // Dynamic Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    // Mouse Follow Light
    const mouseLight = new THREE.PointLight(0xff0044, 2, 10);
    mouseLight.position.set(0, 0, 5);
    scene.add(mouseLight);

    // Particles
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 200;
    const posArray = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 15;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.05,
        color: 0xBE123C,
        transparent: true,
        opacity: 0.8
    });
    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // Interaction State
    let mouseX = 0;
    let mouseY = 0;
    let targetRotationX = 0;
    let targetRotationY = 0;

    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    // Enhanced Mouse Listener
    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX - windowHalfX);
        mouseY = (event.clientY - windowHalfY);

        // Update light position immediately for responsiveness
        // Map mouse range to 3D space range approx
        mouseLight.position.x = (event.clientX / window.innerWidth) * 10 - 5;
        mouseLight.position.y = -(event.clientY / window.innerHeight) * 10 + 5;
    });

    // Animation Loop
    function animate() {
        requestAnimationFrame(animate);

        // Smooth Rotation Logic (Lerp)
        targetRotationY = mouseX * 0.0005;
        targetRotationX = mouseY * 0.0005;

        // Easing factor 0.05
        sphere.rotation.y += 0.05 * (targetRotationY - sphere.rotation.y);
        sphere.rotation.x += 0.05 * (targetRotationX - sphere.rotation.x);

        core.rotation.y -= 0.05 * (targetRotationY - core.rotation.y); // Counter rotate
        core.rotation.x -= 0.05 * (targetRotationX - core.rotation.x);

        // Constant idle rotation
        sphere.rotation.z += 0.001;

        // Particle movement
        particlesMesh.rotation.y = -mouseX * 0.0002;
        particlesMesh.rotation.x = -mouseY * 0.0002;

        renderer.render(scene, camera);
    }

    animate();

    // Handle Resize
    window.addEventListener('resize', () => {
        if (!container) return;
        const width = container.clientWidth;
        const height = container.clientHeight;

        renderer.setSize(width, height);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
    });
}
