import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { getT } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { useTheme } from '../theme/ThemeContext';
import { FONTS, RADII } from '../theme/tokens';
import { PackagingType } from '../types/models';

interface Product3DViewerProps {
  productName: string;
  brand: string;
  packagingType: PackagingType;
  brandColors: [string, string];
  isVeg: boolean | null;
  frontImageUrl: string | null;
  onCaptureFrontPhoto: (imageDataUrl: string) => void;
}

function buildPacketThreeHtml(params: {
  name: string;
  brand: string;
  packagingType: PackagingType;
  brandColors: [string, string];
  isVeg: boolean | null;
  frontImageUrl: string | null;
  autoSpin: boolean;
  resetSeed: number;
}): string {
  const safeCfg = JSON.stringify({
    name: params.name.slice(0, 36),
    brand: params.brand.slice(0, 24),
    packagingType: params.packagingType,
    c1: params.brandColors[0] || '#16A34A',
    c2: params.brandColors[1] || '#22C55E',
    isVeg: params.isVeg,
    frontImageUrl: params.frontImageUrl,
    autoSpin: params.autoSpin,
  });

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
<style>
  html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; touch-action: none; background: #F5F7FF; font-family: -apple-system, BlinkMacSystemFont, sans-serif; }
  #stage { width: 100%; height: 100%; display: block; cursor: grab; }
  #stage:active { cursor: grabbing; }
  .hint { position: absolute; bottom: 8px; left: 50%; transform: translateX(-50%); background: rgba(27,31,59,0.75); color: #fff; font-size: 11px; padding: 4px 12px; border-radius: 999px; pointer-events: none; white-space: nowrap; }
</style>
</head>
<body>
<canvas id="stage"></canvas>
<div class="hint">Drag to turn • Pinch / scroll to zoom</div>
<script src="https://unpkg.com/three@0.160.0/build/three.min.js"></script>
<script>
(function() {
  const cfg = ${safeCfg};
  const canvas = document.getElementById('stage');

  function createExactPacketCanvas() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 680;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 512, 680);
    grad.addColorStop(0, cfg.c1);
    grad.addColorStop(1, cfg.c2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 680);

    // Subtle diagonal burst stripes for snack pack authenticity
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.arc(256, 260, 210, 0, Math.PI * 2);
    ctx.fill();

    // Top brand ribbon
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    ctx.roundRect(40, 46, 432, 84, 24);
    ctx.fill();

    ctx.fillStyle = cfg.c1;
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(cfg.brand.toUpperCase(), 256, 102);

    // Product title banner
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(36, 158, 440, 210, 28);
    ctx.fill();

    ctx.fillStyle = '#2B2B2B';
    ctx.font = 'bold 38px sans-serif';
    const words = cfg.name.split(' ');
    let line1 = '', line2 = '';
    for (const w of words) {
      if ((line1 + ' ' + w).trim().length <= 16) line1 = (line1 + ' ' + w).trim();
      else line2 = (line2 + ' ' + w).trim();
    }
    ctx.fillText(line1, 256, 244);
    if (line2) ctx.fillText(line2.slice(0, 17), 256, 298);

    // FSSAI Veg / Non-veg square symbol on front bottom-left
    if (cfg.isVeg !== null) {
      const dotColor = cfg.isVeg ? '#15803D' : '#DC2626';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(42, 588, 44, 44);
      ctx.strokeStyle = dotColor;
      ctx.lineWidth = 5;
      ctx.strokeRect(42, 588, 44, 44);
      ctx.fillStyle = dotColor;
      ctx.beginPath();
      ctx.arc(64, 610, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    // Visual food graphic bottom center
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.roundRect(126, 410, 260, 145, 72);
    ctx.fill();
    ctx.fillStyle = cfg.c1;
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('INFOod 3D', 256, 492);

    return c;
  }

  function createBackCanvas() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 680;
    const ctx = c.getContext('2d');
    ctx.fillStyle = cfg.c1;
    ctx.fillRect(0, 0, 512, 680);
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    ctx.beginPath();
    ctx.roundRect(38, 60, 436, 560, 24);
    ctx.fill();
    ctx.fillStyle = '#2B2B2B';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(cfg.name, 256, 130);
    ctx.fillStyle = '#6E6E6E';
    ctx.font = '22px sans-serif';
    ctx.fillText('Tap ingredients below', 256, 200);
    ctx.fillText('to see what is inside', 256, 236);
    // Barcode lines
    ctx.fillStyle = '#2B2B2B';
    for (let x = 110; x < 400; x += 12) {
      ctx.fillRect(x, 470, (x % 24 === 0 ? 6 : 3), 90);
    }
    return c;
  }

  // Fallback 2.5D interactive food render if Three.js cannot load offline
  if (!window.THREE) {
    const ctx = canvas.getContext('2d');
    let rotY = 0.25, scale = 1, dragging = false, lastX = 0;
    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    window.addEventListener('resize', resize); resize();
    canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; });
    window.addEventListener('pointerup', () => dragging = false);
    window.addEventListener('pointermove', e => { if (dragging) { rotY += (e.clientX - lastX) * 0.012; lastX = e.clientX; } });
    canvas.addEventListener('wheel', e => { scale = Math.max(0.7, Math.min(1.6, scale - e.deltaY * 0.001)); });

    const frontC = createExactPacketCanvas();
    if (cfg.frontImageUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => { frontC.getContext('2d').drawImage(img, 0, 0, frontC.width, frontC.height); };
      img.src = cfg.frontImageUrl;
    }
    function draw() {
      if (cfg.autoSpin && !dragging) rotY += 0.014;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2, cy = canvas.height / 2;
      const w = 155 * scale * Math.max(0.28, Math.abs(Math.cos(rotY)));
      const h = 200 * scale;
      ctx.save(); ctx.translate(cx, cy);
      ctx.fillStyle = 'rgba(43,43,43,0.12)';
      ctx.beginPath(); ctx.ellipse(0, h * 0.56, 75 * scale, 14 * scale, 0, 0, Math.PI * 2); ctx.fill();
      ctx.drawImage(frontC, -w / 2, -h / 2, w, h);
      ctx.restore();
      requestAnimationFrame(draw);
    }
    draw();
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.35, 4.3);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  scene.add(new THREE.AmbientLight(0xffffff, 0.95));
  const key = new THREE.DirectionalLight(0xffffff, 1.0);
  key.position.set(3, 5, 4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xfff8f0, 0.45);
  fill.position.set(-4, -1, -3);
  scene.add(fill);

  const frontCanvas = createExactPacketCanvas();
  const frontTex = new THREE.CanvasTexture(frontCanvas);
  const backTex = new THREE.CanvasTexture(createBackCanvas());

  if (cfg.frontImageUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function() {
      const ctx = frontCanvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, frontCanvas.width, frontCanvas.height);
      ctx.drawImage(img, 0, 0, frontCanvas.width, frontCanvas.height);
      frontTex.needsUpdate = true;
    };
    img.src = cfg.frontImageUrl;
  }

  const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.35, metalness: 0.05 });
  const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.45 });
  const sideMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(cfg.c1), roughness: 0.4 });

  const group = new THREE.Group();

  function makePillowBag(w, h, bulge) {
    const geo = new THREE.BoxGeometry(w, h, 0.14, 18, 22, 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const nx = x / (w / 2);
      const ny = y / (h / 2);
      // Crimp top and bottom edges flat, puff center belly
      const sealMask = Math.max(0, 1 - Math.pow(Math.abs(ny), 3.2));
      const xCurve = Math.cos(nx * Math.PI * 0.48);
      const puff = bulge * sealMask * xCurve;
      const sign = z >= 0 ? 1 : -1;
      pos.setZ(i, sign * (0.04 + puff));
    }
    geo.computeVertexNormals();
    return geo;
  }

  if (cfg.packagingType === 'chips_pouch' || cfg.packagingType === 'noodle_pack' || cfg.packagingType === 'biscuit_pack') {
    const w = cfg.packagingType === 'biscuit_pack' ? 1.85 : cfg.packagingType === 'noodle_pack' ? 1.55 : 1.48;
    const h = cfg.packagingType === 'biscuit_pack' ? 1.2 : cfg.packagingType === 'noodle_pack' ? 1.5 : 2.05;
    const bulge = cfg.packagingType === 'biscuit_pack' ? 0.24 : 0.34;
    const mesh = new THREE.Mesh(makePillowBag(w, h, bulge), [sideMat, sideMat, sideMat, sideMat, frontMat, backMat]);
    group.add(mesh);

    // Crimped top & bottom heat-seal fins
    const finGeo = new THREE.BoxGeometry(w * 1.01, 0.12, 0.04);
    const topFin = new THREE.Mesh(finGeo, sideMat);
    topFin.position.y = h / 2 + 0.05;
    const botFin = new THREE.Mesh(finGeo, sideMat);
    botFin.position.y = -h / 2 - 0.05;
    group.add(topFin, botFin);
  } else if (cfg.packagingType === 'bottle') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.55, 40), frontMat);
    body.position.y = -0.15;
    const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.62, 0.45, 40), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, roughness: 0.1 }));
    shoulder.position.y = 0.85;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.22, 32), sideMat);
    cap.position.y = 1.15;
    group.add(body, shoulder, cap);
  } else if (cfg.packagingType === 'can') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 1.85, 40), frontMat);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.2 });
    const topRim = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.64, 0.1, 40), rimMat);
    topRim.position.y = 0.97;
    const botRim = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.58, 0.1, 40), rimMat);
    botRim.position.y = -0.97;
    group.add(body, topRim, botRim);
  } else if (cfg.packagingType === 'jar') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.72, 1.45, 40), frontMat);
    body.position.y = -0.1;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.26, 36), sideMat);
    lid.position.y = 0.75;
    group.add(body, lid);
  } else if (cfg.packagingType === 'dish') {
    // 3D Serving Plate + Dish Bowl with real dish photo/artwork on top
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.05, 0.14, 44), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 }));
    plate.position.y = -0.38;
    const dishDisk = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.9, 0.24, 40), [sideMat, frontMat, sideMat]);
    dishDisk.position.y = -0.18;
    const placard = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 0.08), [sideMat, sideMat, sideMat, sideMat, frontMat, backMat]);
    placard.position.set(0, 0.55, 0);
    group.add(plate, dishDisk, placard);
  } else {
    // Carton / tetra pack
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.95, 0.78), [sideMat, sideMat, sideMat, sideMat, frontMat, backMat]);
    group.add(box);
  }

  scene.add(group);

  let isDragging = false, prevX = 0, prevY = 0;
  let targetRotY = 0.28, targetRotX = 0.08, dist = 4.3, pinchStart = 0;

  canvas.addEventListener('pointerdown', e => { isDragging = true; prevX = e.clientX; prevY = e.clientY; });
  window.addEventListener('pointerup', () => { isDragging = false; });
  window.addEventListener('pointermove', e => {
    if (!isDragging) return;
    targetRotY += (e.clientX - prevX) * 0.013;
    targetRotX = Math.max(-0.7, Math.min(0.7, targetRotX + (e.clientY - prevY) * 0.01));
    prevX = e.clientX; prevY = e.clientY;
  });
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    dist = Math.max(2.5, Math.min(6.4, dist + e.deltaY * 0.004));
  }, { passive: false });
  canvas.addEventListener('touchstart', e => {
    if (e.touches.length === 2) {
      pinchStart = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    }
  });
  canvas.addEventListener('touchmove', e => {
    if (e.touches.length === 2 && pinchStart > 0) {
      const cur = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      dist = Math.max(2.5, Math.min(6.4, dist - (cur - pinchStart) * 0.01));
      pinchStart = cur;
    }
  });
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  function animate() {
    requestAnimationFrame(animate);
    if (cfg.autoSpin && !isDragging) targetRotY += 0.007;
    group.rotation.y += (targetRotY - group.rotation.y) * 0.14;
    group.rotation.x += (targetRotX - group.rotation.x) * 0.14;
    camera.position.z += (dist - camera.position.z) * 0.14;
    renderer.render(scene, camera);
  }
  animate();
})();
</script>
</body>
</html>`;
}

export function Product3DViewer({
  productName,
  brand,
  packagingType,
  brandColors,
  isVeg,
  frontImageUrl,
  onCaptureFrontPhoto,
}: Product3DViewerProps) {
  const { theme } = useTheme();
  const language = useAppStore((s) => s.language);
  const t = getT(language);
  const [autoSpin, setAutoSpin] = useState(true);
  const [resetSeed, setResetSeed] = useState(0);

  const html = useMemo(
    () =>
      buildPacketThreeHtml({
        name: productName,
        brand,
        packagingType,
        brandColors,
        isVeg,
        frontImageUrl,
        autoSpin,
        resetSeed,
      }),
    [productName, brand, packagingType, brandColors, isVeg, frontImageUrl, autoSpin, resetSeed]
  );

  async function handleTakeFrontPhoto() {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      const result = perm.granted
        ? await ImagePicker.launchCameraAsync({ base64: true, quality: 0.65 })
        : await ImagePicker.launchImageLibraryAsync({ base64: true, quality: 0.65 });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const dataUrl = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
        onCaptureFrontPhoto(dataUrl);
      }
    } catch {
      const lib = await ImagePicker.launchImageLibraryAsync({ base64: true, quality: 0.65 });
      if (!lib.canceled && lib.assets[0]) {
        const asset = lib.assets[0];
        const dataUrl = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
        onCaptureFrontPhoto(dataUrl);
      }
    }
  }

  return (
    <View style={[styles.wrapper, { borderColor: theme.border, backgroundColor: theme.card }]}>
      <View style={styles.canvasWrap}>
        {Platform.OS === 'web' ? (
          <iframe
            title={`3D food preview for ${productName}`}
            srcDoc={html}
            style={{ width: '100%', height: '100%', border: 'none', borderRadius: 18 }}
          />
        ) : (
          (() => {
            const NativeWebView = require('react-native-webview').WebView;
            return (
              <NativeWebView
                originWhitelist={['*']}
                source={{ html }}
                style={styles.webview}
                scrollEnabled={false}
                javaScriptEnabled
              />
            );
          })()
        )}
      </View>

      <View style={styles.controlsRow}>
        <Pressable
          onPress={handleTakeFrontPhoto}
          style={[styles.photoBtn, { backgroundColor: theme.primarySoft, borderColor: theme.primary }]}
        >
          <Ionicons name="camera-outline" size={16} color={theme.primary} />
          <Text style={[styles.photoText, { color: theme.primary }]}>
            {frontImageUrl ? 'Update food photo' : t.takeFrontPhoto}
          </Text>
        </Pressable>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable
            onPress={() => setAutoSpin((s) => !s)}
            style={[styles.ctrlBtn, { backgroundColor: theme.background, borderColor: theme.border }]}
          >
            <Ionicons name={autoSpin ? 'pause' : 'play'} size={15} color={theme.text} />
          </Pressable>
          <Pressable
            onPress={() => setResetSeed((n) => n + 1)}
            style={[styles.ctrlBtn, { backgroundColor: theme.background, borderColor: theme.border }]}
          >
            <Ionicons name="refresh" size={15} color={theme.text} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
    padding: 10,
    gap: 10,
  },
  canvasWrap: {
    height: 250,
    borderRadius: RADII.md,
    overflow: 'hidden',
  },
  webview: { flex: 1, backgroundColor: 'transparent' },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  photoText: { fontSize: 13, fontFamily: FONTS.bodySemiBold },
  ctrlBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
