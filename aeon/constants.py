import math

# Physics Constants (SI Units)
G = 6.67430e-11
C = 2.99792e8
H_BAR = 1.05457e-34
K_B = 1.38064e-23
SIGMA = 5.67037e-8
M_P = 1.67262e-27
SOLAR_MASS = 1.98847e30

# Mean molecular weight (ionized gas)
MU = 0.6

# Planck length (for entropy + cutoff)
L_P = math.sqrt((H_BAR * G) / (C**3))

# Solar references for scaling
SOLAR_LUMINOSITY = 3.828e26
SOLAR_RADIUS = 6.957e8
