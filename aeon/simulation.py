from aeon.physics import PhysicsEngine
from aeon.entities import MolecularCloud, Star, BlackHole
from aeon.constants import L_P, SOLAR_MASS

class CelestialSimulation:
    def __init__(self, initial_mass, cloud_temp=10, cloud_density=1e-19):
        self.engine = PhysicsEngine()
        self.current_body = MolecularCloud(initial_mass, cloud_temp, cloud_density)
        self.history = {
            "time": [],
            "mass": [],
            "radius": [],
            "temperature": [],
            "entropy": []
        }
        self.state = "CLOUD"

    def update_history(self):
        self.history["time"].append(self.current_body.time)
        self.history["mass"].append(self.current_body.mass)
        self.history["radius"].append(self.current_body.radius)
        self.history["temperature"].append(self.current_body.temperature)
        self.history["entropy"].append(self.current_body.entropy)

    def run(self, max_steps=15000):
        print(f"Starting simulation for mass: {self.current_body.mass/SOLAR_MASS:.2f} M_sun")
        
        step = 0
        while self.current_body.is_active and step < max_steps:
            self.update_history()
            
            if self.state == "CLOUD":
                mj = self.engine.get_jeans_mass(self.current_body)
                if self.current_body.mass > mj:
                    print(f"Step {step}: Jeans instability reached. Forming star.")
                    self.current_body = Star(self.current_body.mass, self.current_body.time)
                    self.state = "STAR"
                else:
                    print("Cloud is stable. No star formed.")
                    self.current_body.is_active = False
            
            elif self.state == "STAR":
                status = self.engine.step_star(self.current_body, self.engine.dt_stellar)
                if status == "COLLAPSE":
                    remnant_type = self.engine.classify_remnant(self.current_body.mass)
                    print(f"Step {step}: Star collapsed into a {remnant_type}.")
                    if remnant_type == "Black Hole":
                        self.current_body = BlackHole(self.current_body.mass, self.current_body.time)
                        self.state = "BLACK_HOLE"
                        # Calibrate k for BH timestep
                        from aeon.constants import G, H_BAR, C, math
                        k_ideal = (5120 * math.pi * G**2) / (H_BAR * C**4)
                        self.engine.k_bh = k_ideal / 500 # More steps for detail
                    else:
                        print(f"Ending simulation at {remnant_type} stage.")
                        self.current_body.is_active = False
            
            elif self.state == "BLACK_HOLE":
                dt = self.engine.step_black_hole(self.current_body)
                if self.current_body.radius <= L_P:
                    print(f"Step {step}: Black Hole reached Planck scale. Evaporated.")
                    self.current_body.is_active = False
                    
            step += 1
            if step % 1000 == 0:
                print(f"Step {step}...")

        print("Simulation complete.")
        return self.history
