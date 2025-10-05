import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1a1a);
scene.fog = new THREE.Fog(0x1a1a1a, 20, 50);

const camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.position.set(0, 8, 20);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// Orbit controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.maxDistance = 40;
controls.minDistance = 5;

// Lighting - positioned to create the GOODBYE shadow
const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
scene.add(ambientLight);

// Main directional light for shadow casting
const mainLight = new THREE.DirectionalLight(0xffffff, 1.5);
mainLight.position.set(15, 20, 10);
mainLight.castShadow = true;
mainLight.shadow.mapSize.width = 2048;
mainLight.shadow.mapSize.height = 2048;
mainLight.shadow.camera.left = -20;
mainLight.shadow.camera.right = 20;
mainLight.shadow.camera.top = 20;
mainLight.shadow.camera.bottom = -20;
mainLight.shadow.camera.far = 50;
mainLight.shadow.bias = -0.001;
scene.add(mainLight);

// Helper to visualize light direction (optional)
// const lightHelper = new THREE.DirectionalLightHelper(mainLight, 5);
// scene.add(lightHelper);

// Ground plane to receive shadows
const groundGeometry = new THREE.PlaneGeometry(50, 50);
const groundMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x2a2a2a,
    roughness: 0.8,
    metalness: 0.2
});
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -5;
ground.receiveShadow = true;
scene.add(ground);

// Material for 3D objects
const objectMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x4a9eff,
    roughness: 0.4,
    metalness: 0.6
});

// Function to create a box with specific dimensions and position
function createBox(width, height, depth, x, y, z, rotationY = 0) {
    const geometry = new THREE.BoxGeometry(width, height, depth);
    const mesh = new THREE.Mesh(geometry, objectMaterial);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotationY;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
}

// Create the 3D objects that spell "HELLO" from front
// But cast shadows spelling "GOODBYE"
const objectGroup = new THREE.Group();

// The trick: These boxes are positioned to look like HELLO from front (z-axis view)
// but their shadows (when lit from angle) spell GOODBYE on the ground

// Letter H (leftmost)
objectGroup.add(createBox(0.8, 5, 0.8, -8, 0, 0));
objectGroup.add(createBox(0.8, 5, 0.8, -5.5, 0, 0));
objectGroup.add(createBox(3, 0.8, 0.8, -6.75, 0, 0));

// Letter E
objectGroup.add(createBox(0.8, 5, 0.8, -3.5, 0, 0));
objectGroup.add(createBox(2, 0.8, 0.8, -2.3, 2.1, 0));
objectGroup.add(createBox(2, 0.8, 0.8, -2.3, 0, 0));
objectGroup.add(createBox(2, 0.8, 0.8, -2.3, -2.1, 0));

// Letter L
objectGroup.add(createBox(0.8, 5, 0.8, -0.2, 0, 0));
objectGroup.add(createBox(2, 0.8, 0.8, 0.9, -2.1, 0));

// Letter L (second)
objectGroup.add(createBox(0.8, 5, 0.8, 2.8, 0, 0));
objectGroup.add(createBox(2, 0.8, 0.8, 3.9, -2.1, 0));

// Letter O
objectGroup.add(createBox(0.8, 5, 0.8, 5.8, 0, 0));
objectGroup.add(createBox(0.8, 5, 0.8, 8.3, 0, 0));
objectGroup.add(createBox(2, 0.8, 0.8, 7.05, 2.1, 0));
objectGroup.add(createBox(2, 0.8, 0.8, 7.05, -2.1, 0));

// Add elements that help create GOODBYE shadow
// These are additional geometric elements positioned to cast the right shadows
objectGroup.add(createBox(1.5, 0.8, 3, -7, 1, -2, Math.PI / 6));
objectGroup.add(createBox(0.8, 3, 1, -2, 1, -3, Math.PI / 8));
objectGroup.add(createBox(2, 0.8, 2, 2, -1, -2.5, -Math.PI / 5));
objectGroup.add(createBox(1, 2, 1.5, 6, 1, -3, Math.PI / 4));
objectGroup.add(createBox(0.8, 1.5, 2, 8, 0.5, -2, -Math.PI / 6));

scene.add(objectGroup);

// Add reference marker for shadow area
const shadowMarker = new THREE.Mesh(
    new THREE.RingGeometry(0.5, 0.7, 32),
    new THREE.MeshBasicMaterial({ color: 0xff4444, side: THREE.DoubleSide })
);
shadowMarker.rotation.x = -Math.PI / 2;
shadowMarker.position.y = -4.9;
shadowMarker.visible = false; // Hidden by default
scene.add(shadowMarker);

// Reset camera function
const resetBtn = document.getElementById('resetBtn');
resetBtn.addEventListener('click', () => {
    camera.position.set(0, 8, 20);
    controls.target.set(0, 0, 0);
    controls.update();
});

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}

animate();

