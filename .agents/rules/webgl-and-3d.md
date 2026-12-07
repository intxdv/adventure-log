# Agent Rule: Three.js, WebGL & Shaders

Aturan wajib saat menulis, memodifikasi, atau mengoptimalkan canvas 3D WebGL, Three.js, custom GLSL shaders, atau sistem partikel.

---

## 1. Siklus Hidup & GPU Resource Disposal (Anti-Memory Leak)
WebGL tidak melakukan garbage collection otomatis pada resource GPU. Setiap komponen canvas yang unmount atau mesh yang diganti **WAJIB** membersihkan resource secara eksplisit:
- `cancelAnimationFrame(animationFrameId)` pada cleanup.
- Traverse scene untuk `geometry?.dispose()` dan `material.dispose()` (baik single material maupun array).
- Panggil `renderer.dispose()` dan `renderer.forceContextLoss()`.

## 2. Stage Contract & Isolasi UI
- Canvas Three.js latar belakang **WAJIB** menggunakan `pointer-events: none` (kecuali elemen 3D spesifik membutuhkan raycasting interaktif).
- Gunakan `position: fixed` atau `position: absolute` dengan `inset: 0`.
- Jaga `z-index` stacking context tetap terkontrol agar tidak menutupi tombol, teks, atau elemen HTML UI.

## 3. Lighting, Material & Pixel Ratio
- Batasi jumlah lampu aktif: maksimalkan `DirectionalLight` + `AmbientLight` lembut. Hindari > 3 `PointLight` dinamis.
- Gunakan `MeshStandardMaterial` dengan roughness map optimal.
- Batasi pixel ratio renderer untuk mencegah GPU throttling di layar retina ekstrem:
  ```typescript
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  ```
- Animasikan properti 3D (posisi kamera, rotasi, intensitas cahaya) melalui GSAP timeline alih-alih merombak ulang render loop.

## 4. Custom GLSL Shaders & GPU Instancing
- Gunakan uniform standar untuk `ShaderMaterial` / `RawShaderMaterial`: `u_time`, `u_resolution`, `u_mouse`.
- Untuk sistem partikel, gunakan `THREE.Points` atau `THREE.InstancedMesh` dengan `Float32Array` pada `BufferAttribute`. **DILARANG** membuat ribuan individual `THREE.Mesh`.
- Hindari komputasi trigonometri (`sin`, `cos`, `tan`) atau `pow()` berlebihan di loop CPU per frame; pindahkan transformasi titik ke vertex shader GPU.
- Jaga fragment shader tetap ringan untuk perangkat mobile (batasi iterasi raymarching atau domain warping bertingkat).
