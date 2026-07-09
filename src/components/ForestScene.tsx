import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  alerts,
  compartments,
  devices,
  fireTowers,
  forestBoundary,
  layers,
  patrolRoutes,
  resourcePoints,
  roads,
  waterways,
  type Coord,
  type LayerId
} from '../data/forestData';

export type SceneFeature =
  | { kind: 'compartment'; id: string }
  | { kind: 'alert'; id: string }
  | { kind: 'device'; id: string }
  | { kind: 'tower'; id: string }
  | { kind: 'resource'; id: string }
  | { kind: 'route'; id: string };

type ForestSceneProps = {
  activeLayers: Record<LayerId, boolean>;
  selectedId?: string;
  onFeatureSelect: (feature: SceneFeature) => void;
};

type SceneGroups = Record<LayerId, THREE.Group>;

const layerNames = new Map(layers.map((layer) => [layer.id, layer.name]));

function toVector(point: Coord, y = 0) {
  return new THREE.Vector3(point.x, y, point.z);
}

function makeShape(points: Coord[]) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0].x, -points[0].z);
  points.slice(1).forEach((point) => shape.lineTo(point.x, -point.z));
  shape.closePath();
  return shape;
}

function makeExtrudedPolygon(points: Coord[], depth: number, color: string, opacity = 0.88) {
  const geometry = new THREE.ExtrudeGeometry(makeShape(points), {
    depth,
    bevelEnabled: false
  });
  geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.7,
    metalness: 0.06,
    transparent: true,
    opacity
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function makePolyline(points: Coord[], color: string, radius: number, y: number, opacity = 1) {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => toVector(point, y)));
  const geometry = new THREE.TubeGeometry(curve, 96, radius, 8, false);
  const material = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity,
    roughness: 0.38,
    metalness: 0.18
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  return mesh;
}

function makeBoundaryLine(points: Coord[], color: string) {
  const vectors = [...points, points[0]].map((point) => toVector(point, 4.4));
  const geometry = new THREE.BufferGeometry().setFromPoints(vectors);
  const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 });
  return new THREE.Line(geometry, material);
}

function makeTextSprite(text: string, color = '#dffdf0', width = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = 82;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(3, 20, 18, 0.68)';
  ctx.strokeStyle = 'rgba(89, 232, 196, 0.45)';
  ctx.lineWidth = 2;
  roundRect(ctx, 8, 8, width - 16, 58, 12);
  ctx.fill();
  ctx.stroke();
  ctx.font = '700 24px Microsoft YaHei, PingFang SC, sans-serif';
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, width / 2, 37, width - 36);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(width / 20, 4.1, 1);
  return sprite;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function levelColor(level: string) {
  if (level === '高') return '#ff5d57';
  if (level === '中') return '#f5c85a';
  return '#42d9a4';
}

function attachFeature(object: THREE.Object3D, feature: SceneFeature) {
  object.userData.feature = feature;
  return object;
}

function readFeature(object: THREE.Object3D | null): SceneFeature | undefined {
  let current: THREE.Object3D | null = object;
  while (current) {
    if (current.userData.feature) {
      return current.userData.feature as SceneFeature;
    }
    current = current.parent;
  }
  return undefined;
}

export function ForestScene({ activeLayers, selectedId, onFeatureSelect }: ForestSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const groupsRef = useRef<SceneGroups | null>(null);
  const focusRingRef = useRef<THREE.Mesh | null>(null);
  const focusTargetRef = useRef<THREE.Vector3 | null>(null);
  const coordLookupRef = useRef<Map<string, Coord>>(new Map());

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#061715', 0.0058);

    const camera = new THREE.PerspectiveCamera(42, mount.clientWidth / mount.clientHeight, 0.1, 1200);
    camera.position.set(0, 156, 198);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 96;
    controls.maxDistance = 310;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0, 0, 0);

    const ambient = new THREE.AmbientLight('#b8fff0', 1.2);
    scene.add(ambient);
    const hemi = new THREE.HemisphereLight('#93ffe8', '#09251b', 1.65);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight('#f1ffe9', 2.4);
    sun.position.set(80, 160, 110);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    scene.add(sun);

    const grid = new THREE.GridHelper(280, 28, '#1ab495', '#123934');
    const gridMaterial = grid.material as THREE.Material;
    gridMaterial.transparent = true;
    gridMaterial.opacity = 0.22;
    grid.position.y = -0.35;
    scene.add(grid);

    const base = makeExtrudedPolygon(forestBoundary, 2.4, '#123b2a', 0.92);
    base.position.y = -2.4;
    scene.add(base);
    scene.add(makeBoundaryLine(forestBoundary, '#61f0ce'));

    const groups: SceneGroups = {
      forest: new THREE.Group(),
      fire: new THREE.Group(),
      patrol: new THREE.Group(),
      resource: new THREE.Group()
    };
    Object.entries(groups).forEach(([key, group]) => {
      group.name = `${layerNames.get(key as LayerId)}图层`;
      scene.add(group);
    });
    groupsRef.current = groups;

    const selectable: THREE.Object3D[] = [];
    const coordLookup = new Map<string, Coord>();

    compartments.forEach((compartment, index) => {
      const colors = ['#1f7c55', '#279a65', '#246d5c', '#3a8c55', '#237a48', '#2b8d72', '#579843', '#3f9d67'];
      const mesh = attachFeature(
        makeExtrudedPolygon(compartment.polygon, 4 + (index % 3) * 0.7, colors[index % colors.length], 0.9),
        { kind: 'compartment', id: compartment.id }
      );
      selectable.push(mesh);
      coordLookup.set(compartment.id, compartment.coord);
      groups.forest.add(mesh);

      const edges = new THREE.EdgesGeometry((mesh as THREE.Mesh).geometry);
      const line = new THREE.LineSegments(
        edges,
        new THREE.LineBasicMaterial({ color: '#9fffd8', transparent: true, opacity: 0.22 })
      );
      line.rotation.copy(mesh.rotation);
      line.position.copy(mesh.position);
      groups.forest.add(line);

      const label = makeTextSprite(compartment.name.replace(/[一二三四五六七八]号小班/, ''), '#eaffef', 218);
      label.position.set(compartment.coord.x, 12.5, compartment.coord.z);
      groups.forest.add(label);
    });

    roads.forEach((road) => groups.resource.add(makePolyline(road, '#d7a94d', 0.46, 4.2, 0.88)));
    waterways.forEach((water) => groups.resource.add(makePolyline(water, '#42c8ff', 1.2, 4.7, 0.72)));

    fireTowers.forEach((tower) => {
      const towerGroup = attachFeature(new THREE.Group(), { kind: 'tower', id: tower.id });
      towerGroup.position.set(tower.coord.x, 4.6, tower.coord.z);
      const mast = new THREE.Mesh(
        new THREE.CylinderGeometry(0.9, 1.4, 16, 8),
        new THREE.MeshStandardMaterial({ color: '#dfece3', emissive: '#65f5c7', emissiveIntensity: 0.18 })
      );
      mast.position.y = 8;
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(3.2, 18, 12),
        new THREE.MeshStandardMaterial({ color: '#6af7ca', emissive: '#35ffc7', emissiveIntensity: 0.5 })
      );
      dome.position.y = 18;
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(8, 0.08, 8, 80),
        new THREE.MeshBasicMaterial({ color: '#7fffd4', transparent: true, opacity: 0.42 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 1.2;
      towerGroup.add(mast, dome, ring);
      selectable.push(towerGroup);
      coordLookup.set(tower.id, tower.coord);
      groups.fire.add(towerGroup);
    });

    alerts.forEach((alert) => {
      const marker = attachFeature(new THREE.Group(), { kind: 'alert', id: alert.id });
      marker.position.set(alert.coord.x, 7.4, alert.coord.z);
      const color = levelColor(alert.level);
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(alert.level === '高' ? 3.8 : 3.1, 24, 16),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: alert.level === '高' ? 0.9 : 0.55,
          roughness: 0.25
        })
      );
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(alert.level === '高' ? 9.2 : 7.4, 0.16, 8, 96),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: alert.level === '高' ? 0.62 : 0.42 })
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = -3.9;
      marker.add(sphere, halo);
      marker.userData.pulse = true;
      selectable.push(marker);
      coordLookup.set(alert.id, alert.coord);
      groups.fire.add(marker);
    });

    patrolRoutes.forEach((route) => {
      const routeMesh = attachFeature(makePolyline(route.points, '#74f8a5', 0.36, 6.2, 0.9), {
        kind: 'route',
        id: route.id
      });
      selectable.push(routeMesh);
      const mid = route.points[Math.floor(route.points.length / 2)];
      coordLookup.set(route.id, mid);
      groups.patrol.add(routeMesh);

      route.points.forEach((point, index) => {
        const dot = new THREE.Mesh(
          new THREE.SphereGeometry(index === route.points.length - 1 ? 2.3 : 1.4, 16, 12),
          new THREE.MeshStandardMaterial({
            color: index === route.points.length - 1 ? '#ffffff' : '#7af6a4',
            emissive: '#52f690',
            emissiveIntensity: 0.45
          })
        );
        dot.position.set(point.x, 6.5, point.z);
        groups.patrol.add(dot);
      });
    });

    resourcePoints.forEach((point, index) => {
      const column = attachFeature(new THREE.Group(), { kind: 'resource', id: point.id });
      column.position.set(point.coord.x, 4.2, point.coord.z);
      const height = 8 + index * 2;
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(2.4, 2.4, height, 6),
        new THREE.MeshStandardMaterial({
          color: '#39d8bd',
          emissive: '#22bda4',
          emissiveIntensity: 0.28,
          transparent: true,
          opacity: 0.8
        })
      );
      body.position.y = height / 2;
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(3.8, 3.8, 0.25, 48),
        new THREE.MeshBasicMaterial({ color: '#dffdf0', transparent: true, opacity: 0.28 })
      );
      cap.position.y = height + 0.4;
      column.add(body, cap);
      selectable.push(column);
      coordLookup.set(point.id, point.coord);
      groups.resource.add(column);
    });

    devices.forEach((device) => {
      const marker = attachFeature(new THREE.Group(), { kind: 'device', id: device.id });
      marker.position.set(device.coord.x, 8, device.coord.z);
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 3.4, 5.2),
        new THREE.MeshStandardMaterial({
          color: device.status === '离线' ? '#7a7f7b' : '#bff9e4',
          emissive: device.status === '离线' ? '#1a1f1c' : '#47e7b7',
          emissiveIntensity: device.status === '离线' ? 0.1 : 0.36,
          roughness: 0.35
        })
      );
      const antenna = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 8, 8),
        new THREE.MeshBasicMaterial({ color: '#f2ffe9' })
      );
      antenna.position.y = 5.6;
      marker.add(body, antenna);
      selectable.push(marker);
      coordLookup.set(device.id, device.coord);
      groups.resource.add(marker);
    });

    const focusRing = new THREE.Mesh(
      new THREE.TorusGeometry(12, 0.24, 10, 128),
      new THREE.MeshBasicMaterial({ color: '#fff1a8', transparent: true, opacity: 0.9 })
    );
    focusRing.rotation.x = Math.PI / 2;
    focusRing.visible = false;
    scene.add(focusRing);
    focusRingRef.current = focusRing;
    coordLookupRef.current = coordLookup;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const handlePointerDown = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(selectable, true);
      const feature = readFeature(hits[0]?.object ?? null);
      if (feature) {
        onFeatureSelect(feature);
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);

    const resizeObserver = new ResizeObserver(() => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    resizeObserver.observe(mount);

    let frame = 0;
    const startTime = performance.now();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const elapsed = (performance.now() - startTime) / 1000;

      groups.fire.children.forEach((child) => {
        if (child.userData.pulse) {
          const scale = 1 + Math.sin(elapsed * 3.2 + child.position.x) * 0.08;
          child.scale.setScalar(scale);
        }
      });

      if (focusRing.visible) {
        const scale = 1 + Math.sin(elapsed * 4.4) * 0.12;
        focusRing.scale.setScalar(scale);
        (focusRing.material as THREE.Material).opacity = 0.65 + Math.sin(elapsed * 4.4) * 0.2;
      }

      if (focusTargetRef.current) {
        controls.target.lerp(focusTargetRef.current, 0.07);
        const desired = focusTargetRef.current.clone().add(new THREE.Vector3(0, 118, 136));
        camera.position.lerp(desired, 0.04);
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.geometry) {
          mesh.geometry.dispose();
        }
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(material)) {
          material.forEach((item) => item.dispose());
        } else {
          material?.dispose();
        }
      });
      mount.removeChild(renderer.domElement);
    };
  }, [onFeatureSelect]);

  useEffect(() => {
    const groups = groupsRef.current;
    if (!groups) return;
    (Object.keys(activeLayers) as LayerId[]).forEach((layer) => {
      groups[layer].visible = activeLayers[layer];
    });
  }, [activeLayers]);

  useEffect(() => {
    const ring = focusRingRef.current;
    if (!ring || !selectedId) return;
    const coord = coordLookupRef.current.get(selectedId);
    if (!coord) return;
    ring.position.set(coord.x, 6.8, coord.z);
    ring.visible = true;
    focusTargetRef.current = new THREE.Vector3(coord.x, 0, coord.z);
  }, [selectedId]);

  return <div className="forest-scene" ref={mountRef} />;
}
