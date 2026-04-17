export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades' | 'joker';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | '*';

export interface CardData {
  id: string;
  deckId: string;
  design: 'classic' | 'modern' | 'royal';
  backColor: string;
  suit: Suit;
  rank: Rank;
  isRed: boolean;
  isJoker: boolean;
}

export class DeckFactory {
  static createStandardDeck(deckId: string, index: number = 0): CardData[] {
    const designs: {design: 'classic' | 'modern' | 'royal', color: string}[] = [
      { design: 'classic', color: 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)' }, // Dark Blue
      { design: 'modern', color: 'linear-gradient(135deg, #7b4397, #dc2430)' },       // Red/Purple
      { design: 'royal', color: 'linear-gradient(135deg, #1d976c, #93f9b9)' },        // Green
    ];

    const currentDesign = designs[index % designs.length];
    
    const suits: { name: Suit; isRed: boolean }[] = [
      { name: 'spades', isRed: false },
      { name: 'hearts', isRed: true },
      { name: 'clubs', isRed: false },
      { name: 'diamonds', isRed: true },
    ];
    const ranks: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

    const deck: CardData[] = [];
    let idCounter = 0;

    for (const suit of suits) {
      for (const rank of ranks) {
        deck.push({
          id: `${deckId}_card_${idCounter++}`,
          deckId: deckId,
          design: currentDesign.design,
          backColor: currentDesign.color,
          suit: suit.name,
          rank: rank,
          isRed: suit.isRed,
          isJoker: false,
        });
      }
    }

    deck.push({
      id: `${deckId}_card_${idCounter++}`,
      deckId: deckId,
      design: currentDesign.design,
      backColor: currentDesign.color,
      suit: 'joker',
      rank: '*',
      isRed: false,
      isJoker: true,
    });

    return deck;
  }
}
