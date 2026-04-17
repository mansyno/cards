import type { CardData } from '../utils/Deck';

export class Card {
  public data: CardData;
  public element: HTMLElement;
  public x: number = 0;
  public y: number = 0;
  public faceUp: boolean = false;
  public fanIndex: number | null = null;
  public fanTotal: number | null = null;
  private suitSymbols: Record<string, string> = {
    spades: '♠',
    hearts: '♥',
    clubs: '♣',
    diamonds: '♦',
  };

  constructor(data: CardData) {
    this.data = data;
    this.element = this.createElement();
    this.setPosition(0, 0);
  }

  private createElement(): HTMLElement {
    const el = document.createElement('div');
    el.classList.add('card');
    el.dataset.id = this.data.id;
    
    // Add color class
    if (this.data.isJoker) {
      el.classList.add('suit-black'); 
    } else {
      el.classList.add(this.data.isRed ? 'suit-red' : 'suit-black');
    }

    el.innerHTML = `
      <div class="card-inner">
        <div class="card-back" style="background: ${this.data.backColor}">
          <div class="stack-overlay" id="overlay-back-${this.data.id}">
            <span class="count-display"></span>
          </div>
          <div class="design-marker">${this.data.design.charAt(0).toUpperCase()}</div>
        </div>
        <div class="card-face">
          <div class="identity-tab" style="background: ${this.data.backColor}"></div>
          <div class="identity-tab bottom" style="background: ${this.data.backColor}"></div>
          <div class="stack-overlay" id="overlay-face-${this.data.id}">
            <span class="count-display"></span>
          </div>
          ${this.generateFaceHTML()}
        </div>
      </div>
    `;

    return el;
  }

  private generateFaceHTML(): string {
    if (this.data.isJoker) {
      return `
        <div class="joker-face">
          <div class="star">★</div>
          <div>JOKER</div>
          <div class="star">★</div>
        </div>
      `;
    }

    const suitSymbol = this.suitSymbols[this.data.suit];
    
    return `
      <div class="card-top">
        <div class="rank">${this.data.rank}</div>
        <div class="suit">${suitSymbol}</div>
      </div>
      <div class="card-center">
        ${suitSymbol}
      </div>
      <div class="card-bottom">
        <div class="rank">${this.data.rank}</div>
        <div class="suit">${suitSymbol}</div>
      </div>
    `;
  }

  public setPosition(x: number, y: number, rotation: number = 0) {
    this.x = x;
    this.y = y;
    // Update transform to include rotation for fan spreads
    this.element.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rotation}deg)`;
  }

  public setZIndex(z: number) {
    this.element.style.zIndex = z.toString();
  }

  public flip() {
    this.faceUp = !this.faceUp;
    if (this.faceUp) {
      this.element.classList.add('flipped');
    } else {
      this.element.classList.remove('flipped');
    }
  }

  public setFaceUp(faceUp: boolean) {
    this.faceUp = faceUp;
    if (faceUp) {
      this.element.classList.add('flipped');
    } else {
      this.element.classList.remove('flipped');
    }
  }

  public addClass(className: string) {
    this.element.classList.add(className);
  }

  public removeClass(className: string) {
    this.element.classList.remove(className);
  }

  public updateOverlay(total: number, up: number) {
    const overlays = this.element.querySelectorAll('.stack-overlay') as NodeListOf<HTMLElement>;
    if (total > 1) {
      overlays.forEach(overlay => {
        overlay.classList.add('visible');
        overlay.querySelector('.count-display')!.textContent = `${total} / ${up}`;
        // Match deck color
        overlay.style.background = this.data.backColor;
        overlay.style.border = '1px solid rgba(255,255,255,0.4)';
      });
    } else {
      overlays.forEach(overlay => {
        overlay.classList.remove('visible');
      });
    }
  }
}
