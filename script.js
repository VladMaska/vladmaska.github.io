function revealOnScroll() {
    var reveals = document.querySelectorAll(".reveal");
    for (var i = 0; i < reveals.length; i++) {
        var windowHeight = window.innerHeight;
        var elementTop = reveals[i].getBoundingClientRect().top;
        if (elementTop < windowHeight - 100) { reveals[i].classList.add("active"); }
    }
}
window.addEventListener("scroll", revealOnScroll);
setTimeout(revealOnScroll, 100);

// --- THREE.JS ---
const canvas = document.querySelector('#bg-canvas');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0f0f11, 0.015); // Легкий туман

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 35;

const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

// Центральная фигура
const geometry = new THREE.IcosahedronGeometry(12, 1);
const material = new THREE.MeshStandardMaterial({
    color: 0x555555, wireframe: true, emissive: 0x222222, transparent: true, opacity: 0.8
});
const mainMesh = new THREE.Mesh(geometry, material);
scene.add(mainMesh);

// --- ПАРТИКЛЫ С МАТЕМАТИКОЙ ---
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 1200; // Увеличил количество
const posArray = new Float32Array(particlesCount * 3);
const initialY = new Float32Array(particlesCount); // Запоминаем изначальную высоту для анимации волны

for (let i = 0; i < particlesCount * 3; i += 3) {
    posArray[i] = (Math.random() - 0.5) * 150;     // X
    posArray[i + 1] = (Math.random() - 0.5) * 150;   // Y
    posArray[i + 2] = (Math.random() - 0.5) * 150;   // Z
    initialY[i / 3] = posArray[i + 1];                 // Сохраняем Y
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
const particlesMaterial = new THREE.PointsMaterial({
    size: 0.15, // Чуть крупнее
    color: 0xffffff,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending
});
const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// Освещение
const pointLight = new THREE.PointLight(0xffffff, 2.5, 100);
pointLight.position.set(0, 25, 15);
scene.add(pointLight);

let mouseX = 0; let mouseY = 0;
let targetX = 0; let targetY = 0;
const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX - windowHalfX);
    mouseY = (event.clientY - windowHalfY);
});

function lerp(start, end, factor) { return start + (end - start) * factor; }

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();

    mainMesh.rotation.y += 0.001;
    mainMesh.rotation.x += 0.001;
    particlesMesh.rotation.y = -elapsedTime * 0.02;

    // --- АНИМАЦИЯ ПАРТИКЛОВ (Волна/Дыхание) ---
    const positions = particlesGeometry.attributes.position.array;
    for (let i = 0; i < particlesCount; i++) {
        const i3 = i * 3;
        const x = positions[i3];
        // Изменяем Y по синусоиде на основе времени и позиции X (создает эффект переливающейся волны)
        positions[i3 + 1] = initialY[i] + Math.sin(elapsedTime * 0.5 + x * 0.05) * 2.5;
    }
    particlesGeometry.attributes.position.needsUpdate = true; // Говорим рендеру обновить точки

    targetX = mouseX * 0.0015; targetY = mouseY * 0.0015;
    mainMesh.rotation.y = lerp(mainMesh.rotation.y, targetX, 0.05);
    mainMesh.rotation.x = lerp(mainMesh.rotation.x, targetY, 0.05);
    mainMesh.position.y = Math.sin(elapsedTime * 0.8) * 1.5;

    camera.position.x = lerp(camera.position.x, mouseX * 0.005, 0.05);
    camera.position.y = lerp(camera.position.y, -mouseY * 0.005, 0.05);
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});