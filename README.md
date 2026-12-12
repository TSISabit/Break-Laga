# Break Laga! (ব্রেক লাগা!) 🚦

A fast-paced **3D Dhaka road-crossing browser arcade game** built with Three.js, React, Express, and MongoDB. Raise your hand to stop rickshaws, CNGs, and private cars — while dodging local buses, Legunas, wrong-way motorcycles, mud splashes, and open manholes that refuse to brake!

## Key Features

- **3D Dhaka Street World (Three.js / WebGL):** Features the MRT-6 Metro Rail viaduct with poster-covered pillars, grilled Dhaka apartment buildings, Bangla shop signboards, colorful 3D rickshaws, green CNGs, named local buses (Turag, Raida, Balaka, Victor Classic), Legunas, wrong-way bikes, red-cloth-marked open manholes, and mud puddles.
- **Hand-Raise Superpower (`Space` / `E`):** Triggers a 3D raised-hand animation that forces approaching rickshaws, CNGs, and private cars to hit their brakes (creating realistic traffic queues) for bonus points — while buses, Legunas, and wrong-way bikes honk and speed right through.
- **Dynamic Weather & Characters:** Switch live between **Day**, **Evening**, and **Rain** atmospheres and choose from 3 playable characters (**Student**, **Office Bhai**, and **Dhakaiya Mama**).
- **Interactive Arcade HUD:** Displays Bangla-numeral live scores, a circular traffic minimap radar, a power charge bar, and a Bangla TV-style scrolling breaking news ticker.
- **Procedural Web Audio Engine:** Generates hydraulic bus horns, rickshaw bells, footsteps, mud splashes, milestones, and crash SFX purely via Web Audio API with zero external MP3 assets.
- **Global & 64-District Live Leaderboard:** Tracks each player's highest score (deduplicated per player), ranks all 64 districts of Bangladesh, records deadliest vehicles, and enforces API rate limiting.
- **Satirical Newspaper Game Over & PNG Card:** Prints your run as breaking news on the front page of *Dainik Break Laga* with 1-click PNG card download and challenge sharing.

## How to Play

### 💻 PC Controls
- **Move Forward / Cross Lane:** `W` or `↑` (Up Arrow)
- **Move Backward:** `S` or `↓` (Down Arrow)
- **Move Left / Right:** `A` / `D` or `←` / `→` (Left / Right Arrow)
- **Raise Hand (Brake Power):** `Space` or `E`

### 📱 Mobile Controls
- **Step Forward:** Tap anywhere on the screen or **Swipe Up**.
- **Move Left / Right / Back:** **Swipe** in the desired direction.
- **On-Screen D-Pad:** Use the 4-way directional pad in the bottom-left corner as an alternative to swiping.
- **Raise Hand (Brake Power):** Tap the yellow **"হাত দেখাও!"** button in the bottom-right corner (requires at least 35% charge).

> **Pro Tip:** Raising your hand only stops rickshaws, CNGs, and private cars (+5 bonus). Always dodge local buses, Legunas, wrong-way bikes, and red-cloth-marked open manholes manually. Narrowly escaping a speeding vehicle awards a **+15 Near-Miss Bonus**!

## Tech Stack

- **Frontend:** React, Vite, Three.js (WebGL 3D), Tailwind CSS v4, Lucide React, HTML5 Canvas (Procedural 3D Textures & PNG Card Generator), Web Audio API
- **Backend:** Node.js, Express.js, MongoDB (Mongoose), CORS, dotenv