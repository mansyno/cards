# Cards 2.5D Sandbox

A professional-grade, interactive card table simulation built with TypeScript and Vanilla CSS. This sandbox manages multiple distinct decks with advanced stack mechanics, professional fanning geometry, and smart boundary enforcement.

## 🚀 Key Features

- **Multi-Deck Management**: Support for up to 3 design-differentiated decks (Classic, Modern, Royal) with dedicated sidebar slots.
- **"Pro-Fan" Spread Logic**: A rhythmic fanning system for stacks under 21 cards that mimics professional card player handling. 
- **Persistent Fan State**: Removing a card from a fan leaves a "persistent gap," maintaining the hand's geometry without shifting remaining cards.
- **Identity Tabs**: Colored tabs at the top/bottom of card faces allow instant identification of which deck a card belongs to, even when face-up and mixed.
- **Hover-Lift Mechanics**: Precision selection in highly overlapping fans—hovering over a card "lifts" it to the foreground for accurate dragging.
- **Smart Boundaries**: Automatic screen-edge and sidebar collision detection keeps spreads and fans fully visible at all times.
- **Dynamic Overlays**: Transparent, color-coordinated overlays showing `Total / Face-Up` counts for every stack.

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
