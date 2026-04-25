from abc import ABC, abstractmethod
import math
from aeon.constants import *

class CelestialBody(ABC):
    def __init__(self, mass, time=0):
        self.mass = mass
        self.time = time
        self.radius = 0
        self.temperature = 0
        self.entropy = 0
        self.is_active = True

class MolecularCloud(CelestialBody):
    def __init__(self, mass, temperature, density):
        super().__init__(mass)
        self.temperature = temperature
        self.density = density
        self.radius = (3 * mass / (4 * math.pi * density))**(1/3)

class Star(CelestialBody):
    def __init__(self, mass, initial_time=0):
        super().__init__(mass, initial_time)
        # Main Sequence Scaling
        m_ratio = mass / SOLAR_MASS
        self.luminosity = SOLAR_LUMINOSITY * (m_ratio**3.5)
        self.radius = SOLAR_RADIUS * (m_ratio**0.8)
        self.lifetime = 1e10 * (m_ratio**-2.5) * 3.154e7 # converted to seconds
        self.update_temperature()
        self.age = 0
        self.phase = "Main Sequence"

    def update_temperature(self):
        # T = (L / (4πR²σ))^(1/4)
        denom = 4 * math.pi * (self.radius**2) * SIGMA
        self.temperature = (self.luminosity / denom)**(0.25)

class BlackHole(CelestialBody):
    def __init__(self, mass, initial_time=0):
        super().__init__(mass, initial_time)
        self.update_properties()

    def update_properties(self):
        # Schwarzschild radius: r_s = 2GM / c²
        self.radius = (2 * G * self.mass) / (C**2)
        # Hawking Temperature: T_H = (ħ c³) / (8π G M k_B)
        self.temperature = (H_BAR * C**3) / (8 * math.pi * G * self.mass * K_B)
        # Entropy (Bekenstein-Hawking): S = (k_B * π * r_s²) / (L_P²)
        self.entropy = (K_B * math.pi * (self.radius**2)) / (L_P**2)
