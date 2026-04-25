import matplotlib.pyplot as plt
from aeon.simulation import CelestialSimulation
from aeon.constants import SOLAR_MASS
import os

def plot_results(history):
    if not os.path.exists("plots"):
        os.makedirs("plots")

    plt.style.use('dark_background')
    time = history["time"]
    
    # 1. Mass Evolution
    fig, ax = plt.subplots(figsize=(12, 7))
    ax.plot(time, [m / SOLAR_MASS for m in history["mass"]], color='#00d4ff', linewidth=2)
    ax.set_title("Project Aeon: Mass Evolution", fontsize=16, fontweight='bold', color='#00d4ff')
    ax.set_xlabel("Time (seconds)", fontsize=12)
    ax.set_ylabel("Mass (Solar Masses)", fontsize=12)
    ax.grid(True, linestyle='--', alpha=0.5)
    ax.fill_between(time, [m / SOLAR_MASS for m in history["mass"]], color='#00d4ff', alpha=0.1)
    plt.savefig("plots/mass_vs_time.png", dpi=300)
    
    # 2. Temperature Evolution
    fig, ax = plt.subplots(figsize=(12, 7))
    ax.semilogy(time, history["temperature"], color='#ff4b2b', linewidth=2)
    ax.set_title("Project Aeon: Temperature Profile", fontsize=16, fontweight='bold', color='#ff4b2b')
    ax.set_xlabel("Time (seconds)", fontsize=12)
    ax.set_ylabel("Temperature (Kelvin)", fontsize=12)
    ax.grid(True, which="both", linestyle='--', alpha=0.5)
    plt.savefig("plots/temp_vs_time.png", dpi=300)
    
    # 3. Entropy Evolution
    entropy_data = [(t, s) for t, s in zip(time, history["entropy"]) if s > 0]
    if entropy_data:
        t_e, s_e = zip(*entropy_data)
        fig, ax = plt.subplots(figsize=(12, 7))
        ax.semilogy(t_e, s_e, color='#00ff87', linewidth=2)
        ax.set_title("Project Aeon: Black Hole Entropy (Bekenstein-Hawking)", fontsize=16, fontweight='bold', color='#00ff87')
        ax.set_xlabel("Time (seconds)", fontsize=12)
        ax.set_ylabel("Entropy (k_B)", fontsize=12)
        ax.grid(True, which="both", linestyle='--', alpha=0.5)
        plt.savefig("plots/entropy_vs_time.png", dpi=300)
    
    print("\n[SUCCESS] Phase 1 complete. Physically meaningful outputs generated.")
    print("Static plots are available in the 'plots/' directory.")

if __name__ == "__main__":
    # Start with a massive cloud and higher density to ensure star formation
    # M = 500 Solar Masses for a clear Black Hole path
    sim = CelestialSimulation(initial_mass=500 * SOLAR_MASS, cloud_density=1e-17)
    
    # Run with enough steps to see significant evolution
    history = sim.run(max_steps=25000)
    
    plot_results(history)
