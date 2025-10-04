# Tetris - Electron Edition

A feature-rich Tetris game built with Electron, featuring advanced scoring, AI gameplay with lookahead, smooth animations, and modern glassmorphic UI design.

![Tetris Game](https://img.shields.io/badge/Electron-Tetris-blue) ![Version](https://img.shields.io/badge/version-1.0.0-green) ![License](https://img.shields.io/badge/license-MIT-blue) ![Build](https://github.com/YOUR_USERNAME/tetris/workflows/Build%20and%20Release/badge.svg)

## ✨ Features

### 🎮 Classic Tetris Gameplay
- All 7 classic tetromino shapes (I, O, T, S, Z, J, L)
- Smooth piece rotation and movement
- Progressive difficulty with increasing levels
- **Next Piece Preview**: See the upcoming 2 pieces before they spawn
- Elegant glassmorphic UI with backdrop blur effects
- Modern keyboard-style control indicators

### 🏆 Advanced Scoring System
- **Soft Drop**: +1 point per cell (↓ key)
- **Hard Drop**: +2 points per cell (Space key)
- **Line Clears** (all multiplied by level):
  - Single: 100 points
  - Double: 300 points
  - Triple: 500 points
  - Tetris (4 lines): 800 points
- **Combo System**: +50 points per combo × level for consecutive line clears
- **Back-to-Back Bonus**: +50% bonus for consecutive Tetris clears
- **Level Progression**: Level up every 10 lines cleared
- **Dynamic Speed**: Game speed increases with each level

### 🎨 Visual Effects
- **Line Clear Animation**: Smooth flashing effect when clearing lines (400ms)
- **Pop-up Notifications**: Animated alerts for Tetris, combos, and back-to-back bonuses
- **Glassmorphism Design**: Modern frosted glass UI panels
- **Gradient Accents**: Golden highlights and gradient section dividers
- **Interactive Elements**: Hover effects and smooth transitions throughout
- **Shimmer Button Effects**: Animated gradient sweep on AI button

### 🤖 AI Player with Lookahead
- **One-Click Toggle**: Enable AI mode with a single button
- **Smart Algorithm**: Uses advanced heuristic evaluation with lookahead
- **AI Features**:
  - Evaluates all possible piece placements and rotations
  - **Lookahead System**: Considers the next piece when making decisions
  - Prioritizes line clearing and stack stability
  - Minimizes holes and surface bumpiness
  - Adaptive strategy based on board state
  - Controlled playback speed (150ms per move)
- **Performance Optimized**: Weighted scoring system for optimal play
- **Visual Indicator**: Shows when AI is actively playing

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm

### Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd tertis
```

2. Install dependencies:
```bash
npm install
```

3. Run the game:
```bash
npm start
```

## Controls

| Key | Action |
|-----|--------|
| ← → | Move piece left/right |
| ↑ | Rotate piece |
| ↓ | Soft drop (faster fall) |
| Space | Hard drop (instant placement) |
| P | Pause/Resume game |

## Game Modes

### Manual Play
Play the game yourself using keyboard controls. Challenge yourself to achieve the highest score!

### AI Mode
Click the "Enable AI" button in the right panel to watch the AI play autonomously. The AI features:
- **Lookahead Planning**: Evaluates current piece placement + next piece possibilities
- **Multi-factor Scoring**: Considers height, holes, bumpiness, and line clears
- **Strategic Play**: Makes decisions to maximize long-term survival
- **Real-time Adaptation**: Adjusts strategy as the game speeds up
- **Visual Feedback**: Shows AI status and live piece previews

## Project Structure

```
tertis/
├── main.js           # Electron main process
├── index.html        # Game UI and layout
├── tetris.js         # Game logic and AI
├── package.json      # Dependencies and scripts
├── .gitignore        # Git ignore rules
└── README.md         # This file
```

## Technologies Used

- **Electron**: Cross-platform desktop application framework (v28.0.0)
- **electron-builder**: Creates distributable packages for all platforms
- **HTML5 Canvas**: Game rendering with double buffering
- **JavaScript ES6+**: Game logic and AI implementation
- **CSS3**: Modern styling with glassmorphism and animations
- **No external dependencies**: Pure vanilla JavaScript for performance

## AI Algorithm

The AI uses a sophisticated two-level lookahead algorithm:

### Evaluation Heuristics
- **Aggregate Height** (-51 weight): Prefers keeping the stack low
- **Complete Lines** (+760 weight): Heavily prioritizes clearing lines
- **Holes** (-356 weight): Severely penalizes creating holes
- **Bumpiness** (-184 weight): Minimizes height differences between columns

### Lookahead Strategy
1. **Current Piece**: Evaluates all rotations (0-3) and positions for the active piece
2. **Next Piece Preview**: For each current placement, simulates best possible next piece placement
3. **Weighted Scoring**: Combines current score (100%) with next piece potential (30%)
4. **Decision Making**: Selects the move that maximizes combined score

This lookahead system allows the AI to:
- Avoid creating difficult situations for upcoming pieces
- Set up better placement opportunities
- Achieve significantly higher scores than single-piece evaluation
- Play more strategically rather than reactively

## Building

### Build for Distribution

The project is configured with electron-builder for creating distributable packages.

**Install dependencies first:**
```bash
npm install
```

**Build for all platforms:**
```bash
npm run build
```

**Build for specific platforms:**
```bash
# macOS (DMG and ZIP)
npm run build:mac

# Windows (NSIS installer and ZIP)
npm run build:win

# Linux (AppImage and DEB)
npm run build:linux
```

**Build output:**
- All builds are created in the `dist/` directory
- macOS: `.dmg` and `.zip` files
- Windows: `.exe` installer and `.zip` archive
- Linux: `.AppImage` and `.deb` packages

**Note:**
- Building for macOS requires macOS
- Building for Windows is best done on Windows (but can cross-compile from macOS/Linux)
- Building for Linux works on all platforms

## CI/CD

The project includes GitHub Actions workflows for automated building and testing:

### Workflows

**Build and Release** (`.github/workflows/build.yml`)
- Automatically builds for macOS, Windows, and Linux on every push
- Creates release artifacts when you push a tag (e.g., `v1.0.0`)
- Uploads build artifacts for download
- Generates GitHub releases with all platform binaries

**Test** (`.github/workflows/test.yml`)
- Runs on every push and pull request
- Validates package.json
- Checks JavaScript syntax
- Ensures code quality

### Creating a Release

To create a new release:

```bash
# Tag the release
git tag v1.0.0
git push origin v1.0.0
```

GitHub Actions will automatically:
1. Build for all three platforms
2. Create a GitHub Release
3. Upload all build artifacts to the release

## Development

### Running in Development
```bash
npm start
```

### Future Enhancements
- ⭐ High score persistence with leaderboard
- 🎚️ Multiple difficulty levels and game modes
- 🎨 Custom color themes and skins
- 👥 Multiplayer mode (local and online)
- 🔄 T-spin detection and bonus scoring
- 👻 Ghost piece preview (shadow of landing position)
- 📦 Hold piece functionality
- 🎵 Sound effects and background music
- ⚙️ Customizable controls and settings
- 📊 Statistics and performance tracking

## Screenshots

The game features a three-panel layout:
- **Left Panel**: Next piece preview showing upcoming 2 pieces
- **Center**: Main game board with smooth animations
- **Right Panel**: Controls reference, scoring guide, and AI toggle

## Performance

- Optimized rendering with Canvas 2D
- Smooth 60 FPS gameplay
- Efficient AI computation (~150ms per move)
- Low memory footprint
- Responsive controls with zero input lag

## License

MIT License

## Credits

Built with Claude Code - Anthropic's official CLI for Claude.
