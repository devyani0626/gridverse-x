
"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { gsap } from "gsap";
import { motion } from "framer-motion";
import { Zap, ArrowRight, ArrowLeft, Activity } from "lucide-react";

export function EnergyFlowViz() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount) return;

    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(50, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
    camera.position.set(0, 15, 30);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    currentMount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.5;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0x22d3ee, 50, 100);
    pointLight.position.set(0, 10, 0);
    scene.add(pointLight);

    // Nodes Construction
    const createNode = (x: number, z: number, color: number, label: string) => {
      const group = new THREE.Group();
      group.position.set(x, 0, z);

      // Base
      const baseGeom = new THREE.CylinderGeometry(2, 2.5, 0.5, 32);
      const baseMat = new THREE.MeshPhongMaterial({ color: 0x1e293b });
      const base = new THREE.Mesh(baseGeom, baseMat);
      group.add(base);

      // Core
      const coreGeom = new THREE.BoxGeometry(1.5, 3, 1.5);
      const coreMat = new THREE.MeshPhongMaterial({ 
        color, 
        emissive: color, 
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.8
      });
      const core = new THREE.Mesh(coreGeom, coreMat);
      core.position.y = 1.5;
      group.add(core);

      // Rotating Ring
      const ringGeom = new THREE.TorusGeometry(2, 0.05, 16, 100);
      const ringMat = new THREE.MeshBasicMaterial({ color });
      const ring = new THREE.Mesh(ringGeom, ringMat);
      ring.position.y = 1.5;
      ring.rotation.x = Math.PI / 2;
      group.add(ring);

      gsap.to(ring.rotation, { z: Math.PI * 2, duration: 4, repeat: -1, ease: "none" });
      gsap.to(core.position, { y: 2, duration: 2, repeat: -1, yoyo: true, ease: "sine.inOut" });

      scene.add(group);
      return group;
    };

    const nodeA = createNode(-12, 0, 0x22c55e, "PRODUCER"); // Seller (Green)
    const marketplace = createNode(0, 0, 0x3b82f6, "MARKETPLACE"); // Core (Blue)
    const nodeB = createNode(12, 0, 0x22d3ee, "CONSUMER"); // Buyer (Cyan)

    // Flow Paths (Curves)
    const createFlow = (start: THREE.Vector3, end: THREE.Vector3, color: number) => {
      const mid = new THREE.Vector3((start.x + end.x) / 2, 5, (start.z + end.z) / 2);
      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      
      const points = curve.getPoints(50);
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.2 });
      const line = new THREE.Line(geometry, material);
      scene.add(line);

      // Particles
      const particleGeom = new THREE.SphereGeometry(0.2, 8, 8);
      const particleMat = new THREE.MeshBasicMaterial({ color });
      
      const spawnParticle = () => {
        const particle = new THREE.Mesh(particleGeom, particleMat);
        scene.add(particle);
        
        const obj = { t: 0 };
        gsap.to(obj, {
          t: 1,
          duration: 2 + Math.random(),
          ease: "none",
          onUpdate: () => {
            const pos = curve.getPoint(obj.t);
            particle.position.copy(pos);
          },
          onComplete: () => {
            scene.remove(particle);
            spawnParticle();
          }
        });
      };

      for(let i=0; i<5; i++) {
        setTimeout(spawnParticle, i * 400);
      }
    };

    createFlow(new THREE.Vector3(-12, 1.5, 0), new THREE.Vector3(0, 1.5, 0), 0x22c55e);
    createFlow(new THREE.Vector3(0, 1.5, 0), new THREE.Vector3(12, 1.5, 0), 0x22d3ee);

    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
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
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
      currentMount.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="w-full h-full relative group">
      <div ref={mountRef} className="w-full h-full" />
      
      {/* Overlay UI */}
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8">
        <div className="flex justify-between items-start">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-panel p-4 rounded-2xl border-secondary/30">
            <p className="text-[10px] font-bold text-secondary uppercase tracking-widest flex items-center gap-2">
              <Zap className="w-3 h-3" /> Seller Node
            </p>
            <h4 className="text-xl font-headline font-bold">HOUSE_A1_PROD</h4>
            <div className="mt-2 text-[10px] font-mono text-white/40">OUTPUT: +14.2 kWh</div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-4 rounded-2xl border-primary/30 text-center">
            <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Marketplace Core</p>
            <div className="flex items-center gap-4 mt-2">
              <ArrowLeft className="w-4 h-4 text-secondary animate-pulse" />
              <Activity className="w-6 h-6 text-primary animate-spin-slow" />
              <ArrowRight className="w-4 h-4 text-accent animate-pulse" />
            </div>
            <p className="text-[10px] font-mono text-white/40 mt-2">SETTLEMENT: 0.04s</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-panel p-4 rounded-2xl border-accent/30 text-right">
            <p className="text-[10px] font-bold text-accent uppercase tracking-widest flex items-center justify-end gap-2">
              Buyer Node <Zap className="w-3 h-3" />
            </p>
            <h4 className="text-xl font-headline font-bold">HOUSE_B4_CONS</h4>
            <div className="mt-2 text-[10px] font-mono text-white/40">DEMAND: -12.8 kWh</div>
          </motion.div>
        </div>

        <div className="glass-panel p-6 rounded-3xl mx-auto max-w-xl w-full border-none">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-widest text-white/40">Real-time Transmission Path</span>
            <span className="text-xs font-mono text-secondary">98.4% EFFICIENCY</span>
          </div>
          <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-gradient-to-r from-secondary via-primary to-accent"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 5, repeat: -1, ease: "linear" }}
            />
          </div>
          <div className="grid grid-cols-3 gap-4 mt-4 text-[9px] font-mono text-center text-white/40 uppercase">
            <div>Step 1: Generation</div>
            <div>Step 2: Clearing</div>
            <div>Step 3: Consumption</div>
          </div>
        </div>
      </div>
    </div>
  );
}
