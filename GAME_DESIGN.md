# Congkak Game - Design Document

## Game Overview
Congkak is a traditional Malaysian mancala-style board game played between two players. The game involves strategic marble distribution across a wooden board with the goal of collecting the most marbles in your home.

---

## Game Components

### Board Layout
```
     ┌─────────────────────────────────────────────────────┐
     │                                                     │
     │   [P2]  [ 0][ 1][ 2][ 3][ 4][ 5][ 6]              │
     │  [HOME]                                    [P1]    │
     │         [ 7][ 8][ 9][10][11][12][13]      [HOME]  │
     │                                                     │
     └─────────────────────────────────────────────────────┘
     
     Counter-clockwise direction: →
     P1 perspective: 7→8→9→10→11→12→13→[P1 HOME]→6→5→4→3→2→1→0→7...
     P2 perspective: 0→1→2→3→4→5→6→[P2 HOME]→13→12→11→10→9→8→7→0...
```

- **Total Holes**: 16
  - 2 Large holes (stores/homes) - one at each end
  - 14 Small holes - arranged in 2 rows of 7 holes each
- **Initial Setup**: Each of the 14 small holes contains 7 marbles (98 marbles total)

### Players
- **Player 1**: Controls the bottom row (holes 7-13), home is the large hole on the right
- **Player 2**: Controls the top row (holes 0-6), home is the large hole on the left

---

## Game Rules

### Gameplay Flow

1. **Starting the Game**
   - Player 1 begins (or determine first player randomly)
   - Players alternate turns

2. **Taking a Turn**
   - Select any hole from your side that contains marbles
   - Pick up ALL marbles from that hole
   - Distribute marbles counter-clockwise, one marble per hole
   - Follow these movement rules:
     - Include your own home in the distribution
     - Skip opponent's home
     - Continue through opponent's holes

3. **Continuing the Turn**
   - **If last marble lands in a non-empty hole**: 
     - Pick up all marbles from that hole
     - Continue distributing counter-clockwise
     - Repeat until ending condition is met
   
   - **If last marble lands in an empty hole on your side**:
     - Capture: Take that marble + all marbles from the directly opposite hole
     - Move captured marbles to your home
     - Turn ends
   
   - **If last marble lands in your home**:
     - ⚠️ *NEEDS CLARIFICATION: Does player get another turn?*
   
   - **If last marble lands in an empty opponent's hole**:
     - Turn ends immediately

4. **Winning Condition**
   - ⚠️ *NEEDS CLARIFICATION: Game ends when...?*
   - Likely: When one player's side is completely empty
   - Winner: Player with most marbles in their home

---

## Technical Specifications

### Technology Stack
- **HTML5**: Structure and canvas element
- **CSS3**: Styling, animations, and responsive design
- **JavaScript (ES6+)**: Game logic and interactivity

### Recommended Game Engine/Library

#### Option 1: **Phaser.js** (Recommended)
- **Pros**: 
  - Excellent 2D game framework
  - Built-in physics, sprite management, animations
  - Great documentation and community
  - Perfect for board games with interactive elements
  - Easy to handle click events and animations
- **Cons**: 
  - Might be overkill for a simple board game
  - Larger file size
- **Use Case**: If you want polished animations and effects

#### Option 2: **PixiJS**
- **Pros**:
  - Fast 2D WebGL renderer
  - Lightweight compared to Phaser
  - Great for sprite-based games
  - Smooth animations
- **Cons**:
  - Less built-in game logic (more manual work)
  - Steeper learning curve for beginners
- **Use Case**: If you want performance and control

#### Option 3: **Vanilla JavaScript + HTML Canvas**
- **Pros**:
  - No dependencies
  - Complete control
  - Lightweight
  - Easy to understand and maintain
- **Cons**:
  - More code to write from scratch
  - Manual animation handling
- **Use Case**: For learning or keeping it simple

#### Option 4: **Konva.js**
- **Pros**:
  - High-level Canvas API
  - Easy event handling (click, drag, hover)
  - Good for interactive board games
  - Smaller than Phaser
  - Great documentation
- **Cons**:
  - Less features than full game engines
- **Use Case**: Perfect balance for this project ⭐

**Recommendation**: **Konva.js** is the sweet spot for this project - it provides enough abstraction for easy development while remaining lightweight and specifically designed for interactive canvas applications.

---

## Development Phases

### Phase 1: Core Structure
- [ ] Set up HTML structure
- [ ] Create board layout with CSS
- [ ] Initialize game state
- [ ] Render holes and marbles

### Phase 2: Game Logic
- [ ] Implement marble selection
- [ ] Implement marble distribution (counter-clockwise)
- [ ] Handle continuous moves (landing in non-empty holes)
- [ ] Implement capture logic
- [ ] Handle turn switching

### Phase 3: UI/UX
- [ ] Visual feedback for valid moves
- [ ] Animate marble movements
- [ ] Display current player
- [ ] Show marble counts
- [ ] Add sound effects (optional)

### Phase 4: Polish
- [ ] Win condition detection
- [ ] Game over screen
- [ ] Reset/New game functionality
- [ ] Responsive design for different screen sizes
- [ ] Add instructions/tutorial

### Phase 5: Enhancements (Optional)
- [ ] AI opponent
- [ ] Online multiplayer
- [ ] Game statistics
- [ ] Different board themes
- [ ] Save/load game state

---

## File Structure
```
congkak/
├── index.html          # Main HTML file
├── css/
│   └── style.css       # Styling
├── js/
│   ├── game.js         # Game logic
│   ├── board.js        # Board rendering
│   ├── player.js       # Player management
│   └── animations.js   # Animation handlers
├── assets/
│   ├── images/         # Board, marble graphics
│   └── sounds/         # Sound effects (optional)
├── GAME_DESIGN.md      # This document
└── README.md           # Project readme
```

---

## Design Considerations

### Visual Design
- **Board**: Wooden texture or clean modern design
- **Marbles**: Colorful, glass-like appearance with slight glow
- **Homes**: Distinguished from regular holes (larger, different color)
- **Active Hole**: Highlight when hovering/selected
- **Animation**: Smooth marble movement between holes

### User Interaction
- Click on a hole to select
- Visual indication of valid moves
- Clear turn indicator
- Marble count display in each hole
- Undo move option (optional)

### Responsive Design
- Desktop: Horizontal layout (natural board orientation)
- Tablet: Maintain horizontal, scale appropriately
- Mobile: Consider vertical layout or rotate prompt

---

## Game State Management

### State Properties
```javascript
{
  board: Array(16),           // Marble count in each hole
  currentPlayer: 1 or 2,      // Current player turn
  selectedHole: null,         // Currently selected hole
  isAnimating: boolean,       // Animation in progress
  gameOver: boolean,          // Game ended flag
  winner: null                // Winning player
}
```

### Key Functions
- `initializeGame()` - Set up initial game state
- `selectHole(index)` - Handle hole selection
- `distributeMarbles(startIndex)` - Main game logic
- `captureMarbles(index)` - Handle capture logic
- `switchTurn()` - Switch to next player
- `checkWinCondition()` - Determine if game is over
- `resetGame()` - Start new game

---

## Animation Timeline

1. **Marble Pick-up**: 0.3s - Marbles collect from hole
2. **Marble Travel**: 0.2s per hole - Smooth arc movement
3. **Marble Drop**: 0.2s - Drop into hole with bounce
4. **Capture Effect**: 0.5s - Special effect when capturing
5. **Turn Transition**: 0.3s - Highlight new player

---

## Questions to Clarify

1. ⚠️ **Winning condition**: How does the game end and who wins?
2. ⚠️ **Landing in home**: Does player get another turn if last marble lands in their home?
3. ⚠️ **Capture rule**: When capturing, include the just-placed marble or only opposite marbles?
4. ⚠️ **No moves**: What happens if a player has no marbles on their side?
5. ⚠️ **First player**: How is the first player determined?

---

## Next Steps

Once the clarifications are provided:
1. Choose the game engine/library
2. Set up the project structure
3. Begin Phase 1 development
4. Iteratively build and test each phase

---

**Ready to start coding once rules are clarified!** 🎮
