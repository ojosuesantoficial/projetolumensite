import { ScrollSequenceBackground } from './scrollSequence.js';
import { AntigravityScene } from './antigravity3d.js';
import { LumenAudioPlayer } from './audioPlayer.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Smooth Scroll-Driven Frame Animation (Novas Imagens 1-40)
  const scrollBg = new ScrollSequenceBackground('scroll-sequence-canvas');

  // 2. Initialize Persistent 3D Antigravity Floating Particles & Slow-Motion Scene
  const antigravity = new AntigravityScene('antigravity-canvas');

  // 3. Initialize Interactive Sound Wave Showcase & Synthesizer
  const player = new LumenAudioPlayer('audio-waveform-canvas');

  // 4. Magnetic Hover Physics for CTA Buttons
  initMagneticButtons();

  // 5. Bento Grid 3D Card Tilt Effect
  initBentoCardTilt();

  // 6. Authority Metrics Counter on Scroll
  initMetricsObserver();

  // 7. Interactive FAQ Accordion
  initFaqAccordion();

  // 8. Quick Consultation & WhatsApp Form Handlers
  initWhatsAppForms();
});

/**
 * Magnetic Button Attraction Effect
 */
function initMagneticButtons() {
  const magneticButtons = document.querySelectorAll('.btn-magnetic, .nav-cta-btn');

  magneticButtons.forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      // Soft magnetic pull
      btn.style.transform = `translate(${x * 0.28}px, ${y * 0.28}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0px, 0px)';
    });
  });
}

/**
 * 3D Tilt on Hover for Bento Cards
 */
function initBentoCardTilt() {
  const cards = document.querySelectorAll('.bento-card');

  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -5;
      const rotateY = ((x - centerX) / centerX) * 5;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  });
}

/**
 * Animated Authority Metric Counters
 */
function initMetricsObserver() {
  const metricElements = document.querySelectorAll('.metric-number');
  let animated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !animated) {
        animated = true;
        metricElements.forEach((el) => {
          const target = parseFloat(el.getAttribute('data-target'));
          const prefix = el.getAttribute('data-prefix') || '';
          const suffix = el.getAttribute('data-suffix') || '';
          const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
          
          let current = 0;
          const stepTime = 20;
          const totalSteps = 60;
          const increment = target / totalSteps;

          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              current = target;
              clearInterval(timer);
            }
            el.innerText = `${prefix}${current.toFixed(decimals)}${suffix}`;
          }, stepTime);
        });
      }
    });
  }, { threshold: 0.3 });

  const metricsSection = document.querySelector('.metrics-section');
  if (metricsSection) {
    observer.observe(metricsSection);
  }
}

/**
 * FAQ Accordion Expansion
 */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach((item) => {
    const header = item.querySelector('.faq-header');
    header.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close other open FAQ items
      faqItems.forEach((other) => {
        if (other !== item) other.classList.remove('active');
      });

      // Toggle clicked item
      item.classList.toggle('active', !isActive);
    });
  });
}

/**
 * WhatsApp Form & Direct Link Handlers
 */
function initWhatsAppForms() {
  const quickForm = document.getElementById('quick-consult-form');
  const quickInput = document.getElementById('quick-email-input');

  if (quickForm && quickInput) {
    quickForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailOrIdea = encodeURIComponent(quickInput.value.trim());
      const baseMsg = "Olá! Gostaria de conhecer as soluções da Lumen Music IA.";
      const finalMsg = emailOrIdea ? `${baseMsg} Meu contato/projeto: ${emailOrIdea}` : baseMsg;
      
      window.open(`https://wa.me/5519988946958?text=${finalMsg}`, '_blank');
    });
  }
}
