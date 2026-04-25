# Project Aeon: Stellar Evolution Engine

![Simulation Screenshot](assets/screenshot.png)

**Project Aeon** is a high-fidelity, dual-engine stellar lifecycle simulation. It combines a rigorous Python-based numerical physics engine with a real-time 3D interactive visualizer built in React and Three.js.

Witness the birth of stars from molecular clouds, their evolution into massive giants, and their ultimate fate as evaporating black holes governed by Hawking radiation.

![Mass Evolution](assets/mass_vs_time.png)

## Features

- **Dual-Engine Architecture**:
  - **Numerical Physics (Python)**: Uses Euler methods to solve stellar evolution equations, tracking Mass, Radius, Temperature, and Entropy over billions of years.
  - **3D Visualizer (React/Three.js)**: A premium interactive dashboard with real-time physics porting and GLSL-accelerated visuals.
- **Scientific High-Fidelity**:
  - **Mitchell Charity Blackbody Mapping**: Accurate star color calculation based on temperature Kelvin values.
  - **Relativistic Effects**: Einstein Rings (gravitational lensing), Accretion Disks with Doppler Beaming, and Polar Gamma Ray Jets.
  - **Hawking Evaporation**: Realistic black hole mass-loss modeling ($dM/dt \propto 1/M^2$) and temperature spikes ($T \propto 1/M$).
- **Interactive Controls**:
  - **Temporal Warp**: Adjust simulation speed from x1 to x100.
  - **Fast Forward**: Skip through millions of years of Main Sequence life to reach the "violent" end-stages.
  - **Telemetry HUD**: Real-time stats for Mass ($M_\odot$), Temperature (K), and entropy.

## Tech Stack

- **Physics Core**: Python 3.10+, NumPy, Matplotlib (for static verification).
- **Visualization**: React 18, Three.js, React-Three-Fiber, Vite.
- **Styling**: Vanilla CSS with Glassmorphism aesthetics.

## Project Structure

```text
├── aeon/               # Python Physics Engine (Modular)
├── visualizer/         # React + Three.js Frontend
│   ├── src/engine/     # Physics logic ported to TypeScript
│   └── src/components/ # 3D Shaders and UI components
├── plots/              # Static verification output
└── main.py             # Python CLI entry point
```

## Getting Started

### 1. Run the Physics Engine (Static Plots)
```bash
pip install -r requirements.txt
python main.py
```

### 2. Run the 3D Visualizer (Interactive)
```bash
cd visualizer
npm install
npm run dev
```

## Scientific Basis
The simulation is grounded in:
- **Jeans Instability**: For molecular cloud collapse.
- **Stellar Nucleosynthesis**: Mass-Luminosity relations for aging stars.
- **Bekenstein-Hawking Entropy**: For black hole information modeling.
- **Hawking Radiation**: The $T_H$ and mass-loss equations for evaporating singularities.

---
*Created by Antigravity AI for Project Aeon.*
