export const ITEM_EMOJIS = {
  tomato: '🍅', spinach: '🥬', chicken: '🍗', salmon: '🐟', beef: '🥩', eggs: '🥚', 
  milk: '🥛', cheese: '🧀', butter: '🧈', garlic: '🧄', onion: '🧅', avocado: '🥑', 
  lime: '🍋', lemon: '🍋', pasta: '🍝', rice: '🍚', bread: '🍞', pepper: '🫑',
  potato: '🥔', carrot: '🥕', mushroom: '🍄', bacon: '🥓', shrimp: '🍤', basil: '🌿',
  oil: '🫗', salt: '🧂', flour: '🌾', sugar: '🍬', yogurt: '🥛', honey: '🍯'
};

export function getItemEmoji(name) {
  if (!name) return '🛒';
  const lower = name.toLowerCase();
  for (const [key, value] of Object.entries(ITEM_EMOJIS)) {
    if (lower.includes(key)) {
      return value;
    }
  }
  return '🛒';
}
