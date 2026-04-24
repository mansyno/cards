import { Card } from './Card';
import { Stack } from './Stack';
import { DeckFactory } from '../utils/Deck';

export class Table {
  private container: HTMLElement;
  private tableArea: HTMLElement;
  private stacks: Stack[] = [];
  
  // Drag state
  private draggingCards: Card[] = [];
  private activeStack: Stack | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private cardStartPositions: {x: number, y: number}[] = [];
  private currentZIndex = 110; 

  // Context Menu
  private contextMenu: HTMLElement | null = null;

  // Bound Event Listeners for cleanup
  private boundOnPointerMove: (e: PointerEvent) => void;
  private boundOnPointerUp: (e: PointerEvent) => void;
  private boundOnPointerDown: (e: PointerEvent) => void;
  private boundOnDoubleClick: (e: MouseEvent) => void;
  private boundOnContextMenu: (e: MouseEvent) => void;
  private boundOnPointerOver: (e: PointerEvent) => void;
  private boundOnPointerOut: (e: PointerEvent) => void;

  private onReturnToMenu: () => void;

  constructor(containerId: string, onReturnToMenu: () => void) {
    this.onReturnToMenu = onReturnToMenu;
    const el = document.getElementById(containerId);
    if (!el) throw new Error(`Container ${containerId} not found`);
    this.container = el;
    this.container.className = 'container'; 
    
    this.container.innerHTML = `
      <aside class="sidebar">
        <div class="sidebar-header">
           <h2 style="color: white; font-size: 16px; margin: 0;">Decks</h2>
           <button class="add-deck-btn" id="add-deck-btn" title="Add New Deck">+</button>
        </div>
        <div class="slot-placeholder"></div>
        <div class="slot-placeholder"></div>
        <div class="slot-placeholder"></div>
      </aside>
      <main class="table"></main>
      <div id="hovertip" class="hovertip"></div>
      <button class="in-game-menu-btn" id="return-menu-btn">Menu</button>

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
    
    this.tableArea.addEventListener('contextmenu', (e) => e.preventDefault());
    
    const returnBtn = this.container.querySelector('#return-menu-btn');
    if (returnBtn) {
      returnBtn.addEventListener('click', () => {
        this.showConfirm("Are you sure you want to return to the menu? Your table state will be lost.", () => {
          this.onReturnToMenu();
        });
      });
    }

    this.boundOnPointerMove = this.onPointerMove.bind(this);
    this.boundOnPointerUp = this.onPointerUp.bind(this);
    this.boundOnPointerDown = this.onPointerDown.bind(this);
    this.boundOnDoubleClick = this.onDoubleClick.bind(this);
    this.boundOnContextMenu = this.onContextMenu.bind(this);
    this.boundOnPointerOver = this.onPointerOver.bind(this);
    this.boundOnPointerOut = this.onPointerOut.bind(this);

    this.bindEvents();
    this.initializeTable();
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

  public destroy() {
    window.removeEventListener('pointermove', this.boundOnPointerMove);
    window.removeEventListener('pointerup', this.boundOnPointerUp);
    
    this.tableArea.removeEventListener('pointerdown', this.boundOnPointerDown);
    this.tableArea.removeEventListener('dblclick', this.boundOnDoubleClick);
    this.tableArea.removeEventListener('contextmenu', this.boundOnContextMenu);
    this.tableArea.removeEventListener('pointerover', this.boundOnPointerOver);
    this.tableArea.removeEventListener('pointerout', this.boundOnPointerOut);

    this.container.innerHTML = '';
    this.closeContextMenu();
  }

  private addStack(stack: Stack) {
    this.stacks.push(stack);
    stack.updateLayout();
  }

  private removeStack(stack: Stack) {
    this.stacks = this.stacks.filter(s => s !== stack);
  }

  private initializeTable() {
    const deckId = `deck_init_${Date.now()}`;
    const deckData = DeckFactory.createStandardDeck(deckId);
    const mainStack = new Stack(deckId, 100, 100);
    
    deckData.forEach(cData => {
      const card = new Card(cData);
      card.setZIndex(this.currentZIndex++);
      this.tableArea.appendChild(card.element);
      mainStack.addCard(card);
    });

    this.addStack(mainStack);
    console.log(`Initialized table with new deck: ${deckId}`);
  }

  private bindEvents() {
    this.tableArea.addEventListener('pointerdown', this.boundOnPointerDown);
    window.addEventListener('pointermove', this.boundOnPointerMove);
    window.addEventListener('pointerup', this.boundOnPointerUp);
    
    this.tableArea.addEventListener('dblclick', this.boundOnDoubleClick);
    this.tableArea.addEventListener('contextmenu', this.boundOnContextMenu);

    const addDeckBtn = document.getElementById('add-deck-btn');
    if (addDeckBtn) {
      addDeckBtn.onclick = () => this.addNewDeck();
    }

    // Hovertip listeners
    this.tableArea.addEventListener('pointerover', this.boundOnPointerOver);
    this.tableArea.addEventListener('pointerout', this.boundOnPointerOut);
  }

  private onPointerOver(e: PointerEvent) {
    const cardEl = (e.target as HTMLElement).closest('.card') as HTMLElement;
    if (!cardEl) return;

    const cardId = cardEl.dataset.id;
    const stack = this.stacks.find(s => s.cards.some(c => c.data.id === cardId));
    if (!stack || stack.layout !== 'spread') return;

    const tip = document.getElementById('hovertip')!;
    const upCount = stack.cards.filter(c => c.faceUp).length;
    tip.textContent = `Cards: ${stack.cards.length} | Face-up: ${upCount}`;
    tip.classList.add('visible');

    // Hover-lift: Boost z-index of fanned card for easier selection
    const originalZ = cardEl.style.zIndex;
    cardEl.style.zIndex = "20000";

    const updateTipPos = (ev: PointerEvent) => {
      tip.style.left = `${ev.clientX + 15}px`;
      tip.style.top = `${ev.clientY + 15}px`;
    };

    updateTipPos(e);
    (e.target as HTMLElement).onpointermove = (ev) => updateTipPos(ev);
    
    // Restore z-index on out
    (e.target as HTMLElement).onpointerout = () => {
       cardEl.style.zIndex = originalZ;
    };
  }

  private onPointerOut(e: PointerEvent) {
    const cardEl = (e.target as HTMLElement).closest('.card') as HTMLElement;
    if (cardEl) {
      (e.target as HTMLElement).onpointermove = null;
      (e.target as HTMLElement).onpointerout = null;
    }
    const tip = document.getElementById('hovertip')!;
    tip.classList.remove('visible');
  }

  private addNewDeck() {
    const allDeckIds = [...new Set(this.stacks.flatMap(s => s.cards.map(c => c.data.deckId)))];
    const deckCount = allDeckIds.length;
    
    if (deckCount >= 3) {
      alert("Maximum 3 decks reached.");
      return;
    }

    const deckId = `deck_${Date.now()}`;
    const deckData = DeckFactory.createStandardDeck(deckId, deckCount);
    const newStack = new Stack(deckId, 100, 100);
    
    deckData.forEach(cData => {
      const card = new Card(cData);
      card.setZIndex(this.currentZIndex++);
      this.tableArea.appendChild(card.element);
      newStack.addCard(card);
    });

    this.addStack(newStack);
    this.moveToSidebar(newStack);
  }

  private moveToSidebar(stack: Stack) {
    if (stack.cards.length === 0) return;

    const firstCard = stack.cards[0];
    const deckId = firstCard.data.deckId;

    const existingDeckStack = this.stacks.find(s => 
      s !== stack && 
      s.x < 0 && 
      s.cards.some(c => c.data.deckId === deckId)
    );

    if (existingDeckStack) {
      existingDeckStack.addCards(stack.cards);
      this.elevateCards(existingDeckStack.cards);
      this.removeStack(stack);
      existingDeckStack.gather();
    } else {
      // Find which slot this deck belongs to based on its creation order
      const allDeckIds = [...new Set(this.stacks.flatMap(s => s.cards.map(c => c.data.deckId)))];
      const deckIndex = allDeckIds.indexOf(deckId);
      
      const startY = 110; 
      const slotHeight = 188; 
      const slotY = startY + (deckIndex * slotHeight);
      
      stack.setPosition(-160, slotY);
      stack.gather();
      this.elevateCards(stack.cards);
    }
  }

  private onPointerDown(e: PointerEvent) {
    if (e.button !== 0) return; 
    
    this.closeContextMenu();

    const cardEl = (e.target as HTMLElement).closest('.card') as HTMLElement;
    if (!cardEl) return;

    const cardId = cardEl.dataset.id;
    const stack = this.stacks.find(s => s.cards.some(c => c.data.id === cardId));
    if (!stack) return;

    const cardIndex = stack.cards.findIndex(c => c.data.id === cardId);
    if (cardIndex === -1) return;

    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.activeStack = stack;

    let cardsToDrag: Card[] = [];

    if (e.shiftKey) {
      const topCard = stack.cards[stack.cards.length - 1];
      cardsToDrag = [topCard];
    } else {
      if (stack.layout === 'collapsed') {
        cardsToDrag = [...stack.cards];
      } else {
        cardsToDrag = [stack.cards[cardIndex]];
      }
    }

    this.startDrag(cardsToDrag);
    cardEl.setPointerCapture(e.pointerId);
  }

  private startDrag(cards: Card[]) {
    this.draggingCards = cards;
    this.cardStartPositions = cards.map(c => ({ x: c.x, y: c.y }));
  }

  private elevateCards(cards: Card[]) {
    cards.forEach(c => {
      this.currentZIndex++;
      c.setZIndex(this.currentZIndex);
    });
  }

  private onPointerMove(e: PointerEvent) {
    if (this.draggingCards.length === 0) return;

    const dx = e.clientX - this.dragStartX;
    const dy = e.clientY - this.dragStartY;

    if (!this.draggingCards[0].element.classList.contains('dragging') && (Math.abs(dx) > 3 || Math.abs(dy) > 3)) {
      if (this.activeStack) {
        this.draggingCards.forEach(c => this.activeStack!.removeCard(c));
        const tempStack = new Stack("temp", this.cardStartPositions[0].x, this.cardStartPositions[0].y);
        tempStack.addCards(this.draggingCards);
        this.addStack(tempStack);

        if (this.activeStack.cards.length === 0) {
          this.removeStack(this.activeStack);
        }

        this.activeStack = tempStack; 
        this.elevateCards(this.draggingCards);
        this.draggingCards.forEach(c => c.addClass('dragging'));
      }
    }

    if (this.draggingCards.length > 0 && this.draggingCards[0].element.classList.contains('dragging')) {
      this.draggingCards.forEach((card, i) => {
        card.setPosition(this.cardStartPositions[i].x + dx, this.cardStartPositions[i].y + dy);
      });
      if (this.activeStack && this.draggingCards.length > 0) {
        this.activeStack.x = this.cardStartPositions[0].x + dx;
        this.activeStack.y = this.cardStartPositions[0].y + dy;
        this.activeStack.updateLayout();
      }
    }
  }

  private onPointerUp(e: PointerEvent) {
    if (this.draggingCards.length > 0) {
      if (this.draggingCards[0].element.classList.contains('dragging')) {
        this.draggingCards.forEach(c => {
          c.removeClass('dragging');
          (e.target as HTMLElement)?.releasePointerCapture?.(e.pointerId);
        });
        
        const dropTargets = this.stacks.filter(s => s !== this.activeStack);

        if (this.activeStack) {
          // Robust detection for sidebar drop (Decks area)
          const sidebar = this.container.querySelector('.sidebar')!;
          const sidebarRect = sidebar.getBoundingClientRect();
          
          if (e.clientX < sidebarRect.right) {
            this.moveToSidebar(this.activeStack);
            console.log("Stack merged to Decks area");
          } else {
            for (const target of dropTargets) {
              const dx = target.x - this.activeStack.x;
              const dy = target.y - this.activeStack.y;
              const dist = Math.sqrt(dx*dx + dy*dy);
              
              if (dist < 60 && target.layout === 'collapsed') {
                target.addCards(this.activeStack.cards);
                this.elevateCards(target.cards);
                this.removeStack(this.activeStack);
                break;
              }
            }
          }
        }
      } else {
        this.draggingCards.forEach(_c => {
          (e.target as HTMLElement)?.releasePointerCapture?.(e.pointerId);
        });
      }
    }

    this.draggingCards = [];
    this.activeStack = null;
  }

  private ensureInBounds(stack: Stack) {
    if (stack.cards.length === 0) return;
    
    const sidebar = this.container.querySelector('.sidebar')!;
    const sidebarWidth = sidebar.getBoundingClientRect().right;
    const padding = 20;
    
    let minX = stack.x;
    let maxX = stack.x;
    const cardWidth = 120;
    
    if (stack.layout === 'spread') {
        if (stack.cards.length < 21) {
            const radius = 380;
            const fanTotal = stack.cards[0].fanTotal || stack.cards.length;
            const anglePerCard = Math.min(10, 85 / fanTotal);
            const maxAngle = ((fanTotal - 1) * anglePerCard) / 2;
            const maxOx = radius * Math.sin(maxAngle * Math.PI / 180);
            minX = stack.x - maxOx;
            maxX = stack.x + maxOx + cardWidth;
        } else {
            maxX = stack.x + (stack.cards.length * 40) + cardWidth;
        }
    } else {
        maxX = stack.x + cardWidth;
    }

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    if (maxX > viewportWidth - padding) {
        stack.x -= (maxX - (viewportWidth - padding));
    }
    if (minX < sidebarWidth + padding) {
        stack.x += (sidebarWidth + padding - minX);
    }
    
    if (stack.y < padding) stack.y = padding;
    if (stack.y > viewportHeight - 200) stack.y = viewportHeight - 200;

    stack.updateLayout();
  }

  private onDoubleClick(e: MouseEvent) {
    const cardEl = (e.target as HTMLElement).closest('.card') as HTMLElement;
    if (!cardEl) return;
    
    const cardId = cardEl.dataset.id;
    const stack = this.stacks.find(s => s.cards.some(c => c.data.id === cardId));
    if (!stack) return;
    
    const card = stack.cards.find(c => c.data.id === cardId);
    if (card) {
      card.flip();
      stack.updateLayout(); 
      this.elevateCards([card]);
    }
  }

  private onContextMenu(e: MouseEvent) {
    e.preventDefault();
    this.closeContextMenu();

    const cardEl = (e.target as HTMLElement).closest('.card') as HTMLElement;
    if (!cardEl) return;

    const cardId = cardEl.dataset.id;
    const stack = this.stacks.find(s => s.cards.some(c => c.data.id === cardId));
    
    if (stack) {
      this.showContextMenu(e.clientX, e.clientY, stack);
    }
  }

  private showContextMenu(x: number, y: number, stack: Stack) {
    const menu = document.createElement('div');
    menu.className = 'context-menu';

    const addBtn = (text: string, onClick: () => void, hasArrow = false) => {
      const btn = document.createElement('button');
      btn.innerHTML = `<span>${text}</span>${hasArrow ? '<span class="arrow">▶</span>' : ''}`;
      btn.onclick = (e) => { 
        e.stopPropagation();
        onClick(); 
        if (!hasArrow) this.closeContextMenu(); 
      };
      menu.appendChild(btn);
      return btn;
    };

    const addHeader = (text: string) => {
      const header = document.createElement('div');
      header.className = 'submenu-header';
      header.innerText = text;
      menu.appendChild(header);
    };

    const createSubmenu = (parentBtn: HTMLButtonElement, options: {text: string, onClick: () => void}[]) => {
      parentBtn.onmouseenter = () => {
        // Remove existing submenus
        const existingSub = menu.querySelector('.submenu');
        if (existingSub) existingSub.remove();

        const sub = document.createElement('div');
        sub.className = 'context-menu submenu';
        sub.style.position = 'absolute';
        sub.style.left = '100%';
        sub.style.top = `${parentBtn.offsetTop}px`;

        options.forEach(opt => {
          const btn = document.createElement('button');
          btn.innerText = opt.text;
          btn.onclick = () => { opt.onClick(); this.closeContextMenu(); };
          sub.appendChild(btn);
        });

        menu.appendChild(sub);
      };
    };

    if (stack.cards.length > 1) {
      addHeader("Stack Actions");
      addBtn("Flip Top Card", () => {
        stack.flipTopCard();
        this.elevateCards([stack.cards[stack.cards.length - 1]]);
      });
      addBtn("Flip Entire Stack", () => {
        stack.flipStack();
        this.elevateCards(stack.cards);
      });
      addBtn("Take Top Card", () => {
        const topCard = stack.removeTopCard();
        if (topCard) {
          const newStack = new Stack("top_peel", stack.x + 30, stack.y + 30);
          newStack.addCard(topCard);
          this.addStack(newStack);
          this.elevateCards(newStack.cards);
        }
      });
      addBtn("Shuffle Stack", () => {
        stack.shuffle();
        this.elevateCards(stack.cards);
      });

      addHeader("Split Stack");
      const splitEqualBtn = addBtn("Split (Equal)", () => {}, true);
      createSubmenu(splitEqualBtn, [2, 3, 4, 5, 6].map(p => ({
        text: `${p} Parts`,
        onClick: () => {
          const newStacks = stack.splitInto(p, 'equal');
          newStacks.forEach(s => { this.addStack(s); this.elevateCards(s.cards); });
        }
      })));

      const splitRandomBtn = addBtn("Split (Random)", () => {}, true);
      createSubmenu(splitRandomBtn, [2, 3, 4, 5, 6].map(p => ({
        text: `${p} Parts`,
        onClick: () => {
          const newStacks = stack.splitInto(p, 'random');
          newStacks.forEach(s => { this.addStack(s); this.elevateCards(s.cards); });
        }
      })));

      // New: Split mixed stack back into original decks
      const uniqueDecks = [...new Set(stack.cards.map(c => c.data.deckId))];
      if (uniqueDecks.length > 1) {
        addBtn("Split by Original Decks", () => {
          uniqueDecks.forEach((deckId, index) => {
            const deckCards = stack.cards.filter(c => c.data.deckId === deckId);
            deckCards.forEach(c => stack.removeCard(c));
            const newStack = new Stack(`split_${deckId}_${Date.now()}`, stack.x + index * 40, stack.y + index * 40);
            newStack.addCards(deckCards);
            this.addStack(newStack);
            this.elevateCards(newStack.cards);
          });
          if (stack.cards.length === 0) this.removeStack(stack);
        });
      }
      
      addHeader("Layout");
      if (stack.layout === 'collapsed') {
        addBtn("Spread Stack", () => {
          stack.spread();
          this.ensureInBounds(stack);
        });
      } else {
        addBtn("Gather This Stack", () => {
          stack.gather();
          this.elevateCards(stack.cards);
        });
      }
    } else {
      addHeader("Card Actions");
      addBtn("Flip Card", () => {
        stack.cards[0].flip();
        stack.updateLayout();
      });
    }

    addHeader("Gather Actions");
    addBtn("Gather ALL Cards Here", () => {
      const others = this.stacks.filter(s => s !== stack);
      others.forEach(s => {
        stack.addCards(s.cards);
        this.removeStack(s);
      });
      stack.gather();
      this.elevateCards(stack.cards);
      this.ensureInBounds(stack);
    });

    const firstCard = stack.cards[0];
    const targetDeckId = firstCard.data.deckId;
    addBtn(`Gather All '${targetDeckId.split('_')[0]}' Cards`, () => {
      this.stacks.forEach(s => {
        if (s === stack) return;
        const matchingCards = s.cards.filter(c => c.data.id && c.data.deckId === targetDeckId);
        matchingCards.forEach(c => s.removeCard(c));
        stack.addCards(matchingCards);
        if (s.cards.length === 0) this.removeStack(s);
      });
      stack.gather();
      this.elevateCards(stack.cards);
      this.ensureInBounds(stack);
    });

    document.body.appendChild(menu);
    this.contextMenu = menu;

    const menuRect = menu.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let posX = x;
    let posY = y;

    if (x + menuRect.width > viewportWidth) posX = x - menuRect.width;
    if (y + menuRect.height > viewportHeight) posY = y - menuRect.height;

    // Ensure it doesn't go off top or left
    if (posX < 0) posX = 10;
    if (posY < 0) posY = 10;

    menu.style.left = `${posX}px`;
    menu.style.top = `${posY}px`;
  }

  private closeContextMenu() {
    if (this.contextMenu && this.contextMenu.parentNode) {
      this.contextMenu.parentNode.removeChild(this.contextMenu);
      this.contextMenu = null;
    }
  }
}
