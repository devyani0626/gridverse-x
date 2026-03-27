"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { gsap } from "gsap";

interface HouseNode {
  id: string;
  position: THREE.Vector3;
  energy: number;
  isExploded: boolean;
  group: THREE.Group;
}

export function CityScene({ disasterMode, scrollProgress = 0 }: { disasterMode: boolean, scrollProgress?: number }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const nodesRef = useRef<HouseNode[]>([]);
  const sceneRef = useRef<THREE.Scene | null>(null);

  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(disasterMode ? 0x1a0505 : 0x05070a);
    scene.fog = new THREE.FogExp2(disasterMode ? 0x1a0505 : 0x05070a, 0.04);

    const camera = new THREE.PerspectiveCamera(60, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
    camera.position.set(25, 20, 25);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    currentMount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2.1;

    const ambientLight = new THREE.AmbientLight(0xffffff, disasterMode ? 0.3 : 0.6);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(disasterMode ? 0xff0000 : 0x3b82f6, 5, 100);
    pointLight.position.set(10, 20, 10);
    scene.add(pointLight);

    const gridHelper = new THREE.GridHelper(100, 50, disasterMode ? 0xff0000 : 0x3b82f6, 0x1e293b);
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.1;
    scene.add(gridHelper);

    // Create 36 Houses (6x6 Grid)
    const nodes: HouseNode[] = [];
    const spacing = 8;
    const gridDim = 6;
    const houseGeom = new THREE.BoxGeometry(1.2, 1.2, 1.2);
    const roofGeom = new THREE.ConeGeometry(1, 0.8, 4);

    for (let i = 0; i < gridDim; i++) {
      for (let j = 0; j < gridDim; j++) {
        const x = (i - gridDim / 2) * spacing + (Math.random() - 0.5) * 2;
        const z = (j - gridDim / 2) * spacing + (Math.random() - 0.5) * 2;
        
        const group = new THREE.Group();
        group.position.set(x, 0.6, z);
        
        const houseMat = new THREE.MeshPhongMaterial({
          color: 0x1e293b,
          emissive: disasterMode ? 0xff0000 : 0x3b82f6,
          emissiveIntensity: 0.2,
        });

        const house = new THREE.Mesh(houseGeom, houseMat);
        group.add(house);

        const roof = new THREE.Mesh(roofGeom, new THREE.MeshPhongMaterial({ color: 0x334155 }));
        roof.position.y = 1;
        roof.rotation.y = Math.PI / 4;
        group.add(roof);

        scene.add(group);
        nodes.push({
          id: `node-${i}-${j}`,
          position: new THREE.Vector3(x, 0.6, z),
          energy: Math.random() * 100,
          isExploded: false,
          group,
        });
      }
    }
    nodesRef.current = nodes;

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handleMouseDown = (event: MouseEvent) => {
      const rect = currentMount.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / currentMount.clientWidth) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / currentMount.clientHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(scene.children, true);

      if (intersects.length > 0) {
        let obj = intersects[0].object;
        while (obj.parent && !(obj instanceof THREE.Group)) {
          obj = obj.parent;
        }
        const node = nodesRef.current.find(n => n.group === obj);
        if (node && !node.isExploded) explodeNode(node);
      }
    };

    const explodeNode = (node: HouseNode) => {
      node.isExploded = true;
      const fragments: THREE.Mesh[] = [];
      const fragGeom = new THREE.BoxGeometry(0.4, 0.4, 0.4);
      const fragMat = new THREE.MeshPhongMaterial({ 
        color: disasterMode ? 0xff4444 : 0x00ffff, 
        emissive: disasterMode ? 0xff0000 : 0x3b82f6,
        emissiveIntensity: 1
      });

      for (let i = 0; i < 12; i++) {
        const frag = new THREE.Mesh(fragGeom, fragMat);
        frag.position.copy(node.group.position);
        scene.add(frag);
        fragments.push(frag);

        gsap.to(frag.position, {
          x: frag.position.x + (Math.random() - 0.5) * 6,
          y: frag.position.y + Math.random() * 6,
          z: frag.position.z + (Math.random() - 0.5) * 6,
          duration: 1.2,
          ease: "expo.out",
          onComplete: () => {
            const nearest = nodesRef.current.find(n => !n.isExploded && n !== node);
            if (nearest) {
              gsap.to(frag.position, {
                x: nearest.position.x,
                y: nearest.position.y,
                z: nearest.position.z,
                duration: 0.8,
                ease: "power2.inOut",
                onComplete: () => {
                  scene.remove(frag);
                  const mesh = nearest.group.children[0] as THREE.Mesh;
                  gsap.to((mesh.material as THREE.MeshPhongMaterial), { emissiveIntensity: 2.5, duration: 0.2, yoyo: true, repeat: 1 });
                }
              });
            } else {
              gsap.to(frag.scale, { x: 0, y: 0, z: 0, duration: 0.4, onComplete: () => scene.remove(frag) });
            }
          }
        });
      }

      gsap.to(node.group.scale, { x: 0, y: 0, z: 0, duration: 0.3 });

      const shockGeom = new THREE.RingGeometry(0.1, 0.5, 32);
      const shockMat = new THREE.MeshBasicMaterial({ color: disasterMode ? 0xff0000 : 0x00ffff, transparent: true, side: THREE.DoubleSide });
      const shock = new THREE.Mesh(shockGeom, shockMat);
      shock.position.copy(node.group.position);
      shock.rotation.x = -Math.PI / 2;
      scene.add(shock);
      gsap.to(shock.scale, { x: 30, y: 30, duration: 1 });
      gsap.to(shockMat, { opacity: 0, duration: 1, onComplete: () => scene.remove(shock) });
    };

    currentMount.addEventListener("mousedown", handleMouseDown);

    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      controls.update();
      
      const time = Date.now() * 0.001;
      nodesRef.current.forEach((n, i) => {
        if (!n.isExploded) {
          n.group.position.y = 0.6 + Math.sin(time + i) * 0.2;
          const mesh = n.group.children[0] as THREE.Mesh;
          (mesh.material as THREE.MeshPhongMaterial).emissiveIntensity = (disasterMode ? 0.4 : 0.2) + Math.sin(time * 2 + i) * 0.1;
        }
      });

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      camera.aspect = currentMount.clientWidth / currentMount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frame);
      currentMount.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
      currentMount.removeChild(renderer.domElement);
    };
  }, [disasterMode]);

  useEffect(() => {
    if (sceneRef.current) {
      gsap.to(sceneRef.current.rotation, { y: scrollProgress * Math.PI * 2, duration: 1, ease: "power2.out" });
    }
  }, [scrollProgress]);

  return <div ref={mountRef} className="w-full h-full cursor-crosshair" />;
}
