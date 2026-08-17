/**
 * Antigravity 3D Particle & Harmonic Wave Engine for Lumen Music IA
 * Golden Luxury Edition: Zero-G gold dust, acoustic waveform grid, and slow-mo damping.
 */

export class AntigravityScene {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.particles = null;
    this.waveMesh = null;
    this.ringGroup = null;

    this.particleCount = 1400;
    this.particlePositions = null;
    this.particleVelocities = null;

    // Interaction & Slow-Motion Physics State
    this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0, lastX: 0, lastY: 0 };
    this.timeScale = 1.0;
    this.targetTimeScale = 1.0;
    this.mouseTimeout = null;
    this.scrollY = 0;
    this.targetScrollY = 0;

    this.init();
  }

  init() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x000000, 0.0015);

    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 2000);
    this.camera.position.z = 600;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.createZeroGravityParticles();
    this.createHarmonicWaveGrid();
    this.createOrbitalSoundRings();

    this.bindEvents();

    this.clock = new THREE.Clock();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  createZeroGravityParticles() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(this.particleCount * 3);
    const colors = new Float32Array(this.particleCount * 3);
    const scales = new Float32Array(this.particleCount);

    this.particlePositions = positions;
    this.particleVelocities = [];

    // Luxury Gold & Champagne Palette
    const colorGold = new THREE.Color(0xd4af37);
    const colorAmber = new THREE.Color(0xf59e0b);
    const colorBright = new THREE.Color(0xfef08a);

    for (let i = 0; i < this.particleCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 1600;
      positions[i3 + 1] = (Math.random() - 0.5) * 1600;
      positions[i3 + 2] = (Math.random() - 0.5) * 1200;

      this.particleVelocities.push({
        x: (Math.random() - 0.5) * 0.35,
        y: (Math.random() - 0.5) * 0.35,
        z: (Math.random() - 0.5) * 0.25,
        baseScale: 1.0 + Math.random() * 2.5
      });

      const rand = Math.random();
      let chosenColor;
      if (rand < 0.5) chosenColor = colorGold;
      else if (rand < 0.8) chosenColor = colorAmber;
      else chosenColor = colorBright;

      colors[i3] = chosenColor.r;
      colors[i3 + 1] = chosenColor.g;
      colors[i3 + 2] = chosenColor.b;

      scales[i] = this.particleVelocities[i].baseScale;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));

    const particleTexture = this.generateParticleTexture();
    const material = new THREE.PointsMaterial({
      size: 4.0,
      map: particleTexture,
      transparent: true,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.75
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  generateParticleTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.2, 'rgba(254, 240, 138, 0.8)');
    gradient.addColorStop(0.5, 'rgba(212, 175, 55, 0.35)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(32, 32, 32, 0, Math.PI * 2);
    ctx.fill();

    return new THREE.CanvasTexture(canvas);
  }

  createHarmonicWaveGrid() {
    const planeGeo = new THREE.PlaneGeometry(1400, 1400, 40, 40);
    const planeMat = new THREE.MeshBasicMaterial({
      color: 0xd4af37,
      wireframe: true,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending
    });

    this.waveMesh = new THREE.Mesh(planeGeo, planeMat);
    this.waveMesh.rotation.x = -Math.PI / 2.5;
    this.waveMesh.position.y = -280;
    this.waveMesh.position.z = -120;
    this.scene.add(this.waveMesh);
  }

  createOrbitalSoundRings() {
    this.ringGroup = new THREE.Group();
    
    for (let r = 0; r < 2; r++) {
      const ringGeo = new THREE.RingGeometry(220 + r * 140, 222 + r * 140, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.12 - r * 0.04,
        blending: THREE.AdditiveBlending
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 3 + r * 0.2;
      this.ringGroup.add(ringMesh);
    }
    
    this.ringGroup.position.z = -180;
    this.scene.add(this.ringGroup);
  }

  bindEvents() {
    window.addEventListener('mousemove', (e) => {
      this.mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;

      const dx = e.clientX - this.mouse.lastX;
      const dy = e.clientY - this.mouse.lastY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      this.mouse.lastX = e.clientX;
      this.mouse.lastY = e.clientY;

      if (dist > 1.5) {
        this.targetTimeScale = 0.2;
        clearTimeout(this.mouseTimeout);
        this.mouseTimeout = setTimeout(() => {
          this.targetTimeScale = 1.0;
        }, 180);
      }
    }, { passive: true });

    window.addEventListener('scroll', () => {
      this.targetScrollY = window.scrollY;
    }, { passive: true });

    window.addEventListener('resize', () => {
      if (!this.renderer || !this.camera) return;
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });
  }

  animate() {
    requestAnimationFrame(this.animate);

    const elapsedTime = this.clock.getElapsedTime();

    this.timeScale += (this.targetTimeScale - this.timeScale) * 0.08;
    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.05;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.05;
    this.scrollY += (this.targetScrollY - this.scrollY) * 0.06;

    this.camera.position.x = this.mouse.x * 50;
    this.camera.position.y = this.mouse.y * 30 - (this.scrollY * 0.12);
    this.camera.position.z = 600 - (this.scrollY * 0.15);
    this.camera.lookAt(0, - (this.scrollY * 0.12), 0);

    if (this.particles && this.particlePositions) {
      const pos = this.particles.geometry.attributes.position.array;
      const count = this.particleCount;

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const v = this.particleVelocities[i];

        pos[i3] += (v.x + this.mouse.x * 0.08) * this.timeScale;
        pos[i3 + 1] += (v.y + this.mouse.y * 0.08) * this.timeScale;
        pos[i3 + 2] += v.z * this.timeScale;

        if (pos[i3] > 800) pos[i3] = -800;
        if (pos[i3] < -800) pos[i3] = 800;
        if (pos[i3 + 1] > 800) pos[i3 + 1] = -800;
        if (pos[i3 + 1] < -800) pos[i3 + 1] = 800;
        if (pos[i3 + 2] > 600) pos[i3 + 2] = -600;
        if (pos[i3 + 2] < -600) pos[i3 + 2] = 600;
      }
      this.particles.geometry.attributes.position.needsUpdate = true;
      this.particles.rotation.y = elapsedTime * 0.012 * this.timeScale;
    }

    if (this.waveMesh) {
      const wavePos = this.waveMesh.geometry.attributes.position;
      const t = elapsedTime * 1.0 * this.timeScale;

      for (let j = 0; j < wavePos.count; j++) {
        const u = wavePos.getX(j);
        const v = wavePos.getY(j);
        const z = Math.sin(u * 0.01 + t) * Math.cos(v * 0.01 + t) * 18;
        wavePos.setZ(j, z);
      }
      wavePos.needsUpdate = true;
    }

    if (this.ringGroup) {
      this.ringGroup.rotation.z = elapsedTime * 0.03 * this.timeScale;
    }

    this.renderer.render(this.scene, this.camera);
  }
}
