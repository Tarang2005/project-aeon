// Physics Constants (SI Units)
export const G = 6.67430e-11;
export const C = 2.99792e8;
export const H_BAR = 1.05457e-34;
export const K_B = 1.38064e-23;
export const SIGMA = 5.67037e-8;
export const M_P = 1.67262e-27;
export const SOLAR_MASS = 1.98847e30;
export const MU = 0.6;
export const L_P = Math.sqrt((H_BAR * G) / (C ** 3));

export const SOLAR_LUMINOSITY = 3.828e26;
export const SOLAR_RADIUS = 6.957e8;

export interface SimulationState {
  mass: number;
  radius: number;
  temperature: number;
  entropy: number;
  time: number;
  phase: 'CLOUD' | 'STAR' | 'RED_GIANT' | 'BLACK_HOLE' | 'EVAPORATED';
  age: number;
  lifetime: number;
}

export class PhysicsEngine {
  dt_stellar = 1e12; // Adjusted for faster web sim
  dt_bh_min = 1e-6;
  k_bh = (5120 * Math.PI * G ** 2) / (H_BAR * C ** 4) / 100;

  getJeansMass(temp: number, density: number) {
    const term1 = (5 * K_B * temp) / (G * MU * M_P);
    const term2 = 3 / (4 * Math.PI * density);
    return Math.pow(term1, 1.5) * Math.pow(term2, 0.5);
  }

  step(state: SimulationState, dt: number): SimulationState {
    const next = { ...state };
    next.time += dt;

    if (next.phase === 'CLOUD') {
      // Jeans collapse trigger (simplified for real-time)
      const mj = this.getJeansMass(10, 1e-18);
      if (next.mass > mj || next.time > 1e12) {
        next.phase = 'STAR';
      }
    } else if (next.phase === 'STAR' || next.phase === 'RED_GIANT') {
      next.age += dt;
      if (next.age > next.lifetime) {
        if (next.phase === 'STAR') {
          next.phase = 'RED_GIANT';
        }
        const alpha = 1e-14;
        const timeOver = next.age - next.lifetime;
        next.radius = (SOLAR_RADIUS * Math.pow(next.mass / SOLAR_MASS, 0.8)) * (1 + alpha * timeOver);

        if (next.radius > (SOLAR_RADIUS * Math.pow(next.mass / SOLAR_MASS, 0.8)) * 50) {
          const mSolar = next.mass / SOLAR_MASS;
          if (mSolar >= 3.0) {
            next.phase = 'BLACK_HOLE';
          } else {
            next.phase = 'EVAPORATED'; // Simplified for other remnants
          }
        }
      }

      if (next.phase === 'STAR' || next.phase === 'RED_GIANT') {
        // Update temp: T = (L / (4πR²σ))^(1/4)
        const mRatio = next.mass / SOLAR_MASS;
        let luminosity = SOLAR_LUMINOSITY * Math.pow(mRatio, 3.5);
        
        if (next.phase === 'RED_GIANT') {
            // L can increase significantly while R expands even more
            const lFactor = Math.min(5000, 1 + (next.age - next.lifetime) * 1e-12);
            luminosity *= lFactor;
        }

        const denom = 4 * Math.PI * Math.pow(next.radius, 2) * SIGMA;
        next.temperature = Math.pow(luminosity / denom, 0.25);
      }
    } else if (next.phase === 'BLACK_HOLE') {
      // Speed up for visualization, but keep it stable
      const bh_dt = Math.max(this.dt_bh_min, this.k_bh * Math.pow(next.mass, 3)) * 8; 
      const dm_dt = -(H_BAR * Math.pow(C, 4)) / (15360 * Math.PI * Math.pow(G, 2) * Math.pow(next.mass, 2));

      next.mass += dm_dt * bh_dt;
      next.radius = (2 * G * next.mass) / (C ** 2);
      next.temperature = (H_BAR * Math.pow(C, 3)) / (8 * Math.PI * G * next.mass * K_B);
      next.entropy = (K_B * Math.PI * Math.pow(next.radius, 2)) / Math.pow(L_P, 2);

      if (next.radius <= L_P * 1e30) { 
        next.phase = 'EVAPORATED';
        next.mass = 0;
        next.temperature = 0;
        next.radius = 0;
      }
    }

    return next;
  }
}
