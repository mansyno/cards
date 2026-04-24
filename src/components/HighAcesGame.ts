import { Card } from './Card';
import { Stack } from './Stack';
import { DeckFactory } from '../utils/Deck';

export class HighAcesGame {
  private container: HTMLElement;
  private tableArea: HTMLElement;
  
  private stock: Stack;
  private tableau: Stack[] = [];
  private discardPile: Stack;
  
  private currentZIndex = 110;
  
  // Bound event listeners
  private boundOnPointerDown: (e: PointerEvent) => void;
  private boundOnPointerMove: (e: PointerEvent) => void;
  private boundOnPointerUp: (e: PointerEvent) => void;

  private onReturnToMenu: () => void;

  // Dragging state
  private draggingCard: Card | null = null;
  private isDraggingCard = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private cardStartX = 0;
  private cardStartY = 0;
  private sourceStack: Stack | null = null;

  constructor(containerId: string, onReturnToMenu: () => void) {
    const el = document.getElementById(containerId);
    if (!el) throw new Error(`Container ${containerId} not found`);
    this.container = el;
    this.onReturnToMenu = onReturnToMenu;

    this.container.innerHTML = `
      <main class="table" style="box-shadow: inset 0 0 150px rgba(0,0,0,0.8);"></main>
      <button class="in-game-menu-btn" id="return-menu-btn" style="z-index: 50000; right: 20px;">Menu</button>
      <button class="in-game-menu-btn" id="restart-game-btn" style="z-index: 50000; right: 100px;">Restart Game</button>
      <button class="in-game-menu-btn" id="rules-btn" style="z-index: 50000; right: 235px;">Rules</button>
      
      <div id="game-ui" style="position: absolute; top: 75px; left: 100px; z-index: 50000; text-align: center; width: 120px;">
         <div id="stock-count" style="color: white; font-size: 12px; font-weight: bold; font-family: 'Inter', sans-serif;">Cards left: 48</div>
      </div>
      
      <div id="game-over-msg" style="display: none; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(0,0,0,0.9); padding: 40px; border-radius: 12px; border: 2px solid white; z-index: 50000; color: white; text-align: center;">
         <h1 id="game-result-title" style="margin: 0 0 20px 0; font-family: 'Cinzel', serif;">NO MOVES LEFT</h1>
         <button id="restart-btn" style="padding: 10px 20px; font-size: 16px; background: white; color: black; border: none; border-radius: 6px; cursor: pointer; font-weight: bold;">PLAY AGAIN</button>
      </div>

      <div id="rules-modal" style="display: none; position: absolute; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.8); z-index: 50001; justify-content: center; align-items: center;">
         <div style="background: #111; padding: 40px; border-radius: 12px; border: 2px solid white; color: white; max-width: 500px; text-align: left; font-family: 'Inter', sans-serif;">
            <h2 style="margin-top: 0; font-family: 'Cinzel', serif; color: #FFD700; text-align: center;">How to Play High Aces</h2>
            <ul style="line-height: 1.6; padding-left: 20px; font-size: 15px;">
               <li>Click the deck to deal 4 cards into the tableau.</li>
               <li>If two or more top cards share the same suit, click the <b>lower-ranked</b> card to discard it.</li>
               <li><b>Aces are high.</b> (Rank order: A, K, Q, J, 10... 2).</li>
               <li>If a column becomes empty, you can drag <b>any top card</b> into the empty space.</li>
               <li>When stuck, click the deck to deal 4 more cards.</li>
            </ul>
            <p style="text-align: center; color: #aaa; margin-top: 20px; font-size: 14px;">Goal: Discard all cards until only the 4 Aces remain.</p>
            <div style="text-align: center; margin-top: 30px;">
               <button id="close-rules-btn" style="padding: 10px 30px; font-size: 16px; background: white; color: black; border: none; border-radius: 6px; cursor: pointer; font-weight: bold;">Got it</button>
            </div>
         </div>
      </div>

      <div id="confirm-modal" style="display: none; position: absolute; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.8); z-index: 60000; justify-content: center; align-items: center;">
         <div style="background: #111; padding: 30px; border-radius: 12px; border: 2px solid white; color: white; max-width: 400px; text-align: center; font-family: 'Inter', sans-serif;">
            <h3 id="confirm-msg" style="margin-top: 0; margin-bottom: 30px; font-weight: normal; font-size: 16px;">Are you sure?</h3>
            <div style="display: flex; justify-content: center; gap: 20px;">
               <button id="confirm-yes-btn" style="padding: 10px 20px; font-size: 14px; background: #dc2430; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: bold;">Yes</button>
               <button id="confirm-no-btn" style="padding: 10px 20px; font-size: 14px; background: #333; color: white; border: 1px solid #555; border-radius: 6px; cursor: pointer; font-weight: bold;">Cancel</button>
            </div>
         </div>
      </div>
    `;
    this.tableArea = this.container.querySelector('.table')!;
    
    // Prevent context menu
    this.tableArea.addEventListener('contextmenu', (e) => e.preventDefault());

    const returnBtn = this.container.querySelector('#return-menu-btn');
    if (returnBtn) {
      returnBtn.addEventListener('click', () => {
        this.showConfirm("Are you sure you want to return to the menu? Your game will be lost.", () => {
          this.onReturnToMenu();
        });
      });
    }

    const restartBtn = this.container.querySelector('#restart-btn');
    if (restartBtn) restartBtn.addEventListener('click', () => this.restartGame());

    const topRestartBtn = this.container.querySelector('#restart-game-btn');
    if (topRestartBtn) topRestartBtn.addEventListener('click', () => {
      this.showConfirm("Are you sure you want to restart the game?", () => {
        this.restartGame();
      });
    });

    const rulesBtn = this.container.querySelector('#rules-btn');
    const rulesModal = this.container.querySelector('#rules-modal') as HTMLElement;
    const closeRulesBtn = this.container.querySelector('#close-rules-btn');
    
    if (rulesBtn && rulesModal) {
      rulesBtn.addEventListener('click', () => {
        rulesModal.style.display = 'flex';
      });
    }
    
    if (closeRulesBtn && rulesModal) {
      closeRulesBtn.addEventListener('click', () => {
        rulesModal.style.display = 'none';
      });
    }

    this.boundOnPointerDown = this.onPointerDown.bind(this);
    this.boundOnPointerMove = this.onPointerMove.bind(this);
    this.boundOnPointerUp = this.onPointerUp.bind(this);

    this.bindEvents();

    // Initialize stacks
    const cw = window.innerWidth;
    const ch = window.innerHeight;
    
    // 4 Tableau stacks on the right/center
    const startX = cw / 2 - (120 * 2) + 60;
    const startY = 80; 
    
    for (let i = 0; i < 4; i++) {
      const stack = new Stack(`tableau_${i}`, startX + (i * 150), startY);
      stack.layout = 'column';
      this.tableau.push(stack);
      
      // Draw slot placeholder
      const placeholder = document.createElement('div');
      placeholder.className = 'slot-placeholder';
      placeholder.style.position = 'absolute';
      placeholder.style.left = `${stack.x}px`;
      placeholder.style.top = `${stack.y}px`;
      placeholder.style.margin = '0';
      this.tableArea.appendChild(placeholder);
    }

    // Stock pile on the left
    this.stock = new Stack('stock', 100, 100);
    
    // Discard pile on the left, below deal button
    this.discardPile = new Stack('discard', 100, 450);

    // Initial stock visual placeholder
    const stockPlaceholder = document.createElement('div');
    stockPlaceholder.className = 'slot-placeholder';
    stockPlaceholder.style.position = 'absolute';
    stockPlaceholder.style.left = `${this.stock.x}px`;
    stockPlaceholder.style.top = `${this.stock.y}px`;
    stockPlaceholder.style.margin = '0';
    this.tableArea.appendChild(stockPlaceholder);

    const discardPlaceholder = document.createElement('div');
    discardPlaceholder.className = 'slot-placeholder';
    discardPlaceholder.style.position = 'absolute';
    discardPlaceholder.style.left = `${this.discardPile.x}px`;
    discardPlaceholder.style.top = `${this.discardPile.y}px`;
    discardPlaceholder.style.margin = '0';
    // Add text 'DISCARD'
    discardPlaceholder.style.display = 'flex';
    discardPlaceholder.style.justifyContent = 'center';
    discardPlaceholder.style.alignItems = 'center';
    discardPlaceholder.style.color = 'rgba(255,255,255,0.1)';
    discardPlaceholder.style.fontWeight = 'bold';
    discardPlaceholder.style.letterSpacing = '1px';
    this.tableArea.appendChild(discardPlaceholder);

    this.startNewGame();
  }

  private showConfirm(message: string, onYes: () => void) {
    const modal = this.container.querySelector('#confirm-modal') as HTMLElement;
    const msgEl = this.container.querySelector('#confirm-msg') as HTMLElement;
    const yesBtn = this.container.querySelector('#confirm-yes-btn') as HTMLElement;
    const noBtn = this.container.querySelector('#confirm-no-btn') as HTMLElement;

    if (!modal || !msgEl || !yesBtn || !noBtn) return;

    msgEl.innerText = message;
    modal.style.display = 'flex';

    const cleanup = () => {
      modal.style.display = 'none';
      yesBtn.removeEventListener('click', yesHandler);
      noBtn.removeEventListener('click', noHandler);
    };

    const yesHandler = () => {
      cleanup();
      onYes();
    };

    const noHandler = () => {
      cleanup();
    };

    yesBtn.addEventListener('click', yesHandler);
    noBtn.addEventListener('click', noHandler);
  }

  private startNewGame() {
    // Clear DOM and lists
    this.stock.cards.forEach(c => c.element.remove());
    this.tableau.forEach(s => s.cards.forEach(c => c.element.remove()));
    this.discardPile.cards.forEach(c => c.element.remove());
    
    this.stock.cards = [];
    this.tableau.forEach(s => s.cards = []);
    this.discardPile.cards = [];

    document.getElementById('game-over-msg')!.style.display = 'none';

    // Create deck (No Jokers for High Aces)
    const deckData = DeckFactory.createStandardDeck('aces_deck').filter(c => !c.isJoker);
    deckData.forEach(cData => {
      const card = new Card(cData);
      card.setZIndex(this.currentZIndex++);
      // true = add flipped class = face down
      card.setFaceUp(true); 
      this.tableArea.appendChild(card.element);
      this.stock.addCard(card);
    });

    this.stock.shuffle();
    this.updateStockCount();

    // Deal first 4
    setTimeout(() => this.dealCards(), 500);
  }

  private restartGame() {
    this.startNewGame();
  }

  private dealCards() {
    if (this.stock.cards.length === 0) return;

    for (let i = 0; i < 4; i++) {
      const card = this.stock.removeTopCard();
      if (card) {
        // false = remove flipped class = face up
        card.setFaceUp(false);
        card.setZIndex(this.currentZIndex++);
        this.tableau[i].addCard(card);
      }
    }
    
    this.updateStockCount();
    this.checkGameState();
  }

  private updateStockCount() {
    const countEl = document.getElementById('stock-count');
    if (countEl) countEl.innerText = `Cards left: ${this.stock.cards.length}`;
  }

  private bindEvents() {
    this.tableArea.addEventListener('pointerdown', this.boundOnPointerDown);
    window.addEventListener('pointermove', this.boundOnPointerMove);
    window.addEventListener('pointerup', this.boundOnPointerUp);
  }

  public destroy() {
    window.removeEventListener('pointermove', this.boundOnPointerMove);
    window.removeEventListener('pointerup', this.boundOnPointerUp);
    this.tableArea.removeEventListener('pointerdown', this.boundOnPointerDown);
    this.container.innerHTML = '';
  }

  private getRankValue(rankStr: string): number {
    if (rankStr === 'A') return 14;
    if (rankStr === 'K') return 13;
    if (rankStr === 'Q') return 12;
    if (rankStr === 'J') return 11;
    return parseInt(rankStr, 10);
  }

  private attemptDiscard(card: Card, sourceStack: Stack): boolean {
    const suit = card.data.suit;
    const rankVal = this.getRankValue(card.data.rank);

    // Look at other 3 top cards
    for (const stack of this.tableau) {
      if (stack === sourceStack) continue;
      if (stack.cards.length === 0) continue;
      
      const otherTop = stack.cards[stack.cards.length - 1];
      if (otherTop.data.suit === suit) {
        if (this.getRankValue(otherTop.data.rank) > rankVal) {
          // Valid discard
          sourceStack.removeCard(card);
          this.discardPile.addCard(card);
          return true;
        }
      }
    }
    return false;
  }

  private onPointerDown(e: PointerEvent) {
    if (e.button !== 0) return;
    
    const cardEl = (e.target as HTMLElement).closest('.card') as HTMLElement;
    if (!cardEl) return;

    const cardId = cardEl.dataset.id;
    
    // Check if clicked stock
    if (this.stock.cards.some(c => c.data.id === cardId)) {
      this.dealCards();
      return;
    }

    // Only allow dragging top cards of tableau
    let foundStack: Stack | null = null;
    let foundCard: Card | null = null;

    for (const stack of this.tableau) {
      if (stack.cards.length > 0 && stack.cards[stack.cards.length - 1].data.id === cardId) {
        foundStack = stack;
        foundCard = stack.cards[stack.cards.length - 1];
        break;
      }
    }

    if (foundCard && foundStack) {
      this.draggingCard = foundCard;
      this.sourceStack = foundStack;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.cardStartX = foundCard.x;
      this.cardStartY = foundCard.y;
      this.isDraggingCard = false;
      
      this.draggingCard.setZIndex(this.currentZIndex++);
      cardEl.setPointerCapture(e.pointerId);
    }
  }

  private onPointerMove(e: PointerEvent) {
    if (!this.draggingCard) return;

    const dx = e.clientX - this.dragStartX;
    const dy = e.clientY - this.dragStartY;

    if (!this.isDraggingCard && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
      this.isDraggingCard = true;
      this.draggingCard.addClass('dragging');
    }

    if (this.isDraggingCard) {
      this.draggingCard.setPosition(this.cardStartX + dx, this.cardStartY + dy, 0);
    }
  }

  private onPointerUp(e: PointerEvent) {
    if (!this.draggingCard || !this.sourceStack) return;

    if (this.isDraggingCard) {
      this.draggingCard.removeClass('dragging');
    }
    
    (e.target as HTMLElement)?.releasePointerCapture?.(e.pointerId);

    const dropX = e.clientX;
    const dropY = e.clientY;
    
    let moved = false;

    if (!this.isDraggingCard) {
      // Single click -> Try discard
      moved = this.attemptDiscard(this.draggingCard, this.sourceStack);
    } else {
      // Drag -> Check if dropped on empty slot
      for (const stack of this.tableau) {
        if (stack === this.sourceStack) continue;
        if (stack.cards.length === 0) {
          // Distance check to slot
          const dist = Math.sqrt(Math.pow(stack.x + 60 - dropX, 2) + Math.pow(stack.y + 84 - dropY, 2));
          if (dist < 100) { // drop radius
            this.sourceStack.removeCard(this.draggingCard);
            stack.addCard(this.draggingCard);
            moved = true;
            break;
          }
        }
      }
    }

    if (!moved) {
      // Snap back if invalid discard or invalid drop
      this.sourceStack.updateLayout();
    } else {
      this.checkGameState();
    }

    this.draggingCard = null;
    this.sourceStack = null;
    this.isDraggingCard = false;
  }

  private checkGameState() {
    // Wait for animations
    setTimeout(() => {
      let cardsOnTableau = 0;
      let allAces = true;

      for (const stack of this.tableau) {
        cardsOnTableau += stack.cards.length;
        if (stack.cards.length > 0) {
          const topCard = stack.cards[stack.cards.length - 1];
          if (topCard.data.rank !== 'A') {
            allAces = false;
          }
        }
      }

      const msgBox = document.getElementById('game-over-msg')!;
      const title = document.getElementById('game-result-title')!;

      // WIN CONDITION
      if (this.stock.cards.length === 0 && cardsOnTableau === 4 && allAces) {
        title.innerText = "YOU WIN! INCREDIBLE!";
        title.style.color = "#FFD700";
        msgBox.style.display = "block";
        return;
      }

      // LOSS CONDITION check
      if (this.stock.cards.length === 0) {
        // Are there any valid moves?
        let hasMove = false;
        
        // 1. Can we move to empty?
        const hasEmpty = this.tableau.some(s => s.cards.length === 0);
        if (hasEmpty && cardsOnTableau > 4) {
           hasMove = true; 
        }

        // 2. Can we discard?
        if (!hasMove) {
          const tops = this.tableau.filter(s => s.cards.length > 0).map(s => s.cards[s.cards.length - 1]);
          for (let i = 0; i < tops.length; i++) {
            for (let j = i + 1; j < tops.length; j++) {
              if (tops[i].data.suit === tops[j].data.suit) {
                hasMove = true;
                break;
              }
            }
            if (hasMove) break;
          }
        }

        if (!hasMove) {
          title.innerText = "NO MOVES LEFT";
          title.style.color = "#FFF";
          msgBox.style.display = "block";
        }
      }
    }, 500);
  }
}
