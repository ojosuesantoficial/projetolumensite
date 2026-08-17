/**
 * Ultra-Smooth Scroll-Driven Image Sequence Engine for Lumen Music IA
 * Animates frames 1 to 40 from "Novas Imagens/ezgif-frame-XXX.jpg" smoothly on scroll with lerp damping.
 */

export class ScrollSequenceBackground {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.totalFrames = 40;
    this.images = [];
    this.loadedImagesCount = 0;

    this.currentFrame = 0;
    this.targetFrame = 0;
    this.scrollFraction = 0;
    this.targetScrollFraction = 0;

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize(), { passive: true });

    // Preload all 40 frames
    this.preloadFrames();

    // Scroll listener with passive flag for 60fps performance
    window.addEventListener('scroll', () => {
      this.updateScrollFraction();
    }, { passive: true });

    // Start render loop
    this.render = this.render.bind(this);
    requestAnimationFrame(this.render);
  }

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.renderCurrentFrame();
  }

  updateScrollFraction() {
    const scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    const docHeight = Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight,
      document.body.offsetHeight,
      document.documentElement.offsetHeight,
      document.body.clientHeight,
      document.documentElement.clientHeight
    ) - window.innerHeight;

    if (docHeight > 0) {
      this.targetScrollFraction = Math.min(Math.max(scrollY / docHeight, 0), 1);
    } else {
      this.targetScrollFraction = 0;
    }
  }

  preloadFrames() {
    for (let i = 1; i <= this.totalFrames; i++) {
      const img = new Image();
      const frameNumber = String(i).padStart(3, '0');
      img.src = `Novas Imagens/ezgif-frame-${frameNumber}.jpg`;

      img.onload = () => {
        this.loadedImagesCount++;
        // Render first frame immediately once loaded
        if (i === 1 && this.currentFrame === 0) {
          this.renderCurrentFrame();
        }
      };

      this.images.push(img);
    }
  }

  renderCurrentFrame() {
    if (!this.ctx || !this.canvas) return;
    const frameIndex = Math.min(
      Math.max(Math.round(this.currentFrame), 0),
      this.totalFrames - 1
    );

    const img = this.images[frameIndex];
    if (img && img.complete && img.naturalWidth > 0) {
      const cw = this.canvas.width;
      const ch = this.canvas.height;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      // Calculate object-fit: cover coordinates
      const imgRatio = iw / ih;
      const canvasRatio = cw / ch;

      let drawWidth, drawHeight, offsetX, offsetY;

      if (canvasRatio > imgRatio) {
        drawWidth = cw;
        drawHeight = cw / imgRatio;
        offsetX = 0;
        offsetY = (ch - drawHeight) / 2;
      } else {
        drawHeight = ch;
        drawWidth = ch * imgRatio;
        offsetX = (cw - drawWidth) / 2;
        offsetY = 0;
      }

      this.ctx.clearRect(0, 0, cw, ch);
      this.ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);

      // Peripheral vignette overlay so the golden headset in the center shines with brilliance
      const grad = this.ctx.createRadialGradient(
        cw / 2, ch / 2, Math.min(cw, ch) * 0.15,
        cw / 2, ch / 2, Math.max(cw, ch) * 0.85
      );
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.15)');
      grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.4)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0.88)');

      this.ctx.fillStyle = grad;
      this.ctx.fillRect(0, 0, cw, ch);
    }
  }

  render() {
    requestAnimationFrame(this.render);

    // Smooth Lerp Damping for fluid cinematic frame transition
    this.scrollFraction += (this.targetScrollFraction - this.scrollFraction) * 0.1;
    this.targetFrame = this.scrollFraction * (this.totalFrames - 1);
    this.currentFrame += (this.targetFrame - this.currentFrame) * 0.12;

    this.renderCurrentFrame();
  }
}
