// ====== THREE.JS 基础场景 ======
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({antialias: true});
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// 自适应屏幕缩放
function resizeScene() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', resizeScene);
resizeScene();

// 创建简单圣诞树
const tree = new THREE.Group();
const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.8, 16),
    new THREE.MeshBasicMaterial({color: 0x8B4513})
);
trunk.position.y = 0.4;
tree.add(trunk);

const cone = new THREE.Mesh(
    new THREE.ConeGeometry(0.8, 1.5, 32),
    new THREE.MeshBasicMaterial({color: 0x00ff00})
);
cone.position.y = 1.6;
tree.add(cone);

// 装饰球（减少数量，降低手机压力）
const ornaments = [];
for(let i=0;i<12;i++){
    const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.08,16,16),
        new THREE.MeshBasicMaterial({color: Math.random()*0xffffff})
    );
    sphere.position.set(
        (Math.random()-0.5)*1.2,
        Math.random()*1.5 + 1,
        (Math.random()-0.5)*1.2
    );
    ornaments.push(sphere);
    tree.add(sphere);
}
scene.add(tree);

// 相机位置优化手机视野
camera.position.z = 4;

// ====== MEDIA PIPE 手势 ======
const videoElement = document.getElementById('webcam');
const hands = new Hands({locateFile: (file) => {
    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
}});
hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.6,  // 手机可降低一点阈值
    minTrackingConfidence: 0.6
});

hands.onResults(results => {
    if(results.multiHandLandmarks && results.multiHandLandmarks.length > 0){
        const lm = results.multiHandLandmarks[0];
        // 识别手掌张开或握拳（距离阈值更短，手机更容易识别）
        const distance = Math.hypot(lm[0].x - lm[9].x, lm[0].y - lm[9].y);
        if(distance > 0.08){  // 调小阈值
            // 手掌张开：旋转圣诞树
            tree.rotation.y += 0.06;
        } else {
            // 握拳：装饰球闪烁
            ornaments.forEach(o => o.material.color.set(Math.random()*0xffffff));
        }
    }
});

// 启动摄像头
const cameraFeed = new Camera(videoElement, {
    onFrame: async () => { await hands.send({image: videoElement}); },
    width: 320,   // 手机摄像头分辨率降低，节省性能
    height: 240
});
cameraFeed.start();

// ====== 渲染循环 ======
function animate(){
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
}
animate();