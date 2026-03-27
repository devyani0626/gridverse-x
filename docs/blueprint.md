# **App Name**: GridVerse X

## Core Features:

- Immersive 3D Smart City Grid: Visualize an interactive 3D model of a smart city with detailed houses (nodes) and intuitive navigation controls, leveraging Three.js for rendering.
- Real-time Energy Simulation: Simulate dynamic solar production, energy consumption, and battery storage across the city, with continuous data updates and persistence via Firestore for a real-time view.
- AI Energy Forecasting Tool: Utilize an AI tool (e.g., LSTM or Linear Regression model via a Python FastAPI backend) to predict future energy demand and supply based on historical data.
- AI-Driven Dynamic Energy Trading: Automate the matching of energy buyers and sellers using dynamic pricing logic and an AI tool, including visual feedback of transfers and trade-triggered events within the 3D grid.
- Secure Firebase Authentication: Implement a robust user authentication system with Firebase Auth, providing login/signup, Google Sign-In, Guest Mode, and role-based access control.
- Interactive 3D Event Visualization: Enable dynamic, interactive effects within the 3D city, such as 'explosion' animations and neon particle flows between houses, triggered by user clicks or significant energy transfer events.
- Firestore-Backed Transaction Ledger: Maintain a simplified, Firestore-backed transaction ledger to store and display details of all energy trades (seller, buyer, energy, price, timestamp), simulating blockchain functionality.

## Style Guidelines:

- The overall theme is a dark, high-tech aesthetic for a smart city control panel, balancing deep dark backgrounds with vibrant glowing elements.
- Background color: Deep Space Black (#0B0F1A). Provides a stark, futuristic backdrop for interactive elements and 3D visualizations.
- Primary color: Electric Blue (#3B82F6). A vibrant, high-saturation blue used for key interactive elements, emphasizing a futuristic and energetic feel.
- Secondary color: Neon Green (#22C55E). Used to denote energy flows, active states, and glowing UI elements, enhancing the high-tech visual feedback and vibrancy.
- Accent color: Cyber Cyan (#22D3EE). Used for subtle highlights, interactive prompts, and to add a layer of futuristic depth.
- Alert color: Critical Red (#EF4444). A distinct red to highlight critical information, errors, or urgent alerts, maintaining a professional yet urgent tone.
- Highlight color: Radiant Purple (#8B5CF6). Used for interactive states, focused elements, and to provide additional visual emphasis.
- Headline font: 'Poppins' (geometric sans-serif), chosen for its precise, contemporary, and avant-garde aesthetic, perfectly suited for a high-tech dashboard interface.
- Body font: 'Inter' (grotesque-style sans-serif), selected for its modern, objective, and neutral readability, ideal for displaying data, analytics, and operational details effectively.
- Icons: Designed with a clean, minimalist, and line-based style, reminiscent of Iron Man's HUD, to convey functionality within a high-tech control center environment.
- Features Glassmorphism with blurred cards, rounded UI elements, subtle soft shadows, and elegant glowing borders, contributing to a futuristic smart city control panel experience. A prominent top futuristic navigation bar ensures dynamic module loading.
- Characterized by smooth transitions, subtle hover glow effects, and extensive micro-interactions across all UI components. Crucially, the 3D scene evolves with user scroll, while major events like energy trades trigger dynamic visuals including 'explosion' bursts, shockwave rings, and neon particle trails.