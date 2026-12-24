🎯 Why Snap Break Stands Out

Most browser arcade games rely on heavy game engines or external asset packs that slow down load times. Snap Break is engineered from scratch in pure vanilla JavaScript, HTML5 Canvas, and the Web Audio API—delivering instant 60 FPS arcade action, real-time synthesized sound effects, and persistent progression in three lightweight files.

⚡ Gameplay Loop & Mechanics

Show Code
Download diagram SVG

🕹️ Four Distinct Game Modes


Mode	Format	Challenge
Levels
	6-Stage Campaign	Progress from Level 1 · Cocoa Kitchen (75s) across 6 stages to earn up to 18 stars.
Blitz 90s
	90-Second Sprint	Maximize combos and Gold Fever uptime before the clock hits zero.
Endless
	Survival	Keep slicing waves of chocolate bars without dropping bars or hitting hazards.
Hardcore 60s
	High-Speed 60s	Fast projectiles and dense hazard waves built for high-skill runs.

🕹️ Four Distinct Game ModesExport to Sheets

🍫 Bar Types & Risk-Reward System

• Classic Chocolate Bars — Standard targets; slice multiple in a single swipe for Clean Sweep bonuses.
• Gold Bars — Supercharge your Fever meter to trigger Gold Fever for 2× points.
• Mint Bars — Temporarily freeze time so you can line up massive multi-bar chains.
• Burnt Tiles — High-risk hazards; slicing them shatters your multiplier and threatens your run.

🏆 Progression, Leaderboard & Soundboard

• Local Top-10 Leaderboard: Automatically tracks highest scores, max combos, and custom player names per mode—from Cocoa Starter (3,400) up to Master Chef (28,500).
• 8 Unlockable Milestones:
	• First Crunch — Snap your first bar
	• On a Roll — Reach a x5 combo
	• Clean Sweep — Slice 3+ bars in one swipe
	• Gold Rush — Trigger Gold Fever
	• High Roller — Score 6,000+ in a single run
	• Top of the Tray — Claim #1 on any mode
	• Kitchen Pass — Clear any campaign level
	• Master Chef — Beat Level 6
• Built-In Meme SFX Board: Trigger instant sound effects (BOOM, HORN, BONK, WAH) right from the arcade lobby or toggle live meme reactions mid-game.

⌨️ Controls


Input	Action
Mouse Drag / Touch Swipe / Tap
	Slice flying chocolate bars
Space / Enter
	Start game or quick replay
P / Esc
	Pause or resume run
R
	Instant restart
M
	Mute / unmute sound effects
X
	Toggle meme reactions

⌨️ ControlsExport to Sheets

🏗️ Technical Architecture

Show Code
Download diagram SVG
• Zero External Assets: Every sound effect is synthesized in real time via the Web Audio API, and every visual particle, trail, and chocolate bar is rendered procedurally on HTML5 Canvas.
• Full Client-Side Persistence: Uses LocalStorage to retain campaign stars, unlocked badges, custom player names, and per-mode leaderboards across sessions.

🚀 Run Locally

bash
git clone https://github.com/dibakar704/Stack_of_Doom.git
cd Stack_of_Doom
open index.html
Use code with caution.

Team Details

Team Name: Stack of Doom

Team Members:
1. Dibakar
2. Tanmay
3. Surya
4. Nit


	 
