import * as THREE from 'three';

const cover = document.querySelector<HTMLElement>('.joglo-cover');
const mount = cover?.querySelector<HTMLElement>('.joglo-world');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');

if (cover && mount && !motionPreference.matches) {
  try {
    mountJoglo(cover, mount);
  } catch (error) {
    console.warn('Pratinjau joglo menggunakan ilustrasi statis.', error);
  }
}

function mountJoglo(cover: HTMLElement, mount: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setClearColor(0x0c231d, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.26;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x172b25, .04);
  const camera = new THREE.PerspectiveCamera(48, 1, .1, 65);
  const pavilion = new THREE.Group();
  scene.add(pavilion);
  scene.add(new THREE.HemisphereLight(0xc6ddd0, 0x57372e, 1.65));
  const sun = new THREE.DirectionalLight(0xffc891, 2.3);
  sun.position.set(-6, 9, 8);
  scene.add(sun);

  let seed = 14;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  function texture(paint: (context: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    paint(canvas.getContext('2d')!);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return map;
  }

  const woodMap = texture(context => {
    context.fillStyle = '#6d422e';
    context.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 420; i++) {
      const x = random() * 256;
      const bend = 2 + random() * 5;
      context.strokeStyle = random() > .6 ? '#d59e623d' : '#24150847';
      context.lineWidth = .2 + random() * 1.5;
      context.beginPath();
      context.moveTo(x, 0);
      context.bezierCurveTo(x - bend, 95, x + bend, 165, x, 256);
      context.stroke();
    }
  });
  const tileMap = texture(context => {
    context.fillStyle = '#342019';
    context.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 16; row++) {
      for (let column = -1; column < 32; column++) {
        const x = column * 8 + (row % 2) * 4;
        const y = row * 16;
        const base = 29 + Math.floor(random() * 14);
        context.fillStyle = `hsl(${base} 31% ${21 + random() * 16}%)`;
        context.fillRect(x, y, 7.5, 15);
        context.fillStyle = '#edaa7b44';
        context.fillRect(x, y, 1.5, 15);
        context.fillRect(x, y + 14, 7.5, 1);
      }
    }
  });
  const wood = new THREE.MeshStandardMaterial({ map: woodMap, roughness: .83 });
  const darkWood = new THREE.MeshStandardMaterial({ map: woodMap, color: 0x9a6a4b, roughness: .9 });
  const roof = new THREE.MeshStandardMaterial({ map: tileMap, roughness: .91, side: THREE.DoubleSide });
  const gold = new THREE.MeshStandardMaterial({ color: 0xab7741, roughness: .55, metalness: .25 });
  const stone = new THREE.MeshStandardMaterial({ color: 0x67655a, roughness: 1 });
  const path = new THREE.MeshStandardMaterial({ color: 0x39352e, roughness: 1 });
  const floor = new THREE.MeshStandardMaterial({ color: 0x2a3529, roughness: 1 });
  const glow = new THREE.MeshBasicMaterial({ color: 0xffc16d });
  const unitBox = new THREE.BoxGeometry();

  function box(parent: THREE.Object3D, material: THREE.Material, x: number, y: number, z: number, width: number, height: number, depth: number) {
    const mesh = new THREE.Mesh(unitBox, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(width, height, depth);
    parent.add(mesh);
    return mesh;
  }

  function hip(y: number, width: number, depth: number, topY: number, topWidth: number, topDepth: number) {
    const corners = (level: number, w: number, d: number) => [
      new THREE.Vector3(-w, level, d), new THREE.Vector3(w, level, d),
      new THREE.Vector3(w, level, -d), new THREE.Vector3(-w, level, -d),
    ];
    const base = corners(y, width, depth);
    const peak = corners(topY, topWidth, topDepth);
    for (let side = 0; side < 4; side++) {
      const next = (side + 1) % 4;
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(
        [base[side], base[next], peak[next], peak[side]].flatMap(point => point.toArray()), 3));
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, .83, 1, .17, 1], 2));
      geometry.setIndex([0, 1, 2, 0, 2, 3]);
      geometry.computeVertexNormals();
      pavilion.add(new THREE.Mesh(geometry, roof));
    }
  }

  hip(3.29, 4.75, 3.2, 4.29, 2.42, 1.65);
  hip(4.24, 2.46, 1.7, 6.2, 1.22, .12);
  box(pavilion, darkWood, 0, 6.22, 0, 2.69, .13, .27);
  for (const z of [-3.12, 3.12]) {
    box(pavilion, darkWood, 0, 3.28, z, 9.52, .18, .21);
    box(pavilion, gold, 0, 3.34, z, 9.56, .04, .26);
  }

  box(pavilion, stone, 0, .19, 0, 8.45, .39, 5.48);
  box(pavilion, wood, 0, .42, 0, 8.17, .15, 5.22);
  for (let level = 0; level < 3; level++) {
    box(pavilion, stone, 0, .06 + level * .13, 3.35 - level * .22, 3.47 - level * .17, .15, .57);
  }
  for (const z of [-2.27, 2.27]) {
    for (const x of [-3.66, -1.54, 1.54, 3.66]) {
      box(pavilion, wood, x, 1.86, z, .28, 2.78, .3);
      box(pavilion, stone, x, .61, z, .44, .28, .41);
      box(pavilion, darkWood, x, 3.06, z, .46, .25, .46);
      box(pavilion, gold, x, .87, z, .32, .05, .34);
      box(pavilion, gold, x, 2.88, z, .32, .05, .34);
    }
    box(pavilion, darkWood, 0, 3.07, z, 7.92, .26, .28);
  }

  for (const side of [-1, 1]) {
    box(pavilion, wood, side * 2.6, 1.13, 2.27, 1.96, .12, .17);
    box(pavilion, darkWood, side * 2.6, .65, 2.27, 1.96, .12, .17);
    for (let i = 0; i < 10; i++) {
      box(pavilion, wood, side * (1.74 + i * .19), .9, 2.27, .07, .48, .11);
    }
  }

  box(pavilion, wood, 0, 2.86, 1.38, 3.05, .35, .29);
  box(pavilion, gold, 0, 2.7, 1.54, 2.88, .045, .07);
  for (const side of [-1, 1]) {
    box(pavilion, darkWood, side * 1.4, 1.66, 1.38, .17, 2.36, .31);
    box(pavilion, darkWood, side * 2.49, 1.65, -.75, 2.03, 2.35, .17);
  }
  box(pavilion, darkWood, 0, 1.63, -2.15, 7.14, 2.31, .19);
  box(pavilion, gold, 0, 1.58, -.93, 1.66, 2.08, .14);
  box(pavilion, darkWood, 0, 1.58, -.84, 1.55, 1.98, .1);
  const center = new THREE.Mesh(new THREE.TorusGeometry(.26, .013, 8, 40), gold);
  center.position.set(0, 1.68, -.77);
  pavilion.add(center);

  const doors = [-1, 1].map(side => {
    const hinge = new THREE.Group();
    hinge.position.set(side * 1.32, .5, 1.47);
    pavilion.add(hinge);
    const center = -side * .65;
    box(hinge, wood, center, 1.09, 0, 1.29, 2.19, .14);
    for (const edge of [-1, 1]) {
      box(hinge, gold, center + edge * .49, 1.1, .083, .026, 1.84, .027);
      box(hinge, gold, center, 1.1 + edge * .92, .083, 1.0, .026, .027);
    }
    for (let row = 0; row < 3; row++) {
      const medallion = box(hinge, gold, center, .59 + row * .50, .091, .22, .22, .035);
      medallion.rotation.z = Math.PI / 4;
    }
    box(hinge, gold, -side * 1.13, .95, .115, .07, .16, .075);
    return hinge;
  });

  for (const x of [-2.6, 2.6, 0]) {
    const y = x ? 2.64 : 2.56;
    const z = x ? 2.62 : -.53;
    box(pavilion, darkWood, x, y + .38, z, .035, .49, .035);
    box(pavilion, glow, x, y, z, .18, .26, .18);
    box(pavilion, gold, x, y + .15, z, .25, .06, .25);
    box(pavilion, gold, x, y - .15, z, .25, .065, .25);
    for (const dx of [-.1, .1]) {
      for (const dz of [-.1, .1]) box(pavilion, darkWood, x + dx, y, z + dz, .026, .3, .026);
    }
    const light = new THREE.PointLight(0xffa34e, x ? 13 : 18, 6);
    light.position.set(x, y - .12, z + .19);
    pavilion.add(light);
  }

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(74, 50), floor);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -.04, -10);
  scene.add(ground);
  for (let row = 0; row < 13; row++) {
    for (let column = -2; column <= 2; column++) {
      const slab = box(scene, row % 3 === 1 ? stone : path, column * .7, 0, 3.81 + row * .8, .67, .05, .77);
      slab.rotation.y = (random() - .5) * .04;
    }
  }

  const leaves = new THREE.IcosahedronGeometry(1, 0);
  const shrubs = new THREE.InstancedMesh(leaves, new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), 134);
  const plant = new THREE.Object3D();
  for (let i = 0; i < shrubs.count; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const tall = i % 3 === 0;
    const x = side * (tall ? 5 + random() * 9 : 2.5 + random() * 7.5);
    const y = tall ? 2.9 + random() * 5.8 : .09 + random() * .62;
    const z = (tall ? -9 : 2.7) + random() * (tall ? 16 : 6);
    if (tall) box(scene, darkWood, x, y / 2, z, .19 + random() * .2, y, .27);
    plant.position.set(x, y, z);
    plant.scale.set(tall ? 1.4 + random() * 1.7 : .35 + random() * .72, tall ? 1.2 + random() * 1.1 : .18 + random() * .61, tall ? 1.25 : .74);
    plant.rotation.set(random(), random() * Math.PI, random());
    plant.updateMatrix();
    shrubs.setMatrixAt(i, plant.matrix);
    shrubs.setColorAt(i, new THREE.Color().setHSL(.18 + random() * .17, .24 + random() * .26, .13 + random() * .15));
  }
  scene.add(shrubs);

  const sparks = new Float32Array(36 * 3);
  for (let i = 0; i < sparks.length; i += 3) {
    sparks[i] = (random() - .5) * 15;
    sparks[i + 1] = .3 + random() * 6.5;
    sparks[i + 2] = 2 + random() * 9;
  }
  const sparkGeometry = new THREE.BufferGeometry();
  sparkGeometry.setAttribute('position', new THREE.BufferAttribute(sparks, 3));
  const fireflies = new THREE.Points(sparkGeometry, new THREE.PointsMaterial({ color: 0xffcf76, size: .052, opacity: .75, transparent: true, depthWrite: false }));
  scene.add(fireflies);

  let visible = false;
  let contextAvailable = true;
  let frame = 0;
  let lastFrame = 0;
  let pointer = 0;
  let pan = 0;
  const wrapper = cover.querySelector<HTMLElement>('.sticky')!;

  function render(now: number) {
    frame = 0;
    if (!visible || !contextAvailable || document.hidden || motionPreference.matches) return;
    if (now - lastFrame >= 31) {
      lastFrame = now;
      const range = cover.offsetHeight - wrapper.offsetHeight;
      const progress = THREE.MathUtils.smoothstep(-cover.getBoundingClientRect().top / Math.max(range, 1), .02, .77);
      doors[0].rotation.y = 1.49 * progress;
      doors[1].rotation.y = -1.49 * progress;
      pan = THREE.MathUtils.lerp(pan, pointer, .08);
      const initialZ = Math.max(14.1, 9.6 / Math.max(.47, camera.aspect));
      camera.position.set(pan * .92, 2.55 - .62 * progress, THREE.MathUtils.lerp(initialZ, 4.5, progress));
      camera.lookAt(pan * .12, 3.92 - 2.05 * progress, 0);
      fireflies.rotation.y = Math.sin(now / 4000) * .12;
      fireflies.position.y = Math.sin(now / 1100) * .16;
      renderer.render(scene, camera);
      mount.classList.add('is-ready');
    }
    frame = requestAnimationFrame(render);
  }

  function resume() {
    if (visible && contextAvailable && !frame) frame = requestAnimationFrame(render);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = mount;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    resume();
  }

  renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    mount.classList.remove('is-ready');
    contextAvailable = false;
    cancelAnimationFrame(frame);
    frame = 0;
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    contextAvailable = true;
    resume();
  });
  mount.append(renderer.domElement);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    resume();
  });
  visibility.observe(cover);
  new ResizeObserver(resize).observe(mount);
  cover.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const rect = mount.getBoundingClientRect();
    pointer = ((event.clientX - rect.left) / rect.width - .5) * 2;
  });
  cover.addEventListener('pointerleave', () => { pointer = 0; });
  document.addEventListener('visibilitychange', resume);
  motionPreference.addEventListener('change', () => {
    if (motionPreference.matches) mount.classList.remove('is-ready');
    resume();
  });
  resize();
}
