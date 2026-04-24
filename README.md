# Cards Sandbox & Games

A professional-grade, interactive card table application built with TypeScript and Vanilla CSS. The app features a central navigation hub that allows users to seamlessly switch between a fully interactive multi-deck Sandbox and structured solitaire games, all utilizing the same premium 2.5D physics and design engine.

## 🚀 Key Features

### Central Hub & App Manager
- **Landing Page**: A premium, glassmorphism-styled main menu for mode selection.
- **State Routing**: Robust `AppManager` that cleanly mounts and destroys game states to prevent memory leaks and ghost interactions.
- **Custom Modals**: Fully integrated, stylized confirmation overlays (replacing native browser alerts).

### High Aces (Aces Up)
- **Solitaire Engine**: A complete implementation of the "High Aces" solitaire game.
- **Rule Enforcement**: Strict suit and rank validation for discarding logic.
- **Automated Win/Loss Detection**: Background evaluation engine that automatically detects when no valid moves remain.
- **Single-Click Mechanics**: Fluid interaction where pressing triggers drags to empty slots, while single-clicking auto-evaluates discards.
- **In-Game Rules Overlay**: On-demand rulebook accessible at any time without disrupting the session.

### Multi-Deck Sandbox
- **Multi-Deck Management**: Support for up to 3 design-differentiated decks (Classic, Modern, Royal) with dedicated sidebar slots.
- **"Pro-Fan" Spread Logic**: A rhythmic fanning system for stacks under 21 cards that mimics professional card player handling. 
- **Persistent Fan State**: Removing a card from a fan leaves a "persistent gap," maintaining the hand's geometry without shifting remaining cards.
- **Identity Tabs**: Colored tabs at the top/bottom of card faces allow instant identification of which deck a card belongs to.
- **Hover-Lift Mechanics**: Precision selection in highly overlapping fans.
- **Smart Boundaries**: Automatic screen-edge and sidebar collision detection.
- **Dynamic Overlays**: Transparent, color-coordinated overlays showing `Total / Face-Up` counts.

## 🎮 Controls

### Mouse Interactions
- **Drag & Drop**: Move entire stacks or single cards.
- **Shift + Drag**: Peel a single card off the top of a stack.
- **Double Click**: Flip a card or an entire stack (depending on layout).
- **Right Click**: Open the advanced context menu.

### Context Menu Actions
- **Shuffle**: Randomized shuffling with z-index elevation.
- **Gather Actions**: 
  - *Gather ALL*: Pull every card on the table into the current stack.
  - *Gather Deck*: Pull only cards belonging to a specific deck.
- **Splitting**: Split stacks into Equal or Random parts (2-6).
- **Split by Original Decks**: Automatically separate mixed piles back into their parent decks.
- **Layout Management**: Toggle between 'Collapsed' and professional 'Spread' (Fan/Linear) modes.

## 🛠️ Technical Stack
- **Languages**: TypeScript, HTML5, CSS3
- **Dev Tools**: Vite (for fast HMR and bundling)
- **Architecture**: Component-driven (Card, Stack, Table, DeckFactory)

## 📦 Installation & Setup

1. **Clone the repo**:
   ```bash
   git clone https://github.com/mansyno/cards.git
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Run locally**:
   ```bash
   npm run dev
   ```

---
*Created with focus on premium aesthetics and professional card handling.*
