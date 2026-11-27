import { useEffect, useRef } from "react";
import type { FC } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

interface PartitionModelViewProps {
  partitionModelUrl: string | null;
  partitionYawDeg: number;
  partitionPitchDeg: number;
  className?: string;
}

// Просмотр перегородки на ленте. Углы приходят из веб-сервиса и обновляются коротким опросом.
// Если модели нет, показывается простой объём стены: так видно поворот и у старых конструкций.
export const PartitionModelView: FC<PartitionModelViewProps> = ({
  partitionModelUrl,
  partitionYawDeg,
  partitionPitchDeg,
  className,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xededef);
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 1.4, 4.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    host.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const light = new THREE.DirectionalLight(0xffffff, 1.3);
    light.position.set(2.5, 4, 3);
    scene.add(light);

    const group = new THREE.Group();
    scene.add(group);
    groupRef.current = group;

    const fit = () => {
      const width = host.clientWidth || 1;
      const height = host.clientHeight || 1;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    fit();

    let frame = 0;
    const draw = () => {
      frame = requestAnimationFrame(draw);
      renderer.render(scene, camera);
    };
    draw();
    window.addEventListener("resize", fit);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", fit);
      groupRef.current = null;
      renderer.dispose();
      if (renderer.domElement.parentElement === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    group.rotation.y = (partitionYawDeg * Math.PI) / 180;
    group.rotation.x = (partitionPitchDeg * Math.PI) / 180;
  }, [partitionYawDeg, partitionPitchDeg]);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    let cancelled = false;

    const clearGroup = () => {
      while (group.children.length > 0) {
        group.remove(group.children[0]);
      }
    };

    const addWall = () => {
      clearGroup();
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 2.4, 0.16),
        new THREE.MeshStandardMaterial({ color: 0xc4b7a6 }),
      );
      wall.position.y = 1.2;
      group.add(wall);
    };

    if (!partitionModelUrl) {
      addWall();
      return;
    }

    const loader = new GLTFLoader();
    loader.load(
      partitionModelUrl,
      (gltf) => {
        if (cancelled) return;
        clearGroup();
        const model = gltf.scene;
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const maxSide = Math.max(size.x, size.y, size.z) || 1;
        const scale = 2.4 / maxSide;
        model.scale.setScalar(scale);
        const center = bounds.getCenter(new THREE.Vector3()).multiplyScalar(scale);
        model.position.sub(center);
        model.position.y += 1.2;
        group.add(model);
      },
      undefined,
      () => {
        if (!cancelled) addWall();
      },
    );

    return () => {
      cancelled = true;
    };
  }, [partitionModelUrl]);

  return <div ref={hostRef} className={className} />;
};
