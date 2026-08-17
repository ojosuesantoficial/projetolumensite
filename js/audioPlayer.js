/**
 * Interactive Sound Wave Showcase & Real Audio Player for Lumen Music IA
 */

export class LumenAudioPlayer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;

    this.isPlaying = false;
    this.audio = new Audio();
    this.audio.preload = 'metadata';

    this.audioCtx = null;
    this.analyser = null;
    this.sourceNode = null;
    this.dataArray = null;

    this.tracks = [
      {
        id: 'desde-que-voce-chegou',
        title: 'Desde Que Você Chegou',
        genre: 'SERTANEJO ROMÂNTICO // BACHATA POP',
        tab: 'Desde Que Você Chegou',
        src: 'Musicas/Musica 1.mp3'
      },
      {
        id: 'maria-meu-lugar',
        title: 'Maria, Meu Lugar',
        genre: 'POP ROMÂNTICO // CINEMATIC SOUL',
        tab: 'Meu Lugar',
        src: 'Musicas/Musica 2.mp3'
      },
      {
        id: 'maria-fica-comigo',
        title: 'Maria, Fica Comigo',
        genre: 'R&B ROMÂNTICO // SOUL POP',
        tab: 'Fica Comigo',
        src: 'Musicas/Musica 3.mp3'
      },
      {
        id: 'maria-luz-da-minha-vida',
        title: 'Maria, Luz da Minha Vida',
        genre: 'CINEMATIC BALLAD // ROMANTIC POP',
        tab: 'Luz da Minha Vida',
        src: 'Musicas/Musica 4.mp3'
      }
    ];

    this.currentTrackIndex = 0;
    this.loadTrack(0, false);

    this.initVisualizer();
    this.bindEvents();
    this.bindUI();
  }

  loadTrack(index, autoPlay = true) {
    this.currentTrackIndex = index;
    const track = this.tracks[index];

    this.audio.src = encodeURI(track.src);
    this.audio.load();

    // Update Meta UI
    const titleEl = document.getElementById('player-track-title');
    const genreEl = document.getElementById('player-track-genre');
    if (titleEl) titleEl.innerText = track.title;
    if (genreEl) genreEl.innerText = track.genre;

    // Update Tabs UI
    document.querySelectorAll('.track-tab-btn').forEach((btn, i) => {
      btn.classList.toggle('active', i === index);
    });

    this.updateProgressUI(0, 0);

    if (autoPlay) {
      this.play();
    }
  }

  initVisualizer() {
    if (!this.canvas) return;
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());

    this.renderWaveform = this.renderWaveform.bind(this);
    requestAnimationFrame(this.renderWaveform);
  }

  resizeCanvas() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * (window.devicePixelRatio || 1);
    this.canvas.height = rect.height * (window.devicePixelRatio || 1);
  }

  setupWebAudio() {
    if (this.audioCtx) return;

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioContextClass();
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.8;

      this.sourceNode = this.audioCtx.createMediaElementSource(this.audio);
      this.sourceNode.connect(this.analyser);
      this.analyser.connect(this.audioCtx.destination);

      const bufferLength = this.analyser.frequencyBinCount;
      this.dataArray = new Uint8Array(bufferLength);
    } catch (e) {
      console.warn('Web Audio API restricted or fallback mode:', e);
      this.dataArray = null;
    }
  }

  bindEvents() {
    this.audio.addEventListener('timeupdate', () => {
      if (this.audio.duration) {
        this.updateProgressUI(this.audio.currentTime, this.audio.duration);
      }
    });

    this.audio.addEventListener('loadedmetadata', () => {
      this.updateProgressUI(this.audio.currentTime || 0, this.audio.duration || 0);
    });

    this.audio.addEventListener('ended', () => {
      // Auto-advance to next track
      const nextIndex = (this.currentTrackIndex + 1) % this.tracks.length;
      this.loadTrack(nextIndex, true);
    });

    this.audio.addEventListener('pause', () => {
      this.isPlaying = false;
      this.updatePlayButtonUI(false);
    });

    this.audio.addEventListener('play', () => {
      this.isPlaying = true;
      this.updatePlayButtonUI(true);
    });
  }

  togglePlay() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  play() {
    this.setupWebAudio();
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    this.audio.play().then(() => {
      this.isPlaying = true;
      this.updatePlayButtonUI(true);
    }).catch(err => {
      console.log('Playback error / User interaction needed:', err);
    });
  }

  pause() {
    this.audio.pause();
    this.isPlaying = false;
    this.updatePlayButtonUI(false);
  }

  selectTrack(index) {
    if (index === this.currentTrackIndex) {
      this.togglePlay();
      return;
    }
    this.loadTrack(index, true);
  }

  updatePlayButtonUI(playing) {
    const playBtn = document.getElementById('play-btn');
    if (!playBtn) return;
    if (playing) {
      playBtn.innerHTML = `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <rect x="6" y="4" width="4" height="16" rx="2" />
          <rect x="14" y="4" width="4" height="16" rx="2" />
        </svg>
      `;
    } else {
      playBtn.innerHTML = `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
      `;
    }
  }

  formatTime(seconds) {
    if (isNaN(seconds) || seconds === Infinity || seconds === 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  }

  updateProgressUI(current, duration) {
    const fill = document.getElementById('player-progress-fill');
    const timeCurrent = document.getElementById('time-current');
    const timeTotal = document.getElementById('time-total');

    const progressRatio = duration > 0 ? (current / duration) : 0;

    if (fill) fill.style.width = `${progressRatio * 100}%`;
    if (timeCurrent) timeCurrent.innerText = this.formatTime(current);
    if (timeTotal && duration > 0) timeTotal.innerText = this.formatTime(duration);
  }

  bindUI() {
    const playBtn = document.getElementById('play-btn');
    if (playBtn) {
      playBtn.addEventListener('click', () => this.togglePlay());
    }

    document.querySelectorAll('.track-tab-btn').forEach((btn, idx) => {
      btn.addEventListener('click', () => this.selectTrack(idx));
    });

    const progressTrack = document.getElementById('player-progress-track');
    if (progressTrack) {
      progressTrack.addEventListener('click', (e) => {
        if (!this.audio.duration) return;
        const rect = progressTrack.getBoundingClientRect();
        const clickRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        this.audio.currentTime = clickRatio * this.audio.duration;
        this.updateProgressUI(this.audio.currentTime, this.audio.duration);
      });
    }
  }

  renderWaveform(time) {
    requestAnimationFrame(this.renderWaveform);
    if (!this.ctx || !this.canvas) return;

    const width = this.canvas.width;
    const height = this.canvas.height;
    const ctx = this.ctx;

    ctx.clearRect(0, 0, width, height);

    const barCount = 72;
    const barWidth = width / barCount;
    const t = time * 0.003;
    const hasAudioData = this.isPlaying && this.analyser && this.dataArray;

    if (hasAudioData) {
      this.analyser.getByteFrequencyData(this.dataArray);
    }

    for (let i = 0; i < barCount; i++) {
      let normalizedHeight = 0;

      if (hasAudioData) {
        // Map bar index to frequency bin
        const binIndex = Math.floor((i / barCount) * (this.dataArray.length * 0.75));
        const freqVal = this.dataArray[binIndex] / 255;
        const wave = Math.sin(i * 0.2 + t * 2) * 0.08;
        normalizedHeight = Math.max(0.08, freqVal * 0.95 + wave);
      } else {
        // Fallback procedural ambient wave
        const wave1 = Math.sin(i * 0.18 + t * 2);
        const wave2 = Math.cos(i * 0.28 - t * 1.5);
        const wave3 = Math.sin(i * 0.08 + t);
        const rawVal = Math.abs(wave1 * 0.4 + wave2 * 0.35 + wave3 * 0.25);
        const activityMult = this.isPlaying ? 1.0 : 0.25;
        normalizedHeight = Math.max(0.06, rawVal * activityMult);
      }

      const barHeight = Math.max(8, normalizedHeight * height * 0.88);
      const x = i * barWidth;
      const y = (height - barHeight) / 2;

      // Dynamic Gold Gradient per bar
      const grad = ctx.createLinearGradient(0, y, 0, y + barHeight);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.5, '#f59e0b');
      grad.addColorStop(1, '#92400e');

      ctx.fillStyle = grad;
      ctx.shadowColor = this.isPlaying ? 'rgba(245, 158, 11, 0.6)' : 'transparent';
      ctx.shadowBlur = this.isPlaying ? 10 : 0;
      
      // Draw rounded bar
      ctx.fillRect(x + 2, y, barWidth - 4, barHeight);
    }
  }
}
