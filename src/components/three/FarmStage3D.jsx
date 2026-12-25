import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import SolarPoultryHubModel from './SolarPoultryHubModel';
import GradedEggTrayModel from './GradedEggTrayModel';
import DispatchHubModel from './DispatchHubModel';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}

function checkWebGLSupport() {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

const CHAPTER_CAMERA = [
  { pos: [6.4, 4.1, 6.8], target: [0, 0.15, 0] },
  { pos: [4.2, 3.05, 4.5], target: [0, 0.28, 0] },
  { pos: [2.45, 2.05, 2.9], target: [0, 0.56, 0] },
  { pos: [5.0, 4.05, 5.4], target: [0, 0.1, 0] },
];

function FarmSceneRig({
  activeChapter,
  scrollProgress,
  reducedMotion,
  isDark,
  controlsRef,
  userDraggingRef,
  transitionTick,
}) {
  const { camera, invalidate } = useThree();
  const hubGroupRef = useRef(null);
  const trayGroupRef = useRef(null);
  const dispatchGroupRef = useRef(null);

  const settledRef = useRef(false);

  const desiredPos = useMemo(() => new THREE.Vector3(6.4, 4.1, 6.8), []);
  const desiredTarget = useMemo(() => new THREE.Vector3(0, 0.15, 0), []);

  useEffect(() => {
    settledRef.current = false;
    invalidate();
  }, [activeChapter, transitionTick, invalidate]);

  useEffect(() => {
    if (reducedMotion) {
      const cfg = CHAPTER_CAMERA[activeChapter] || CHAPTER_CAMERA[0];
      camera.position.set(...cfg.pos);
      if (controlsRef.current) {
        controlsRef.current.target.set(...cfg.target);
        controlsRef.current.update();
      }
      if (hubGroupRef.current) {
        const active = activeChapter === 0;
        hubGroupRef.current.visible = active;
        hubGroupRef.current.scale.setScalar(active ? 1 : 0.001);
      }
      if (trayGroupRef.current) {
        const active = activeChapter === 1 || activeChapter === 2;
        trayGroupRef.current.visible = active;
        trayGroupRef.current.scale.setScalar(active ? 1 : 0.001);
      }
      if (dispatchGroupRef.current) {
        const active = activeChapter === 3;
        dispatchGroupRef.current.visible = active;
        dispatchGroupRef.current.scale.setScalar(active ? 1 : 0.001);
      }
      invalidate();
    }
  }, [activeChapter, reducedMotion, camera, controlsRef, invalidate]);

  useFrame((state, delta) => {
    const cfg = CHAPTER_CAMERA[activeChapter] || CHAPTER_CAMERA[0];

    const yawOffset = reducedMotion ? 0 : (scrollProgress - 0.5) * 0.36;
    desiredPos.set(
      cfg.pos[0] * Math.cos(yawOffset) - cfg.pos[2] * Math.sin(yawOffset) * 0.18,
      cfg.pos[1],
      cfg.pos[2]
    );
    desiredTarget.set(...cfg.target);

    if (!reducedMotion && !userDraggingRef.current && !settledRef.current) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.x, 4.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.y, 4.2, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.z, 4.2, delta);

      if (controlsRef.current) {
        controlsRef.current.target.x = THREE.MathUtils.damp(
          controlsRef.current.target.x,
          desiredTarget.x,
          5,
          delta
        );
        controlsRef.current.target.y = THREE.MathUtils.damp(
          controlsRef.current.target.y,
          desiredTarget.y,
          5,
          delta
        );
        controlsRef.current.target.z = THREE.MathUtils.damp(
          controlsRef.current.target.z,
          desiredTarget.z,
          5,
          delta
        );
        controlsRef.current.update();
      }

      if (camera.position.distanceTo(desiredPos) < 0.03) {
        settledRef.current = true;
      }
    }

    const dampModel = (ref, isActive, rotateSpeed = 0.12) => {
      if (!ref.current) return;
      const targetScale = isActive ? 1 : 0.001;
      const next = THREE.MathUtils.damp(ref.current.scale.x, targetScale, 7, delta);
      ref.current.scale.setScalar(next);
      ref.current.visible = next > 0.02;
      if (isActive && !reducedMotion && !userDraggingRef.current) {
        ref.current.rotation.y = Math.sin(state.clock.elapsedTime * rotateSpeed) * 0.16;
      }
    };

    dampModel(hubGroupRef, activeChapter === 0, 0.14);
    dampModel(trayGroupRef, activeChapter === 1 || activeChapter === 2, 0.18);
    dampModel(dispatchGroupRef, activeChapter === 3, 0.12);
  });

  const skyColor = isDark ? '#122229' : '#E8F1F2';

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[skyColor, 18, 42]} />

      {/* Realistic Sri Lankan Morning Daylight Lighting */}
      <hemisphereLight args={['#CBE5F5', '#4D6347', 0.9]} />
      <directionalLight
        position={[12, 16, 10]}
        intensity={2.4}
        color="#FFF6E5"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-near={1}
        shadow-camera-far={42}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
      />
      <directionalLight position={[-8, 6, -6]} intensity={0.45} color="#DCEEF8" />

      {/* Subtle Realistic Park Environment Reflection */}
      <WebGLErrorBoundary fallback={null}>
        <Suspense fallback={null}>
          <Environment preset="park" environmentIntensity={0.55} />
        </Suspense>
      </WebGLErrorBoundary>

      {/* Model A: Chapter 1 - Realistic Solar Poultry Hub */}
      <group ref={hubGroupRef}>
        <SolarPoultryHubModel />
      </group>

      {/* Model B: Chapters 2 & 3 - Realistic 30-Egg Paper-Pulp Tray */}
      <group ref={trayGroupRef} visible={false} scale={0.001}>
        <GradedEggTrayModel
          zoomHighlight={activeChapter === 2}
          reducedMotion={reducedMotion}
        />
      </group>

      {/* Model C: Chapter 4 - Matte-Alabaster Architectural Relief & Dispatch Hub */}
      <group ref={dispatchGroupRef} visible={false} scale={0.001}>
        <DispatchHubModel reducedMotion={reducedMotion} />
      </group>

      <ContactShadows
        position={[0, -0.45, 0]}
        opacity={0.38}
        scale={18}
        blur={2.2}
        far={6}
        resolution={256}
        frames={1}
        color="#1D2E23"
      />

      <OrbitControls
        ref={controlsRef}
        enableZoom={false}
        enablePan={false}
        maxPolarAngle={Math.PI / 2.15}
        minPolarAngle={Math.PI / 4.2}
        rotateSpeed={0.65}
        onStart={() => {
          userDraggingRef.current = true;
        }}
        onEnd={() => {
          userDraggingRef.current = false;
        }}
      />
    </>
  );
}

function FarmHeroPhotoFallback({ label }) {
  return (
    <div className="relative w-full h-full bg-[#EEF5F7] dark:bg-[#0F1D24]">
      <img
        src="/farm-hero.jpeg"
        loading="lazy"
        decoding="async"
        alt="Wimalasooriya Farms modular commercial layer sheds and feed silos in Matale, Sri Lanka"
        className="w-full h-full object-cover object-center"
      />
      {label && (
        <div className="absolute top-4 left-4 rounded-full bg-white/92 backdrop-blur-md border border-[#DCE6E0] text-[#0D2117] dark:bg-[#111E17]/90 dark:border-[#1E3529] dark:text-white px-3 py-1 text-[11px] font-semibold shadow-sm">
          {label}
        </div>
      )}
    </div>
  );
}

export default function FarmStage3D({
  activeChapter = 0,
  scrollProgress = 0,
  reducedMotion = false,
  isDark = false,
  className = '',
}) {
  const containerRef = useRef(null);
  const controlsRef = useRef(null);
  const userDraggingRef = useRef(false);

  const [hasEntered, setHasEntered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [transitionTick, setTransitionTick] = useState(0);
  const [webglSupported] = useState(() => checkWebGLSupport());

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      setIsVisible(true);
      return undefined;
    }

    const mountObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasEntered(true);
        }
      },
      { rootMargin: '250px' }
    );

    const visObserver = new IntersectionObserver(
      (entries) => {
        setIsVisible(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.05 }
    );

    mountObserver.observe(el);
    visObserver.observe(el);

    return () => {
      mountObserver.disconnect();
      visObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    setTransitionTick((t) => t + 1);
  }, [activeChapter]);

  return (
    <div ref={containerRef} className={`relative w-full h-full ${className}`}>
      {!webglSupported ? (
        <FarmHeroPhotoFallback label="Real Farm View" />
      ) : (
        <WebGLErrorBoundary fallback={<FarmHeroPhotoFallback label="Real Farm View" />}>
          {hasEntered ? (
            <Canvas
              dpr={[1, 2]}
              shadows="soft"
              frameloop={isVisible ? (reducedMotion ? 'demand' : 'always') : 'never'}
              camera={{ position: [6.4, 4.1, 6.8], fov: 38, near: 0.1, far: 80 }}
              gl={{
                antialias: true,
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.05,
                powerPreference: 'high-performance',
              }}
              className="w-full h-full touch-pan-y"
            >
              <Suspense fallback={null}>
                <FarmSceneRig
                  activeChapter={activeChapter}
                  scrollProgress={scrollProgress}
                  reducedMotion={reducedMotion}
                  isDark={isDark}
                  controlsRef={controlsRef}
                  userDraggingRef={userDraggingRef}
                  transitionTick={transitionTick}
                />
              </Suspense>
            </Canvas>
          ) : (
            <FarmHeroPhotoFallback />
          )}
        </WebGLErrorBoundary>
      )}
    </div>
  );
}
