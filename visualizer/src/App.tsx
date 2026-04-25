import { useState, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { PhysicsEngine, SOLAR_MASS, SOLAR_RADIUS } from './engine/physics';
import type { SimulationState } from './engine/physics';
import { CelestialBody } from './components/CelestialBody';
import { Activity, Thermometer, Zap, Database, Play, Pause, RotateCcw } from 'lucide-react';
import './App.css';

const INITIAL_STATE: SimulationState = {
  mass: 50 * SOLAR_MASS,
  radius: SOLAR_RADIUS * Math.pow(50, 0.8),
  temperature: 10,
  entropy: 0,
  time: 0,
  phase: 'CLOUD',
  age: 0,
  lifetime: 1e10 * Math.pow(50, -2.5) * 3.154e7,
};

function App() {
  const [state, setState] = useState<SimulationState>(INITIAL_STATE);
  const [isPaused, setIsPaused] = useState(true);
  const [isFastForward, setIsFastForward] = useState(false);
  const [timeScale, setTimeScale] = useState(1);
  const engine = useRef(new PhysicsEngine());
  
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setState(prev => {
        let next = prev;
        // Fast forward by running the engine multiple times per frame
        // This preserves the "maths" of each individual step
        const iterations = isFastForward ? 50 : 1;
        for (let i = 0; i < iterations; i++) {
          next = engine.current.step(next, 1e11 * timeScale);
          if (next.phase === 'EVAPORATED') break;
        }
        return next;
      }); 
    }, 50);

    return () => clearInterval(interval);
  }, [isPaused, timeScale, isFastForward]);

  const reset = () => {
    setState(INITIAL_STATE);
    setIsPaused(true);
    setIsFastForward(false);
    setTimeScale(1);
  };

  return (
    <div className="container">
      <header className="header">
        <div className="logo">
          <Zap size={24} color="#00d4ff" />
          <h1>Project AEON <span>v1.0</span></h1>
        </div>
        <div className="controls">
          <div className="time-control">
            <span className="control-label">Temporal Warp: x{timeScale}</span>
            <input 
              type="range" 
              min="1" 
              max="100" 
              value={timeScale} 
              onChange={(e) => setTimeScale(Number(e.target.value))}
              className="slider"
            />
          </div>
          <button 
            onClick={() => setIsFastForward(!isFastForward)} 
            className={`ff ${isFastForward ? 'active' : ''}`}
          >
            <Activity size={20} className={isFastForward ? 'spinning' : ''} />
            Fast Forward
          </button>
          <button onClick={() => setIsPaused(!isPaused)} className={isPaused ? 'play' : 'pause'}>
            {isPaused ? <Play size={20} /> : <Pause size={20} />}
            {isPaused ? 'Engage' : 'Stabilize'}
          </button>
          <button onClick={reset} className="reset">
            <RotateCcw size={20} />
          </button>
        </div>
      </header>

      <main className="viewport">
        <Canvas shadows>
          <PerspectiveCamera makeDefault position={[0, 0, 10]} />
          <CelestialBody state={state} />
          <OrbitControls enablePan={false} minDistance={3} maxDistance={20} />
        </Canvas>

        <div className="overlay-left">
          <StatCard 
            icon={<Database color="#00d4ff" />} 
            label="Mass" 
            value={`${(state.mass / SOLAR_MASS).toFixed(2)} M☉`} 
            subValue={`${state.mass.toExponential(2)} kg`}
          />
          <StatCard 
            icon={<Thermometer color="#ff4b2b" />} 
            label="Temperature" 
            value={`${state.temperature.toLocaleString(undefined, { maximumFractionDigits: 0 })} K`} 
          />
          <StatCard 
            icon={<Activity color="#00ff87" />} 
            label="Phase" 
            value={state.phase.replace('_', ' ')} 
          />
        </div>

        <div className="overlay-bottom">
          <div className="timeline">
            <div className="time-label">Cosmic Time</div>
            <div className="time-value">{(state.time / (3.154e7 * 1e9)).toFixed(2)} Gya</div>
          </div>
        </div>
      </main>

      <footer className="footer">
        <p>Modular Physics Simulation Engine • Phase 2 Visualization</p>
      </footer>
    </div>
  );
}

const StatCard = ({ icon, label, value, subValue }: any) => (
  <div className="stat-card">
    <div className="stat-icon">{icon}</div>
    <div className="stat-content">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {subValue && <span className="stat-sub">{subValue}</span>}
    </div>
  </div>
);

export default App;
