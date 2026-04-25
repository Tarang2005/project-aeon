import math
from aeon.constants import *
from aeon.entities import MolecularCloud, Star, BlackHole

class PhysicsEngine:
    def __init__(self, dt_stellar=1e13, dt_bh_min=1e-6, k_bh=1e-90):
        self.dt_stellar = dt_stellar
        self.dt_bh_min = dt_bh_min
        self.k_bh = k_bh # Tuning constant for BH timestep

    def get_jeans_mass(self, cloud: MolecularCloud):
        # M_J = ((5 * K_B * T) / (G * MU * M_P))^(3/2) * (3 / (4πρ))^(1/2)
        term1 = (5 * K_B * cloud.temperature) / (G * MU * M_P)
        term2 = 3 / (4 * math.pi * cloud.density)
        return (term1**1.5) * (term2**0.5)

    def step_star(self, star: Star, dt):
        star.time += dt
        star.age += dt
        
        # Red Giant Transition (GRADUAL)
        # If t > τ: R(t) = R_0 * (1 + α(t - τ))
        if star.age > star.lifetime:
            if star.phase == "Main Sequence":
                star.phase = "Red Giant"
                star.r0 = star.radius
            
            alpha = 1e-15 # Slow expansion rate
            time_over = star.age - star.lifetime
            star.radius = star.r0 * (1 + alpha * time_over)
            star.update_temperature()
            
            # Transition limit: define a point where it collapses
            # Let's say when radius is 100x initial or after some time
            if star.radius > star.r0 * 100:
                return "COLLAPSE"
        
        return "STABLE"

    def step_black_hole(self, bh: BlackHole):
        # Adaptive timestep for BH: dt = max(dt_min, k * M^3)
        # Using M^3 because dM/dt ∝ 1/M^2, so time to evaporate ∝ M^3
        dt = max(self.dt_bh_min, self.k_bh * (bh.mass**3))
        
        # Mass Loss Rate (Evaporation): dM/dt = -(ħ c⁴) / (15360 π G² M²)
        dm_dt = -(H_BAR * C**4) / (15360 * math.pi * (G**2) * (bh.mass**2))
        
        # Euler Method: M_new = M_old + (dM/dt * dt)
        bh.mass += dm_dt * dt
        bh.time += dt
        
        bh.update_properties()
        
        return dt

    def classify_remnant(self, mass):
        m_solar = mass / SOLAR_MASS
        if m_solar < 1.4:
            return "White Dwarf"
        elif 1.4 <= m_solar < 3.0:
            return "Neutron Star"
        else:
            return "Black Hole"
