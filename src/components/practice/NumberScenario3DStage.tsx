import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line, OrbitControls, Sparkles, Stars } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import {
  ArrowDown,
  ArrowRight,
  EyeOff,
  Move3D,
  Pause,
  Play,
  RotateCcw,
  WandSparkles,
} from 'lucide-react';

type Beat = { code: string; image: string };
type Props = {
  scenarioKey: string;
  title: string;
  chunks: Beat[];
  color: string;
  actions: string[];
  recallMode: boolean;
  onUseStoryboard: (draft: string) => void;
};

type StageNode = { x: number; y: number; z: number; scale: number };

const DEFAULT_ACTIONS = ['撞見', '追著', '撞進', '搶走', '吞下', '點燃'];

function makeNodePositions(count: number): StageNode[] {
  const spread = Math.min(9.2, Math.max(0, (count - 1) * 1.22));
  const scale = Math.max(0.5, 1 - Math.max(0, count - 4) * 0.09);
  return Array.from({ length: count }, (_, index) => {
    const t = count < 2 ? 0.5 : index / (count - 1);
    return {
      x: count < 2 ? 0 : -spread / 2 + t * spread,
      y: Math.sin(t * Math.PI) * 0.12,
      z: Math.sin(t * Math.PI * 2) * 0.22,
      scale,
    };
  });
}

function CharacterForm({ color, robot = false }: { color: string; robot?: boolean }) {
  return robot ? (
    <group>
      <mesh position={[0, 0.65, 0]}><boxGeometry args={[0.62, 0.58, 0.48]} /><meshStandardMaterial color={color} metalness={0.72} roughness={0.24} /></mesh>
      <mesh position={[0, -0.05, 0]}><boxGeometry args={[0.82, 0.76, 0.52]} /><meshStandardMaterial color={color} metalness={0.65} roughness={0.28} /></mesh>
      {[-0.48, 0.48].map((x) => <mesh key={x} position={[x, -0.08, 0]} rotation={[0, 0, x > 0 ? -0.14 : 0.14]}><capsuleGeometry args={[0.1, 0.56, 5, 10]} /><meshStandardMaterial color={color} metalness={0.65} roughness={0.3} /></mesh>)}
      {[-0.16, 0.16].map((x) => <mesh key={x} position={[x, 0.67, 0.25]}><sphereGeometry args={[0.055, 12, 10]} /><meshBasicMaterial color="#efffba" /></mesh>)}
    </group>
  ) : (
    <group>
      <mesh position={[0, 0.62, 0]}><sphereGeometry args={[0.34, 24, 20]} /><meshStandardMaterial color={color} roughness={0.42} /></mesh>
      <mesh position={[0, -0.02, 0]}><capsuleGeometry args={[0.29, 0.54, 6, 14]} /><meshStandardMaterial color={color} roughness={0.46} /></mesh>
      {[-0.38, 0.38].map((x) => <mesh key={x} position={[x, -0.04, 0]} rotation={[0, 0, x > 0 ? -0.35 : 0.35]}><capsuleGeometry args={[0.095, 0.45, 5, 10]} /><meshStandardMaterial color={color} roughness={0.52} /></mesh>)}
      {[-0.16, 0.16].map((x) => <mesh key={x} position={[x, -0.55, 0]}><capsuleGeometry args={[0.1, 0.35, 5, 10]} /><meshStandardMaterial color={color} roughness={0.55} /></mesh>)}
    </group>
  );
}

function JellyfishForm({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, 0.2, 0]} scale={[0.7, 0.52, 0.7]}><sphereGeometry args={[0.85, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.58]} /><meshPhysicalMaterial color={color} emissive={color} emissiveIntensity={0.34} roughness={0.16} metalness={0.08} transparent opacity={0.92} /></mesh>
      {[-0.36, -0.12, 0.12, 0.36].map((x, index) => <mesh key={x} position={[x, -0.42, 0]} rotation={[0, 0, (index - 1.5) * 0.07]}><capsuleGeometry args={[0.055, 0.62 + (index % 2) * 0.22, 5, 10]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} transparent opacity={0.82} /></mesh>)}
    </group>
  );
}

function MountainForm({ color }: { color: string }) {
  return <group position={[0, -0.3, 0]}>{[[-0.48, 0.62], [0, 1.05], [0.52, 0.72]].map(([x, h], index) => <mesh key={index} position={[x, h / 2, index === 1 ? -0.08 : 0.08]}><coneGeometry args={[h * 0.52, h, 5]} /><meshStandardMaterial color={color} roughness={0.72} flatShading /></mesh>)}</group>;
}

function AnimalForm({ color, fox = false }: { color: string; fox?: boolean }) {
  return (
    <group>
      <mesh position={[-0.02, 0, 0]} scale={[0.72, 0.43, 0.42]}><sphereGeometry args={[0.75, 24, 18]} /><meshStandardMaterial color={color} roughness={0.32} metalness={0.2} /></mesh>
      <mesh position={[0.52, 0.18, 0]} scale={fox ? [0.36, 0.32, 0.34] : [0.42, 0.3, 0.38]}><sphereGeometry args={[0.68, 22, 16]} /><meshStandardMaterial color={color} roughness={0.34} metalness={0.16} /></mesh>
      <mesh position={[0.85, 0.08, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.16, 0.42, 16]} /><meshStandardMaterial color="#f3d4b5" roughness={0.5} /></mesh>
      {fox ? [-0.2, 0.14].map((z) => <mesh key={z} position={[0.45, 0.62, z]} rotation={[0, 0, -0.14]}><coneGeometry args={[0.14, 0.38, 4]} /><meshStandardMaterial color={color} /></mesh>) : <mesh position={[-0.82, 0.48, 0]} rotation={[0, 0, 0.7]}><coneGeometry args={[0.22, 0.55, 3]} /><meshStandardMaterial color={color} /></mesh>}
      <mesh position={[-0.65, 0.22, 0]} rotation={[0, 0, -1.1]}><torusGeometry args={[0.38, 0.09, 10, 24, Math.PI * 1.2]} /><meshStandardMaterial color={color} /></mesh>
    </group>
  );
}

function OctopusForm({ color }: { color: string }) {
  return <group>
    <mesh position={[0, 0.28, 0]}><sphereGeometry args={[0.48, 24, 18]} /><meshStandardMaterial color={color} roughness={0.35} /></mesh>
    {[-0.52, -0.27, 0, 0.27, 0.52].map((x, index) => <mesh key={x} position={[x, -0.34, 0]} rotation={[0, 0, (index - 2) * 0.16]}><capsuleGeometry args={[0.075, 0.76, 5, 10]} /><meshStandardMaterial color={color} roughness={0.4} /></mesh>)}
    {[-0.16, 0.16].map((x) => <mesh key={x} position={[x, 0.34, 0.42]}><sphereGeometry args={[0.055, 12, 10]} /><meshBasicMaterial color="#fff6d8" /></mesh>)}
  </group>;
}

function BellForm({ color }: { color: string }) {
  return <group>
    <mesh position={[0, 0.05, 0]}><sphereGeometry args={[0.52, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.72]} /><meshStandardMaterial color={color} metalness={0.72} roughness={0.2} /></mesh>
    <mesh position={[0, -0.3, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.43, 0.07, 12, 28]} /><meshStandardMaterial color="#fff1b8" metalness={0.8} roughness={0.18} /></mesh>
    <mesh position={[0, -0.48, 0]}><sphereGeometry args={[0.1, 14, 12]} /><meshStandardMaterial color="#fff1b8" metalness={0.75} /></mesh>
    <mesh position={[0, 0.62, 0]}><torusGeometry args={[0.16, 0.055, 10, 20]} /><meshStandardMaterial color={color} metalness={0.78} /></mesh>
  </group>;
}

function TowerForm({ color }: { color: string }) {
  return <group position={[0, -0.2, 0]}>
    {[0.62, 0.43, 0.24].map((radius, index) => <mesh key={radius} position={[0, index * 0.46, 0]}><torusGeometry args={[radius, 0.045, 8, 28]} /><meshStandardMaterial color={color} metalness={0.72} roughness={0.25} /></mesh>)}
    {[-1, 1].map((side) => <mesh key={side} position={[side * 0.22, 0.48, 0]} rotation={[0, 0, side * -0.12]}><cylinderGeometry args={[0.035, 0.12, 1.65, 8]} /><meshStandardMaterial color={color} metalness={0.72} roughness={0.24} /></mesh>)}
    <mesh position={[0, 1.28, 0]}><coneGeometry args={[0.16, 0.5, 8]} /><meshStandardMaterial color={color} metalness={0.72} /></mesh>
  </group>;
}

function BoxForm({ color, fruit = false }: { color: string; fruit?: boolean }) {
  return fruit ? <group>
    <mesh scale={[0.72, 0.58, 0.58]}><sphereGeometry args={[0.7, 22, 18]} /><meshStandardMaterial color={color} roughness={0.3} /></mesh>
    {[-0.33, 0, 0.33].map((x) => <mesh key={x} position={[x, 0, 0.02]} rotation={[0, 0, x * 0.45]}><torusGeometry args={[0.47, 0.025, 6, 24, Math.PI]} /><meshStandardMaterial color="#173e31" roughness={0.55} /></mesh>)}
    <mesh position={[0.1, 0.55, 0]} rotation={[0, 0, -0.35]}><cylinderGeometry args={[0.025, 0.04, 0.28, 8]} /><meshStandardMaterial color="#315b38" /></mesh>
  </group> : <group>
    <mesh><boxGeometry args={[0.94, 0.75, 0.72]} /><meshStandardMaterial color={color} metalness={0.22} roughness={0.34} /></mesh>
    <mesh position={[0, 0.38, 0]}><boxGeometry args={[0.98, 0.1, 0.76]} /><meshStandardMaterial color="#efffba" metalness={0.15} roughness={0.36} /></mesh>
    <mesh position={[0, 0.44, 0.38]}><boxGeometry args={[0.12, 0.22, 0.035]} /><meshStandardMaterial color={color} metalness={0.35} /></mesh>
  </group>;
}

function SilhouetteForm({ variant }: { variant: number }) {
  const color = '#34413c';
  return variant % 3 === 0
    ? <mesh><icosahedronGeometry args={[0.62, 1]} /><meshStandardMaterial color={color} roughness={0.92} /></mesh>
    : variant % 3 === 1
      ? <mesh><capsuleGeometry args={[0.38, 0.58, 5, 10]} /><meshStandardMaterial color={color} roughness={0.92} /></mesh>
      : <mesh><coneGeometry args={[0.62, 1.1, 6]} /><meshStandardMaterial color={color} roughness={0.92} /></mesh>;
}

function ScenarioForm({ word, color }: { word: string; color: string }) {
  if (/水母|海/.test(word)) return <JellyfishForm color={color} />;
  if (/山|森林|古堡/.test(word)) return <MountainForm color={color} />;
  if (/八爪魚|章魚/.test(word)) return <OctopusForm color={color} />;
  if (/巴黎鐵塔/.test(word)) return <TowerForm color={color} />;
  if (/機器人|機械/.test(word)) return <CharacterForm color={color} robot />;
  if (/嬰兒|紳士|教師|司令|司儀|和尚|律師|師父|醫生|精靈|舅舅|武士|騎士/.test(word)) return <CharacterForm color={color} />;
  if (/鯊魚|狐狸|鱷魚|白虎|乳牛|蜥蜴|企鵝/.test(word)) return <AnimalForm color={color} fox={word.includes('狐狸')} />;
  if (/鈴鐺/.test(word)) return <BellForm color={color} />;
  if (/西瓜|蓮霧|菱角|柿兒|石榴|芭樂|氣球|五角星/.test(word)) return <BoxForm color={color} fruit />;
  return <BoxForm color={color} />;
}

function SceneNode({ beat, index, node, isActive, recallMode, color, onSelect }: {
  beat: Beat;
  index: number;
  node: StageNode;
  isActive: boolean;
  recallMode: boolean;
  color: string;
  onSelect: () => void;
}) {
  const group = useRef<THREE.Group>(null);
  const model = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (!group.current || !model.current) return;
    group.current.position.y = node.y - 0.12 + Math.sin(state.clock.elapsedTime * 1.25 + index * 0.8) * 0.045;
    model.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.55 + index) * 0.08;
    const target = node.scale * (isActive ? 1.12 : 0.9);
    const scale = THREE.MathUtils.damp(model.current.scale.x, target, 7, delta);
    model.current.scale.setScalar(scale);
  });
  return (
    <group ref={group} position={[node.x, node.y - 0.12, node.z]} onClick={(event) => { event.stopPropagation(); onSelect(); }} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
      <mesh position={[0, -0.94, 0]}><cylinderGeometry args={[0.58 * node.scale, 0.68 * node.scale, 0.16, 32]} /><meshStandardMaterial color={isActive ? color : '#26372f'} emissive={isActive ? color : '#16251e'} emissiveIntensity={isActive ? 0.26 : 0.05} metalness={0.62} roughness={0.34} /></mesh>
      <mesh position={[0, -0.84, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.54 * node.scale, 0.018, 8, 32]} /><meshBasicMaterial color={isActive ? color : '#40544a'} transparent opacity={isActive ? 0.9 : 0.42} /></mesh>
      <group ref={model} position={[0, 0.03, 0]}>
        {recallMode ? <SilhouetteForm variant={index} /> : <ScenarioForm word={beat.image} color={color} />}
      </group>
      {isActive && <Html position={[0, 1.35 * node.scale, 0]} center distanceFactor={10} style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap rounded-full border border-white/15 bg-[#14211d]/90 px-3 py-1.5 text-[11px] font-black text-white shadow-xl backdrop-blur">
          {recallMode ? '？' : <><span className="mr-2 font-mono text-[#d9ff73]">{beat.code}</span>{beat.image}</>}
        </div>
      </Html>}
      {isActive && <pointLight position={[0, 0.48, 0.3]} color={color} intensity={1.8} distance={2.4} />}
    </group>
  );
}

function SceneConnector({ from, to, color, active }: { from: StageNode; to: StageNode; color: string; active: boolean }) {
  const points = useMemo(() => {
    const start = new THREE.Vector3(from.x, -0.94, from.z);
    const control = new THREE.Vector3((from.x + to.x) / 2, -0.52, (from.z + to.z) / 2 + 0.08);
    const end = new THREE.Vector3(to.x, -0.94, to.z);
    return new THREE.QuadraticBezierCurve3(start, control, end).getPoints(18);
  }, [from.x, from.z, to.x, to.z]);
  return <Line points={points} color={active ? color : '#41534a'} lineWidth={active ? 2 : 1} transparent opacity={active ? 0.9 : 0.42} />;
}

function StageScene({ chunks, color, activeBeat, recallMode, onSelect, controlsRef }: {
  chunks: Beat[];
  color: string;
  activeBeat: number;
  recallMode: boolean;
  onSelect: (index: number) => void;
  controlsRef: React.RefObject<{ reset: () => void }>;
}) {
  const nodes = useMemo(() => makeNodePositions(chunks.length), [chunks.length]);
  const lightColor = useMemo(() => new THREE.Color(color), [color]);
  return (
    <>
      <color attach="background" args={['#101a17']} />
      <fog attach="fog" args={['#101a17', 9, 19]} />
      <ambientLight intensity={0.56} />
      <hemisphereLight args={['#d4f3e1', '#101815', 1.1]} />
      <spotLight position={[0, 7, 6]} color={lightColor} intensity={38} angle={0.64} penumbra={0.9} />
      <pointLight position={[-5, 2, -3]} color="#83e5bc" intensity={8} distance={16} />
      <Stars radius={32} depth={16} count={520} factor={1.8} saturation={0.18} fade speed={0.18} />
      <Sparkles count={52} scale={[11, 4.5, 5]} size={2} speed={0.22} color={color} opacity={0.32} />
      <mesh position={[0, -1.12, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[24, 12]} /><meshStandardMaterial color="#14211d" metalness={0.3} roughness={0.68} /></mesh>
      <gridHelper args={[20, 30, '#3b5146', '#21332a']} position={[0, -1.1, 0]} />
      {nodes.slice(0, -1).map((node, index) => <SceneConnector key={`link-${index}`} from={node} to={nodes[index + 1]} color={color} active={index === activeBeat || index + 1 === activeBeat} />)}
      {chunks.map((beat, index) => <SceneNode key={`${beat.code}-${index}`} beat={beat} index={index} node={nodes[index]} isActive={index === activeBeat} recallMode={recallMode} color={color} onSelect={() => onSelect(index)} />)}
      <OrbitControls ref={controlsRef} target={[0, -0.12, 0]} enablePan={false} enableZoom minDistance={7.4} maxDistance={14} minPolarAngle={0.72} maxPolarAngle={1.55} rotateSpeed={0.62} zoomSpeed={0.75} enableDamping dampingFactor={0.08} />
    </>
  );
}

export default function NumberScenario3DStage({ scenarioKey, title, chunks, color, actions, recallMode, onUseStoryboard }: Props) {
  const [activeBeat, setActiveBeat] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [actionOverrides, setActionOverrides] = useState<Record<number, string>>({});
  const controlsRef = useRef<{ reset: () => void }>(null);
  const actionOptions = actions.length ? actions : DEFAULT_ACTIONS;
  const nodes = useMemo(() => makeNodePositions(chunks.length), [chunks.length]);
  const supportsWebGL = typeof window !== 'undefined' && 'WebGLRenderingContext' in window;

  useEffect(() => {
    setActiveBeat(0);
    setPlaying(false);
    setActionOverrides({});
  }, [scenarioKey]);

  useEffect(() => {
    if (!playing || chunks.length < 2) return undefined;
    const timer = window.setInterval(() => setActiveBeat((current) => (current + 1) % chunks.length), 1500);
    return () => window.clearInterval(timer);
  }, [playing, chunks.length]);

  const actionAt = (index: number) => actionOverrides[index] ?? actionOptions[index % actionOptions.length];
  const step = (direction: number) => setActiveBeat((current) => (current + direction + chunks.length) % chunks.length);
  const cycleAction = (index: number) => {
    const currentIndex = actionOptions.indexOf(actionAt(index));
    setActionOverrides((current) => ({ ...current, [index]: actionOptions[(currentIndex + 1) % actionOptions.length] }));
  };
  const applyStoryboard = () => {
    const chain = chunks.slice(0, -1).map((beat, index) => `${beat.image}${actionAt(index)}${chunks[index + 1].image}`);
    const finalBeat = chunks[chunks.length - 1]?.image ?? '';
    const story = chain.length ? `在「${title}」的情境裡，${chain.join('，')}，最後${finalBeat}回到畫面中央，所有角色排成原本的數字順序。` : `在「${title}」的情境裡，${finalBeat}成為故事主角。`;
    onUseStoryboard(story);
  };

  return (
    <section data-testid="number-scenario-3d-stage" className="mt-8 overflow-hidden rounded-[30px] border border-[#26352e] bg-[#111b18] text-white shadow-[0_24px_70px_-42px_rgba(15,23,42,.72)]">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-5 md:px-7">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-black tracking-[.22em] text-[#d9ff73]"><span className="h-1.5 w-1.5 rounded-full bg-[#d9ff73] shadow-[0_0_12px_#d9ff73]" /> 3D SCENE BUILDER</div>
          <h2 className="mt-2 text-xl font-black md:text-2xl">讓分鏡在空間裡活起來</h2>
          <p className="mt-1 text-xs leading-5 text-white/55">拖曳旋轉視角・點選物件切換幕次・調整物件間的動作</p>
        </div>
        {!recallMode && <div className="flex items-center gap-2">
          <button type="button" aria-label={playing ? '暫停分鏡' : '播放分鏡'} onClick={() => setPlaying((value) => !value)} className="inline-flex h-10 items-center gap-2 rounded-full bg-[#d9ff73] px-4 text-xs font-black text-[#17211f] transition hover:bg-white">
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}{playing ? '暫停' : '播放分鏡'}
          </button>
          <button type="button" aria-label="重設舞台視角" onClick={() => { setActiveBeat(0); controlsRef.current?.reset(); }} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/70 transition hover:border-white/35 hover:text-white"><RotateCcw className="h-4 w-4" /></button>
        </div>}
      </header>

      <div className="grid lg:grid-cols-[minmax(0,1.5fr)_minmax(270px,.8fr)]">
        <div className="relative min-h-[300px] overflow-hidden border-b border-white/10 sm:min-h-[340px] lg:border-b-0 lg:border-r">
          {supportsWebGL ? <Canvas dpr={[1, 1.5]} camera={{ position: [0, 3.55, 11.7], fov: 39 }} gl={{ antialias: true, alpha: false, powerPreference: 'low-power' }}>
            <StageScene chunks={chunks} color={color} activeBeat={activeBeat} recallMode={recallMode} onSelect={setActiveBeat} controlsRef={controlsRef} />
          </Canvas> : <div className="grid min-h-[300px] place-items-center bg-[radial-gradient(ellipse_at_50%_30%,#28443a_0%,#101a17_65%)] p-8 text-center sm:min-h-[340px]">
            <div><Move3D className="mx-auto h-8 w-8 text-[#d9ff73]" /><p className="mt-3 text-sm font-black">3D 舞台預覽</p><p className="mt-1 text-xs text-white/55">目前裝置未提供 WebGL；仍可使用右側分鏡控制。</p></div>
          </div>}
          <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/10 bg-[#101a17]/70 px-3 py-1.5 text-[10px] font-black tracking-wider text-white/75 backdrop-blur">
            <Move3D className="h-3.5 w-3.5 text-[#d9ff73]" />{recallMode ? 'RECALL SILHOUETTES' : `SCENE ${String(activeBeat + 1).padStart(2, '0')} / ${String(chunks.length).padStart(2, '0')}`}
          </div>
          <div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-black/35 px-3 py-1.5 text-[10px] font-semibold text-white/55 backdrop-blur"><span className="h-1.5 w-1.5 rounded-full bg-[#d9ff73]" />{recallMode ? '提示已遮蔽，只保留場景輪廓' : '用滑鼠或手指拖曳，探索場景角度'}</div>
          {!recallMode && <div className="pointer-events-none absolute right-4 top-4 rounded-xl border border-white/10 bg-[#101a17]/65 px-3 py-2 text-right backdrop-blur"><div className="font-mono text-[9px] tracking-[.18em] text-white/40">FOCUS</div><div data-testid="active-scene-beat" className="mt-0.5 text-xs font-black text-[#d9ff73]">第 {activeBeat + 1} 幕・{chunks[activeBeat]?.image}</div></div>}
        </div>

        <aside className="flex min-h-[340px] flex-col bg-[#17231f] p-4 md:p-5">
          <div className="flex items-center justify-between">
            <div><div className="text-[10px] font-black tracking-[.2em] text-white/40">SEQUENCE TRACK</div><h3 className="mt-1 text-sm font-black">{recallMode ? '回想輪廓' : '情境分鏡'}</h3></div>
            {!recallMode && <div className="flex items-center gap-1"><button type="button" aria-label="上一幕" onClick={() => step(-1)} className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-white/65 hover:bg-white/10"><ArrowRight className="h-4 w-4 rotate-180" /></button><button type="button" aria-label="下一幕" onClick={() => step(1)} className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-white/65 hover:bg-white/10"><ArrowRight className="h-4 w-4" /></button></div>}
          </div>

          {recallMode ? <div className="mt-4 flex flex-1 flex-col justify-center rounded-2xl border border-white/10 bg-black/10 p-5 text-center">
            <EyeOff className="mx-auto h-6 w-6 text-[#d9ff73]" /><p className="mt-3 text-sm font-black">數字與角色名稱已收起</p><p className="mt-2 text-xs leading-5 text-white/55">只看自己的故事，試著重建原本的兩碼分鏡順序。</p>
          </div> : <div className="mt-4 flex-1 space-y-1 overflow-y-auto pr-1" style={{ maxHeight: 272 }}>
            {chunks.map((beat, index) => <div key={`${beat.code}-${index}`}>
              <button type="button" aria-label={`選取分鏡 ${String(index + 1).padStart(2, '0')} ${beat.image}`} aria-current={activeBeat === index ? 'step' : undefined} onClick={() => setActiveBeat(index)} className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition ${activeBeat === index ? 'border-[#d9ff73]/35 bg-[#d9ff73]/10' : 'border-transparent hover:bg-white/5'}`}>
                <span className={`grid h-8 w-9 shrink-0 place-items-center rounded-lg font-mono text-xs font-black ${activeBeat === index ? 'bg-[#d9ff73] text-[#17211f]' : 'bg-white/10 text-white/55'}`}>{beat.code}</span>
                <span className="min-w-0 flex-1 truncate text-sm font-bold">{beat.image}</span>
                <span className="text-[9px] font-black tracking-wider text-white/35">{String(index + 1).padStart(2, '0')}</span>
              </button>
              {index < chunks.length - 1 && <div className="ml-[17px] flex min-h-8 items-center gap-2 border-l border-white/10 pl-4">
                <ArrowDown className="h-3 w-3 shrink-0 text-white/25" />
                <button type="button" aria-label={`切換 ${beat.image} 到 ${chunks[index + 1].image} 的動作，目前是${actionAt(index)}`} onClick={() => cycleAction(index)} className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-black text-[#d9ff73] transition hover:border-[#d9ff73]/40 hover:bg-[#d9ff73]/10">{actionAt(index)} ↻</button>
                <span className="truncate text-[10px] font-semibold text-white/35">{chunks[index + 1].image}</span>
              </div>}
            </div>)}
          </div>}

          {!recallMode && <button type="button" onClick={applyStoryboard} className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 text-xs font-black text-[#17211f] transition hover:bg-[#d9ff73]"><WandSparkles className="h-4 w-4" />帶入故事編輯器</button>}
          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-[10px] font-semibold text-white/35"><span>{recallMode ? '提示已關閉' : `已建立 ${chunks.length} 個 3D 節點`}</span><span className="flex items-center gap-1"><Move3D className="h-3 w-3" />DRAG TO ORBIT</span></div>
        </aside>
      </div>
    </section>
  );
}
