# CLAUDE.md - Snake Game Codebase Documentation

**Last Updated:** 2025-11-18
**Repository:** Snake-Game
**Language:** JavaScript (ES6+), HTML5, CSS3

---

## 📋 Project Overview

This is a **multiplayer Snake game** featuring one human player competing against 3 AI opponents. The game is built with vanilla web technologies—no frameworks, build tools, or external dependencies.

**Key Features:**
- Single-player vs 3 AI snakes
- Configurable grid size (20x20 to 36x36)
- Adjustable game speed (50-1000ms per tick)
- Two wall collision modes (solid death vs wrap-around teleport)
- Touch controls for mobile devices
- Keyboard controls (Arrow keys + WASD)
- Bilingual interface (Chinese/English)
- Canvas-based rendering with visual polish

---

## 🏗️ Architecture

### File Structure

```
/home/user/Snake-Game/
├── index.html          # UI markup and structure (62 lines)
├── main.js             # Game logic and rendering (499 lines)
├── style.css           # Visual styling (24 lines)
└── .git/               # Version control
```

**Total Source Code:** 585 lines
**No build process required** - runs directly in any modern browser.

### Design Pattern

The codebase uses an **IIFE (Immediately Invoked Function Expression)** pattern in main.js:1 to encapsulate all game logic within a closure, preventing global namespace pollution.

---

## 🎮 Game Mechanics

### Core State Object (main.js:15-28)

```javascript
const state = {
  gridSize: 32,              // Board dimensions (20-36)
  cellSize: 20,              // Calculated: canvas.width / gridSize
  speedMs: 150,              // Milliseconds per game tick
  wallMode: 'solid',         // 'solid' or 'wrap'
  snakes: [],                // snakes[0] is player, rest are AI
  coins: [],                 // Collectible items
  targetCoinCount: 10,       // Maintain 10 coins on board
  score: 0,                  // Player score only
  isRunning: false,          // Game loop state
  isGameOver: false,         // End condition flag
  timer: null                // setInterval reference
}
```

### Snake Object Structure (main.js:55-64)

```javascript
{
  segments: [{x, y}, ...],   // Body segments, [0] is head
  direction: {x, y},         // Current movement vector
  nextDirection: {x, y},     // Buffered input for next tick
  color: 'hsl(...)',         // HSL color string
  isAlive: boolean,          // Death state
  isAI: boolean              // Player vs AI flag
}
```

### Game Loop Flow (main.js:198-317)

The `step()` function executes every tick:

1. **AI Decision Phase** (202-207): Each AI snake calls `decideAIMove()`
2. **Movement Calculation** (209-220): Compute new head positions with wrap-around
3. **Wall Collision Detection** (222-233): Kill snakes hitting walls (solid mode only)
4. **Body Collision Detection** (235-259): Check head-to-body collisions
5. **Head-to-Head Collision** (261-276): Mutual death on same-cell collision
6. **Movement & Coin Collection** (278-297): Update positions, grow on coin pickup
7. **Coin Respawn** (300): Maintain targetCoinCount coins
8. **HUD Update & Game Over Check** (302-314): Update UI, end if player dies

### AI Algorithm (main.js:331-376)

The AI uses a **greedy pathfinding** approach:

1. Find nearest coin using Manhattan distance
2. Sort move candidates by distance reduction to target
3. 20% chance to reverse sort order (adds unpredictability)
4. Pick first move that doesn't immediately collide with walls/bodies
5. Avoid reversing direction (180° turn prevention)

**AI Characteristics:**
- Moderately intelligent: targets nearest coin
- Collision avoidance: checks next cell before moving
- Randomization: 20% chaos factor prevents perfect play
- No lookahead: vulnerable to trapping itself

---

## 🎨 Visual Design

### Color Scheme (style.css)

- **Background:** `#0f172a` (dark slate)
- **Text:** `#e2e8f0` (light gray)
- **Canvas:** `#020617` (very dark blue) with inset shadow
- **Grid Lines:** `rgba(148, 163, 184, 0.08)` (subtle gray)
- **Player Snake:** `hsl(140 90% 55%)` (bright neon green)
- **AI Snakes:** `hsl(200-320 70% 45%)` (blue-green spectrum)
- **Coins:** `#f59e0b` outer, `#fbbf24` middle, `#fde68a` shine

### Rendering Details (main.js:144-196)

- **Grid:** Drawn with 1px stroke lines (main.js:128-142)
- **Coins:** Three-layer circles with shine effect (main.js:148-156)
- **Snake Segments:** Rounded rectangles with 2px inset (main.js:168-175)
- **Snake Eyes:** Directional circles that rotate with movement (main.js:177-193)
- **Body Lightening:** Body segments are 8% lighter than head color (main.js:483-494)

---

## 🔧 Development Conventions

### Code Style

1. **Function Organization:**
   - State management functions: `resetGame()`, `resizeGrid()`
   - Drawing functions: `draw()`, `drawGrid()`, `drawRoundRect()`, `drawCircle()`
   - Game logic: `step()`, `killSnake()`, `decideAIMove()`
   - Input handling: `handleKey()`, `hookUI()`
   - Utilities: `positionOccupied()`, `randomEmptyCell()`, `lightenColor()`

2. **Naming Conventions:**
   - camelCase for all variables and functions
   - Descriptive names: `ensureCoins()`, `spawnAISnakes()`
   - Abbreviations: `ctx` (context), `px`/`py` (pixel x/y), `nx`/`ny` (next x/y)

3. **Magic Numbers:**
   - Canvas size: 640x640px (main.js:471-472)
   - AI count: 3 opponents (main.js:85)
   - Coin count: 10 maintained (main.js:23)
   - Player spawn: grid center (main.js:81)
   - Random spawn attempts: 1000 max (main.js:39)

### Event Handling

**Keyboard Input** (main.js:403-427):
- Arrow keys + WASD for movement
- Prevents default arrow key page scrolling (main.js:414-416)
- Auto-starts game on first input (main.js:423-426)
- Reverse direction prevention (main.js:420)

**Touch Controls** (index.html:49-56, main.js:447-466):
- Four directional buttons (↑ ↓ ← →)
- Same movement logic as keyboard
- Prevents reverse direction

**UI Controls** (main.js:430-443):
- Start button: begins game loop
- Pause button: stops game loop
- Reset button: calls `resetGame()` and redraws
- Speed input: updates `state.speedMs` and restarts loop if running
- Grid select: calls `resizeGrid()` which resets game
- Wall mode: updates `state.wallMode`

---

## 🚀 Development Workflows

### Running the Game

```bash
# No build step required - open directly in browser
open index.html  # macOS
xdg-open index.html  # Linux
start index.html  # Windows
```

Or use a simple HTTP server:
```bash
python -m http.server 8000
# Visit http://localhost:8000
```

### Making Changes

#### Adding New Features

1. **State changes:** Add to `state` object (main.js:15-28)
2. **UI elements:** Add to index.html, wire up in `hookUI()` (main.js:429-467)
3. **Game logic:** Modify `step()` function (main.js:198-317)
4. **Visual changes:** Update `draw()` function (main.js:144-196)

#### Testing Checklist

When modifying the game, test:
- [ ] Player movement (all 4 directions)
- [ ] Wall collision (both solid and wrap modes)
- [ ] Coin collection and scoring
- [ ] Snake growth mechanics
- [ ] AI behavior (ensure 3 AI snakes spawn)
- [ ] Death conditions (wall, body, head-to-head)
- [ ] UI controls (start, pause, reset)
- [ ] Speed adjustment during gameplay
- [ ] Grid size changes
- [ ] Mobile touch controls
- [ ] Game over state handling

---

## 🤖 AI Assistant Guidelines

### When Making Code Changes

1. **Always read files first:** Use the Read tool before editing
2. **Preserve bilingual text:** Keep Chinese UI labels intact
3. **Maintain code style:** Follow existing camelCase and structure
4. **Test collision logic carefully:** The collision system is complex (main.js:222-276)
5. **Respect the IIFE pattern:** All code stays within the closure
6. **Update canvas rendering:** Changes to game objects require `draw()` updates

### Common Modification Scenarios

#### Changing Game Difficulty

**Speed:**
- Modify default `speedMs` value (main.js:18 and index.html:18)
- Valid range: 50-1000ms (main.js:435)

**AI Count:**
- Change `spawnAISnakes(3)` parameter (main.js:85)
- More AI = more competition for coins

**AI Intelligence:**
- Adjust randomization chance in `decideAIMove()` (main.js:354)
- Currently 20%: higher = dumber AI, lower = smarter AI

**Grid Size:**
- Modify default grid option (index.html:26)
- Add new options to select element (index.html:22-28)

#### Adding New Features

**Power-ups:**
1. Create new object type similar to `coins` array
2. Add spawn logic in `ensureCoins()` or create separate function
3. Add collision detection in `step()` after line 286
4. Update `draw()` to render new objects

**Multiplayer:**
1. Add network code (WebSocket/WebRTC)
2. Separate local vs remote snakes in `state.snakes`
3. Send `nextDirection` over network
4. Apply received directions to remote snakes

**Sound Effects:**
1. Add `<audio>` elements to index.html
2. Play on events: coin collection, death, game over
3. Consider adding mute toggle to toolbar

#### Visual Modifications

**Colors:**
- Player: main.js:84
- AI: main.js:74
- Coins: main.js:152-155
- Background: style.css:6,19

**Snake Appearance:**
- Segment shape: main.js:168-175 (currently rounded rectangles)
- Eyes: main.js:177-193
- Body gradient: main.js:167 (lightness adjustment)

**Canvas Size:**
- Fixed at 640x640: main.js:471-472
- Change requires updating `state.cellSize` calculation (main.js:99)

---

## 🐛 Common Issues and Solutions

### Issue: Snakes can reverse into themselves

**Location:** main.js:420, 459
**Cause:** Reverse direction check
**Solution:** Already implemented - prevents 180° turns

### Issue: AI snakes get stuck

**Location:** main.js:331-376
**Cause:** Greedy algorithm doesn't look ahead
**Solution:** AI chooses first non-colliding option (main.js:359-373)
**Improvement opportunity:** Implement A* pathfinding or lookahead

### Issue: Coins spawn on snakes

**Location:** main.js:38-47
**Cause:** Random placement without checking
**Solution:** `randomEmptyCell()` checks both snakes and existing coins (main.js:42)
**Fallback:** Returns (0,0) after 1000 failed attempts

### Issue: Game speed doesn't update immediately

**Location:** main.js:433-437
**Cause:** Timer interval needs to be recreated
**Solution:** Already implemented - calls `loop()` if running (main.js:436)

---

## 📦 Dependencies and Requirements

### Browser Requirements

- **Canvas API** support (all modern browsers)
- **ES6+ JavaScript:** const, let, arrow functions, template literals, Map, spread operator
- **No polyfills needed** for modern browsers (Chrome 51+, Firefox 54+, Safari 10+, Edge 15+)

### No External Dependencies

This project intentionally has:
- ❌ No npm/yarn packages
- ❌ No build tools (webpack, vite, rollup)
- ❌ No transpilation (Babel)
- ❌ No CSS preprocessors (Sass, Less)
- ❌ No UI frameworks (React, Vue, Angular)
- ❌ No game engines (Phaser, PixiJS)

**Advantages:**
- Zero setup time
- Instant load times
- No version conflicts
- Easy to understand
- Portable (single directory)

---

## 🔍 Code Reference Guide

### Key Functions by Purpose

#### Game Initialization
- `init()` (main.js:469-480): Entry point, sets up canvas and UI
- `resetGame()` (main.js:80-95): Resets state, spawns snakes and coins
- `hookUI()` (main.js:429-467): Wires up all event listeners

#### Game Loop
- `step()` (main.js:198-317): Main game tick function
- `loop()` (main.js:378-381): setInterval wrapper

#### Snake Management
- `createSnake()` (main.js:55-64): Snake object factory
- `spawnAISnakes()` (main.js:66-78): Creates AI opponents
- `killSnake()` (main.js:319-329): Handles death, drops coins
- `decideAIMove()` (main.js:331-376): AI decision logic

#### Collision Detection
- `positionOccupied()` (main.js:34-36): Check if cell has snake
- Wall collision: main.js:228-233
- Body collision: main.js:235-259
- Head-to-head collision: main.js:261-276

#### Rendering
- `draw()` (main.js:144-196): Master render function
- `drawGrid()` (main.js:128-142): Grid lines
- `drawRoundRect()` (main.js:103-119): Rounded rectangle helper
- `drawCircle()` (main.js:121-126): Circle helper

#### Utilities
- `randomEmptyCell()` (main.js:38-47): Find spawn location
- `ensureCoins()` (main.js:49-53): Maintain coin count
- `lightenColor()` (main.js:483-494): HSL color manipulation
- `setStatus()` (main.js:30-32): Update status text

---

## 📝 Git Workflow

### Current Branch
- **Development:** `claude/claude-md-mi4imxyf3gakqmds-01UYFobTiTsJbSLjAwAEoyzQ`
- **Base Commit:** `8a80b54 - feat: initial snake game`

### Commit Guidelines

When committing changes:

1. **Message Format:**
   ```
   type: brief description

   - Detailed change 1
   - Detailed change 2
   ```

2. **Types:**
   - `feat:` New features
   - `fix:` Bug fixes
   - `refactor:` Code restructuring without behavior change
   - `style:` Visual/CSS changes
   - `docs:` Documentation updates
   - `perf:` Performance improvements

3. **Examples:**
   ```
   feat: add difficulty levels

   - Add easy/medium/hard presets
   - Adjust AI speed and intelligence per level

   fix: prevent coin spawn on snake body

   - Improve randomEmptyCell() collision check
   - Increase max spawn attempts to 2000

   refactor: extract collision detection

   - Create checkCollision() utility function
   - Reduce code duplication in step()
   ```

### Push Commands

```bash
# Always push to feature branch
git push -u origin claude/claude-md-mi4imxyf3gakqmds-01UYFobTiTsJbSLjAwAEoyzQ
```

---

## 🎯 Future Enhancement Ideas

### Performance Optimizations
- Use requestAnimationFrame instead of setInterval
- Implement dirty rectangle rendering (only redraw changed cells)
- Cache rendered snake segments
- Use OffscreenCanvas for background grid

### Gameplay Features
- Local multiplayer (2-4 human players)
- Power-ups (speed boost, invincibility, etc.)
- Obstacles/walls on the board
- Different game modes (time attack, survival, etc.)
- Leaderboard/high scores with localStorage

### Technical Improvements
- Add JSDoc comments for functions
- Implement unit tests (Jest or similar)
- Add TypeScript for type safety
- Create modular ES6 modules instead of IIFE
- Add service worker for offline play
- Implement save/load game state

### UI/UX Enhancements
- Add animations (death effects, coin spawn)
- Particle effects
- More detailed snake graphics (scales, patterns)
- Sound effects and background music
- Settings persistence (localStorage)
- Mobile-first responsive design
- Accessibility improvements (keyboard navigation, screen reader)

---

## 📚 Additional Resources

### Learning Resources
- [Canvas API Documentation](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- [Game Loop Patterns](https://gameprogrammingpatterns.com/game-loop.html)
- [Snake Game AI Algorithms](https://en.wikipedia.org/wiki/Pathfinding)

### Code Patterns Used
- IIFE (Immediately Invoked Function Expression)
- Closure for state encapsulation
- Event delegation for UI controls
- Functional decomposition
- Greedy algorithm for AI pathfinding

---

## ✅ Validation Checklist for AI Assistants

Before completing any task, verify:

- [ ] All existing functionality still works
- [ ] No console errors or warnings
- [ ] UI controls respond correctly
- [ ] Game state transitions properly (ready → running → paused → game over)
- [ ] Bilingual text preserved (Chinese labels intact)
- [ ] Code style matches existing conventions
- [ ] No global namespace pollution (everything in IIFE)
- [ ] Canvas rendering performs smoothly
- [ ] Mobile touch controls still functional
- [ ] Comments added for complex logic

---

**End of CLAUDE.md**
