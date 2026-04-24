import { Card } from './Card';

export type StackLayout = 'collapsed' | 'spread' | 'column';

export class Stack {
  public id: string;
  public cards: Card[] = [];
  public x: number;
  public y: number;
  public layout: StackLayout = 'collapsed';

  constructor(id: string, x: number, y: number) {
    this.id = id;
    this.x = x;
    this.y = y;
  }

  public addCard(card: Card) {
    this.cards.push(card);
    this.updateLayout();
  }

  public addCards(cards: Card[]) {
    this.cards.push(...cards);
    if (this.layout === 'spread') {
      // For spread, we might want to clear fan indices to recalc if adding
      this.cards.forEach(c => c.fanIndex = null);
    }
    this.updateLayout();
  }

  public removeCard(card: Card) {
    this.cards = this.cards.filter((c) => c !== card);
    this.updateLayout();
  }

  public removeTopCard(): Card | undefined {
    const c = this.cards.pop();
    if (c) this.updateLayout();
    return c;
  }

  public setPosition(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.updateLayout();
  }

  public updateLayout() {
    if (this.cards.length === 0) return;

    if (this.layout === 'collapsed') {
      this.cards.forEach((card, index) => {
        card.fanIndex = null;
        card.fanTotal = null;
        card.setPosition(this.x - index * 0.2, this.y - index * 0.2, 0);
        card.updateOverlay(1, 0);
      });
      
      const topCard = this.cards[this.cards.length - 1];
      let upCount = 0;
      this.cards.forEach(c => c.faceUp && upCount++);
      topCard.updateOverlay(this.cards.length, upCount);
    } else if (this.layout === 'spread') {
      if (this.cards.length < 21) {
        // FAN SPREAD - Professional tight spread
        const radius = 380;
        
        // Persistent fan logic
        const needsAssignment = this.cards.some(c => c.fanIndex === null);
        if (needsAssignment) {
          const total = this.cards.length;
          this.cards.forEach((c, i) => {
            c.fanIndex = i;
            c.fanTotal = total;
          });
        }

        const fanTotal = this.cards[0].fanTotal || this.cards.length;
        // Tightened angle for professional look
        const anglePerCard = Math.min(10, 85 / fanTotal); 
        const startAngle = -((fanTotal - 1) * anglePerCard) / 2;

        this.cards.forEach((card) => {
          const index = card.fanIndex ?? 0;
          const angleDeg = startAngle + index * anglePerCard;
          const angleRad = (angleDeg * Math.PI) / 180;
          
          const ox = radius * Math.sin(angleRad);
          const oy = radius * (1 - Math.cos(angleRad));
          
          card.setPosition(this.x + ox, this.y + oy, angleDeg);
          card.updateOverlay(1, 0);
        });
      } else {
        // LINEAR SPREAD
        const spreadWidth = 40; 
        this.cards.forEach((card, index) => {
          card.fanIndex = null;
          card.setPosition(this.x + index * spreadWidth, this.y, 0);
          card.updateOverlay(1, 0);
        });
      }
    } else if (this.layout === 'column') {
      this.cards.forEach((card, index) => {
        card.fanIndex = null;
        card.fanTotal = null;
        card.setPosition(this.x, this.y + index * 35, 0);
        card.updateOverlay(1, 0);
      });
    }
  }

  public shuffle() {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
    this.updateLayout();
  }

  public splitInto(parts: number, mode: 'equal' | 'random' = 'equal'): Stack[] {
    if (this.cards.length < parts) return [];
    
    const stacks: Stack[] = [];
    let countPerPart: number[] = [];
    
    if (mode === 'equal') {
      const base = Math.floor(this.cards.length / parts);
      let remainder = this.cards.length % parts;
      for (let i = 0; i < parts; i++) {
        countPerPart.push(base + (remainder > 0 ? 1 : 0));
        remainder--;
      }
    } else {
      // Random portions
      let remaining = this.cards.length;
      for (let i = 0; i < parts - 1; i++) {
        // At least 1 per stack
        const val = Math.floor(Math.random() * (remaining - (parts - i))) + 1;
        countPerPart.push(val);
        remaining -= val;
      }
      countPerPart.push(remaining);
    }

    // Actually slice the array
    for (let i = 1; i < parts; i++) {
      const sliceSize = countPerPart[i];
      const slice = this.cards.splice(this.cards.length - sliceSize, sliceSize);
      const newStack = new Stack(`${this.id}_p${i}_${Date.now()}`, this.x + i * 140, this.y);
      newStack.addCards(slice);
      stacks.push(newStack);
    }

    this.updateLayout();
    return stacks;
  }

  public spread() {
    this.layout = 'spread';
    this.cards.forEach(c => { c.fanIndex = null; c.fanTotal = null; });
    this.updateLayout();
  }

  public gather() {
    this.layout = 'collapsed';
    this.cards.forEach(c => { c.fanIndex = null; c.fanTotal = null; });
    this.updateLayout();
  }

  public flipStack() {
    this.cards.reverse();
    this.cards.forEach(c => c.setFaceUp(!c.faceUp));
    this.updateLayout();
  }

  public flipTopCard() {
    if (this.cards.length === 0) return;
    const topCard = this.cards[this.cards.length - 1];
    topCard.flip();
    this.updateLayout();
  }
}
