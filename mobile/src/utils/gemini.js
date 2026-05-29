import { getItemEmoji } from './emojis';

// Preset local library of Gourmet Recipes for matching
export const LOCAL_RECIPES = [
  {
    id: 'pasta_tuscan',
    title: 'Rustic Tuscan Tomato Garlic Pasta',
    tag: 'Italian Classic',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=600&auto=format&fit=crop',
    prepTime: '20 min',
    difficulty: 'Easy',
    calories: '450 kcal',
    ingredients: [
      { name: 'pasta', qty: '200g' },
      { name: 'tomato', qty: '4 large' },
      { name: 'garlic', qty: '4 cloves' },
      { name: 'spinach', qty: '1 cup' },
      { name: 'cheese', qty: '50g' }
    ],
    steps: [
      'Bring a large pot of salted water to a boil, then cook the pasta according to package instructions.',
      'While the pasta cooks, finely slice the garlic and chop the fresh tomatoes into rustic chunks.',
      'Sauté the garlic in a splash of oil until fragrant and glowing golden, then add the chopped tomatoes.',
      'Toss in the fresh spinach and cook until wilted, then add the drained pasta directly into the sauce.',
      'Stir gently to combine, top with grated cheese, and serve hot.'
    ]
  },
  {
    id: 'salmon_avocado',
    title: 'Pan-Seared Citrus Salmon with Avocado Salad',
    tag: 'Gourmet Keto',
    image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?q=80&w=600&auto=format&fit=crop',
    prepTime: '25 min',
    difficulty: 'Medium',
    calories: '520 kcal',
    ingredients: [
      { name: 'salmon', qty: '2 fillets' },
      { name: 'avocado', qty: '1 whole' },
      { name: 'lime', qty: '1 whole' },
      { name: 'garlic', qty: '2 cloves' },
      { name: 'spinach', qty: '2 cups' }
    ],
    steps: [
      'Pat the salmon fillets dry with paper towels, then season with salt, pepper, and minced garlic.',
      'Heat oil in a heavy-bottomed skillet and sear the salmon skin-side down for 4-5 minutes until crispy.',
      'Flip the fillets and sear for an additional 3 minutes, squeezing fresh lime juice over the top.',
      'In a side bowl, dice the avocado and toss with spinach, lime zest, and a light splash of olive oil.',
      'Plate the hot seared salmon alongside the refreshing avocado salad and enjoy.'
    ]
  },
  {
    id: 'garlic_spinach_chicken',
    title: 'Garlic Butter Spinach Chicken Sauté',
    tag: 'High Protein',
    image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?q=80&w=600&auto=format&fit=crop',
    prepTime: '30 min',
    difficulty: 'Easy',
    calories: '480 kcal',
    ingredients: [
      { name: 'chicken', qty: '300g' },
      { name: 'butter', qty: '2 tbsp' },
      { name: 'garlic', qty: '4 cloves' },
      { name: 'spinach', qty: '2 cups' },
      { name: 'cheese', qty: '50g' }
    ],
    steps: [
      'Slice the chicken breasts into bite-sized strips and season lightly with salt and pepper.',
      'Melt the butter in a pan over medium heat, adding the chicken strips and sautéing until gold.',
      'Toss in the finely minced garlic, sautéing for 2 minutes until incredibly fragrant.',
      'Add the spinach leaves, stirring until they fully collapse and wrap the golden chicken.',
      'Top with a sprinkle of grated cheese, let it melt slightly, and serve immediately.'
    ]
  },
  {
    id: 'eggs_avocado_toast',
    title: 'Avocado Toast with Crispy Fried Eggs',
    tag: 'Quick Breakfast',
    image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=600&auto=format&fit=crop',
    prepTime: '10 min',
    difficulty: 'Easy',
    calories: '380 kcal',
    ingredients: [
      { name: 'bread', qty: '2 slices' },
      { name: 'avocado', qty: '1 whole' },
      { name: 'eggs', qty: '2 large' },
      { name: 'lime', qty: '1/2' }
    ],
    steps: [
      'Toast your slices of rustic bread until perfectly golden and crisp.',
      'In a bowl, mash the ripe avocado with a fork, squeezing in lime juice, salt, and pepper.',
      'Spread the seasoned mashed avocado evenly over the warm toasted slices.',
      'Fry the eggs in a pan until the whites are set but the yolks remain beautifully runny.',
      'Carefully place the fried eggs on top of the avocado toast and finish with cracked pepper.'
    ]
  },
  {
    id: 'garlic_butter_shrimp',
    title: "Chef's Garlic Butter Sautéed Shrimp",
    tag: 'Gourmet Seafood',
    image: 'https://images.unsplash.com/photo-1559737633-83e86244a30b?q=80&w=600&auto=format&fit=crop',
    prepTime: '15 min',
    difficulty: 'Easy',
    calories: '310 kcal',
    ingredients: [
      { name: 'shrimp', qty: '250g' },
      { name: 'butter', qty: '2 tbsp' },
      { name: 'garlic', qty: '5 cloves' },
      { name: 'lime', qty: '1 whole' },
      { name: 'basil', qty: 'a handful' }
    ],
    steps: [
      'Ensure shrimp is peeled and dried thoroughly for a premium golden sear.',
      'Melt butter in a hot skillet, tossing in minced garlic for 1 minute until fragrant.',
      'Add shrimp in a single layer and sear for 2 minutes on each side until fully pink and curled.',
      'Deglaze the pan with freshly squeezed lime juice, letting the sauce thicken slightly.',
      'Garnish with torn fresh basil leaves and serve hot with crusty bread.'
    ]
  }
];

export const MOCK_SCAN_RESULTS = {
  vegetables: [
    { name: 'tomato', category: 'produce', x: 10, y: 15, w: 25, h: 25 },
    { name: 'garlic', category: 'produce', x: 45, y: 30, w: 15, h: 15 },
    { name: 'spinach', category: 'produce', x: 65, y: 10, w: 30, h: 35 }
  ],
  protein: [
    { name: 'chicken', category: 'protein', x: 15, y: 20, w: 40, h: 40 },
    { name: 'garlic', category: 'produce', x: 60, y: 40, w: 15, h: 15 },
    { name: 'butter', category: 'pantry', x: 80, y: 25, w: 15, h: 20 }
  ],
  seafood: [
    { name: 'salmon', category: 'protein', x: 10, y: 10, w: 50, h: 40 },
    { name: 'avocado', category: 'produce', x: 65, y: 35, w: 20, h: 25 },
    { name: 'lime', category: 'produce', x: 80, y: 15, w: 12, h: 15 }
  ],
  bakery: [
    { name: 'bread', category: 'pantry', x: 15, y: 15, w: 50, h: 40 },
    { name: 'butter', category: 'pantry', x: 70, y: 35, w: 15, h: 20 },
    { name: 'eggs', category: 'protein', x: 70, y: 10, w: 20, h: 20 }
  ],
  default: [
    { name: 'eggs', category: 'protein', x: 10, y: 25, w: 30, h: 25 },
    { name: 'milk', category: 'dairy', x: 45, y: 10, w: 20, h: 50 },
    { name: 'cheese', category: 'dairy', x: 70, y: 30, w: 25, h: 25 }
  ]
};

// Simulation engine generator
export function getSimulatedScan(filename) {
  const nameLower = (filename || 'default.jpg').toLowerCase();
  let key = 'default';
  if (nameLower.includes('veg') || nameLower.includes('tomato') || nameLower.includes('salad')) {
    key = 'vegetables';
  } else if (nameLower.includes('chicken') || nameLower.includes('meat')) {
    key = 'protein';
  } else if (nameLower.includes('fish') || nameLower.includes('salmon') || nameLower.includes('sea')) {
    key = 'seafood';
  } else if (nameLower.includes('bread') || nameLower.includes('toast') || nameLower.includes('bake') || nameLower.includes('loaf')) {
    key = 'bakery';
  }
  return MOCK_SCAN_RESULTS[key];
}

// Live Gemini API scanning and recipe generation integration
export async function runGeminiScan(base64Image, apiKey) {
  try {
    const prompt = `Analyze this grocery/fridge image. Identify all food ingredients present. 
    Output exactly in this JSON format structure:
    {
      "detected": [
        {"name": "ingredient_name_lowercase", "category": "produce|protein|dairy|pantry|other"}
      ]
    }
    Return ONLY clean JSON. Do not write markdown tags.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: "image/jpeg",
                  data: base64Image
                }
              }
            ]
          }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API returned status: ${response.status}`);
    }

    const data = await response.json();
    const resultText = data.candidates[0].content.parts[0].text;
    const jsonStart = resultText.indexOf('{');
    const jsonEnd = resultText.lastIndexOf('}') + 1;
    const parsed = JSON.parse(resultText.substring(jsonStart, jsonEnd));
    
    return parsed.detected.map(item => ({
      name: item.name,
      category: item.category,
      x: Math.floor(Math.random() * 60) + 10,
      y: Math.floor(Math.random() * 60) + 10,
      w: 20,
      h: 20
    }));
  } catch (error) {
    console.error("Gemini Scanning Error:", error);
    throw error;
  }
}

export async function generateGeminiRecipes(inventoryList, apiKey, userProfile = null) {
  try {
    const currentIngredients = inventoryList.map(i => i.name).join(', ');
    const skillLevel = userProfile?.skill || 'Home Cook';
    const dietPref = userProfile?.diet || 'None';
    
    const prompt = `Act as a world-class gourmet chef. Create exactly 2 personalized gourmet recipes using some of these ingredients: [${currentIngredients}].
    The user has a cooking skill level of "${skillLevel}" and follows a "${dietPref}" diet (restrict recipes to match this diet perfectly).
    Output exactly as a JSON array matching this schema:
    [
      {
        "id": "gemini_recipe_1",
        "title": "Gourmet Recipe Title",
        "tag": "Gourmet Accent",
        "image": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop",
        "prepTime": "25 min",
        "difficulty": "Easy",
        "calories": "410 kcal",
        "ingredients": [
          {"name": "ingredient_name_lowercase", "qty": "quantity measurement"}
        ],
        "steps": [
          "First complete cooking step instruction",
          "Second cooking instruction"
        ]
      }
    ]
    Return ONLY the clean JSON array. Do not wrap in markdown or backticks.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini Recipes synthesis failed`);
    }

    const data = await response.json();
    const text = data.candidates[0].content.parts[0].text;
    const jsonStart = text.indexOf('[');
    const jsonEnd = text.lastIndexOf(']') + 1;
    return JSON.parse(text.substring(jsonStart, jsonEnd));
  } catch (error) {
    console.error("Gemini Recipe Synthesis Error:", error);
    throw error;
  }
}
