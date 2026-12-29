<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue';

const props = defineProps({
  mode: {
    type: String,
    default: 'video', // 'video' | 'canvas'
  },
});

const VIDEO_PLAYLIST = [
  '/videos/factory-1.mp4',
  '/videos/factory-2.mp4',
  '/videos/factory-3.mp4',
  '/videos/factory-4.mp4',
  '/videos/factory-5.mp4',
];

const currentIndex = ref(0);
const activeSlot = ref(0);
const slotSources = ref([VIDEO_PLAYLIST[0], VIDEO_PLAYLIST[1]]);
const canvasRef = ref(null);

let rotateTimer = null;
let animationId = null;

function startVideoRotation() {
  stopVideoRotation();
  rotateTimer = setInterval(() => {
    const nextIndex = (currentIndex.value + 1) % VIDEO_PLAYLIST.length;
    const nextSlot = activeSlot.value === 0 ? 1 : 0;
    slotSources.value[nextSlot] = VIDEO_PLAYLIST[nextIndex];
    activeSlot.value = nextSlot;
    currentIndex.value = nextIndex;
  }, 5000);
}

function stopVideoRotation() {
  if (rotateTimer) {
    clearInterval(rotateTimer);
    rotateTimer = null;
  }
}

function startCanvas() {
  stopCanvas();
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;

  const nodes = Array.from({ length: 18 }, (_, i) => ({
    x: ((i * 73) % 100) / 100,
    y: ((i * 41) % 100) / 100,
    vx: ((i % 2 === 0 ? 1 : -1) * (0.15 + (i % 4) * 0.05)) / 1000,
    vy: ((i % 3 === 0 ? 1 : -1) * (0.12 + (i % 3) * 0.04)) / 1000,
    r: 2 + (i % 3),
  }));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    const step = 36;
    for (let x = 0; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    for (const n of nodes) {
      if (!prefersReduced) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0.02 || n.x > 0.98) n.vx *= -1;
        if (n.y < 0.02 || n.y > 0.98) n.vy *= -1;
      }
    }

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const ax = nodes[i].x * width;
        const ay = nodes[i].y * height;
        const bx = nodes[j].x * width;
        const by = nodes[j].y * height;
        const dist = Math.hypot(ax - bx, ay - by);
        if (dist < 140) {
          const alpha = (1 - dist / 140) * 0.18;
          ctx.strokeStyle = `rgba(37, 99, 235, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
      }
    }

    for (const n of nodes) {
      ctx.fillStyle = 'rgba(37, 99, 235, 0.28)';
      ctx.beginPath();
      ctx.arc(n.x * width, n.y * height, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!prefersReduced) {
      animationId = requestAnimationFrame(drawFrame);
    }
  }

  resize();
  drawFrame();
  window.addEventListener('resize', resize);
  canvas._cleanupResize = () => window.removeEventListener('resize', resize);
}

function stopCanvas() {
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
  if (canvasRef.value?._cleanupResize) {
    canvasRef.value._cleanupResize();
  }
}

watch(
  () => props.mode,
  (nextMode) => {
    if (nextMode === 'video') {
      stopCanvas();
      startVideoRotation();
    } else {
      stopVideoRotation();
      setTimeout(startCanvas, 0);
    }
  }
);

onMounted(() => {
  if (props.mode === 'video') {
    startVideoRotation();
  } else {
    startCanvas();
  }
});

onUnmounted(() => {
  stopVideoRotation();
  stopCanvas();
});
</script>

<template>
  <div v-if="mode === 'video'" class="video-stage" aria-hidden="true">
    <video
      v-for="(src, slotIdx) in slotSources"
      :key="`${slotIdx}-${src}`"
      :src="src"
      class="live-factory-video live-factory-video-light"
      :class="{ 'is-active': slotIdx === activeSlot }"
      autoplay
      muted
      loop
      playsinline
      preload="auto"
    ></video>
    <div class="video-scrim video-scrim-light"></div>
  </div>
  <canvas
    v-else
    ref="canvasRef"
    class="live-factory-canvas"
    aria-hidden="true"
  ></canvas>
</template>
