// 太阳系模拟配置
const planetConfigs = {
    mercury: { size: 0.1, distance: 1.5, speed: 4.74 },
    venus: { size: 0.24, distance: 2.2, speed: 3.50 },
    earth: { size: 0.25, distance: 3.0, speed: 2.98 },
    mars: { size: 0.13, distance: 3.8, speed: 2.41 },
    jupiter: { size: 0.6, distance: 5.2, speed: 1.31 },
    saturn: { size: 0.5, distance: 7.2, speed: 0.97 },
    uranus: { size: 0.3, distance: 9.5, speed: 0.68 },
    neptune: { size: 0.28, distance: 12.0, speed: 0.54 }
};

// 初始化场景、相机和渲染器
let scene, camera, renderer, controls;
let sun, planets = {};
let planetLabels = [];

function init() {
    // 创建场景
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    // 创建相机
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, 5, 15);

    // 创建渲染器
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    // 添加控制器
    initControls();

    // 添加光源
    const ambientLight = new THREE.AmbientLight(0x404040, 1);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
    directionalLight.position.set(0, 0, 0);
    scene.add(directionalLight);

    // 创建太阳
    createSun();

    // 创建行星
    createPlanets();

    // 创建星空背景
    const starfield = THREEx.Planets.createStarfield();
    scene.add(starfield);

    // 添加窗口调整事件
    window.addEventListener('resize', onWindowResize, false);

    // 开始动画
    animate();
}

function initControls() {
    // 实现基本的鼠标控制
    let isMouseDown = false;
    let mouseX = 0, mouseY = 0;
    let cameraAngleX = 0, cameraAngleY = 0;
    let cameraDistance = 15;

    renderer.domElement.addEventListener('mousedown', (event) => {
        isMouseDown = true;
        mouseX = event.clientX;
        mouseY = event.clientY;
    });

    renderer.domElement.addEventListener('mousemove', (event) => {
        if (!isMouseDown) return;

        const deltaX = event.clientX - mouseX;
        const deltaY = event.clientY - mouseY;

        cameraAngleY += deltaX * 0.01;
        cameraAngleX += deltaY * 0.01;

        // 限制垂直角度
        cameraAngleX = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, cameraAngleX));

        mouseX = event.clientX;
        mouseY = event.clientY;

        updateCameraPosition();
    });

    renderer.domElement.addEventListener('mouseup', () => {
        isMouseDown = false;
    });

    // 鼠标滚轮缩放
    renderer.domElement.addEventListener('wheel', (event) => {
        cameraDistance += event.deltaY * 0.01;
        cameraDistance = Math.max(5, Math.min(50, cameraDistance));
        updateCameraPosition();
    });

    function updateCameraPosition() {
        camera.position.x = Math.sin(cameraAngleY) * Math.cos(cameraAngleX) * cameraDistance;
        camera.position.y = Math.sin(cameraAngleX) * cameraDistance;
        camera.position.z = Math.cos(cameraAngleY) * Math.cos(cameraAngleX) * cameraDistance;
        camera.lookAt(0, 0, 0);
    }
}

function createSun() {
    sun = THREEx.Planets.createSun();
    sun.scale.set(1, 1, 1);
    scene.add(sun);
}

function createPlanets() {
    for (const [name, config] of Object.entries(planetConfigs)) {
        const planetGroup = new THREE.Object3D();
        const planetMesh = createPlanetMesh(name);
        
        planetMesh.scale.set(config.size, config.size, config.size);
        planetMesh.position.x = config.distance;
        
        planetGroup.add(planetMesh);
        scene.add(planetGroup);
        
        planets[name] = { group: planetGroup, mesh: planetMesh, config: config };
        
        // 创建行星标签
        createPlanetLabel(name, planetMesh);
        
        // 为土星添加光环
        if (name === 'saturn') {
            const ring = THREEx.Planets.createSaturnRing();
            ring.scale.set(config.size * 2, config.size * 2, config.size * 2);
            ring.position.x = config.distance;
            planetGroup.add(ring);
        }
        
        // 为天王星添加光环
        if (name === 'uranus') {
            const ring = THREEx.Planets.createUranusRing();
            ring.scale.set(config.size * 2, config.size * 2, config.size * 2);
            ring.position.x = config.distance;
            planetGroup.add(ring);
        }
    }
}

function createPlanetMesh(name) {
    switch (name) {
        case 'mercury': return THREEx.Planets.createMercury();
        case 'venus': return THREEx.Planets.createVenus();
        case 'earth': return THREEx.Planets.createEarth();
        case 'mars': return THREEx.Planets.createMars();
        case 'jupiter': return THREEx.Planets.createJupiter();
        case 'saturn': return THREEx.Planets.createSaturn();
        case 'uranus': return THREEx.Planets.createUranus();
        case 'neptune': return THREEx.Planets.createNeptune();
        default: return new THREE.Mesh(
            new THREE.SphereGeometry(0.5, 32, 32),
            new THREE.MeshPhongMaterial({ color: 0x888888 })
        );
    }
}

function createPlanetLabel(name, planetMesh) {
    // 创建Canvas纹理
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    const text = name.charAt(0).toUpperCase() + name.slice(1);
    
    context.font = '16px Arial';
    context.fillStyle = 'white';
    context.textAlign = 'center';
    context.fillText(text, canvas.width / 2, canvas.height / 2 + 5);
    
    const texture = new THREE.Texture(canvas);
    texture.needsUpdate = true;
    
    // 创建标签精灵
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.scale.set(0.8, 0.4, 1);
    
    scene.add(sprite);
    
    planetLabels.push({ sprite: sprite, planet: planetMesh });
}

function updateLabels() {
    for (const label of planetLabels) {
        const sprite = label.sprite;
        const planet = label.planet;
        
        // 计算标签位置
        const labelPosition = planet.position.clone();
        labelPosition.add(new THREE.Vector3(0, planet.scale.x * 0.8, 0));
        

        
        // 标签始终朝向相机
        sprite.position.copy(labelPosition);
    }
}

function animate() {
    requestAnimationFrame(animate);
    
    // 更新行星位置
    const time = Date.now() * 0.001;
    
    for (const [name, planet] of Object.entries(planets)) {
        const config = planet.config;
        const speed = config.speed * 0.5;
        planet.group.rotation.y = time * speed;
        
        // 行星自转
        planet.mesh.rotation.y += 0.01;
    }
    
    // 更新太阳自转
    sun.rotation.y += 0.005;
    
    // 更新标签位置
    updateLabels();
    
    // 渲染场景
    renderer.render(scene, camera);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// 启动应用
window.addEventListener('DOMContentLoaded', init);