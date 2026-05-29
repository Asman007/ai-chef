// Smart Fridj - Application Engine

// Global State
let inventory = [];
let recipes = [];
let activeRecipe = null;
let currentFilter = 'all';
let scanActive = false;
let geminiApiKey = localStorage.getItem('smart_fridj_api_key') || '';

// Emojis for custom manual or detected ingredients
const ITEM_EMOJIS = {
  tomato: '🍅', spinach: '🥬', chicken: '🍗', salmon: '🐟', beef: '🥩', eggs: '🥚', 
  milk: '🥛', cheese: '🧀', butter: '🧈', garlic: '🧄', onion: '🧅', avocado: '🥑', 
  lime: '🍋', lemon: '🍋', pasta: '🍝', rice: '🍚', bread: '🍞', pepper: '🫑',
  potato: '🥔', carrot: '🥕', mushroom: '🍄', bacon: '🥓', shrimp: '🍤', basil: '🌿',
  oil: '🫗', salt: '🧂', flour: '🌾', sugar: '🍬', yogurt: '🥛', honey: '🍯'
};

// Preset local library of Gourmet Recipes
const LOCAL_RECIPES = [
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
    title: 'Chef\'s Garlic Butter Sautéed Shrimp',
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

// Local Preset Groceries simulated bounding box data
const MOCK_SCAN_RESULTS = {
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

// --- DOM References ---
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const scannerView = document.getElementById('scanner-view');
const scannerImg = document.getElementById('scanner-img');
const scannerLaser = document.getElementById('scanner-laser');
const scannerGrid = document.getElementById('scanner-grid');
const scanLoadingIndicator = document.getElementById('scan-loading-indicator');
const recipeLoadingIndicator = document.getElementById('recipe-loading-indicator');

const openSettingsBtn = document.getElementById('open-settings-btn');
const closeSettingsBtn = document.getElementById('close-settings-btn');
const settingsDrawer = document.getElementById('settings-drawer');
const saveSettingsBtn = document.getElementById('save-settings-btn');
const resetSettingsBtn = document.getElementById('reset-settings-btn');
const geminiApiKeyInput = document.getElementById('gemini-api-key');
const apiStatusBadge = document.getElementById('api-status-badge');
const statusIndicator = document.getElementById('status-indicator');
const statusLabel = document.getElementById('status-label');

const inventoryList = document.getElementById('inventory-list');
const categoryFilters = document.getElementById('category-filters');
const clearInventoryBtn = document.getElementById('clear-inventory-btn');
const manualAddForm = document.getElementById('manual-add-form');

const statTotalItems = document.getElementById('stat-total-items');
const statCategories = document.getElementById('stat-categories');
const statRecipes = document.getElementById('stat-recipes');
const recipeDeck = document.getElementById('recipe-deck');

// Theatre Modal elements
const theatreOverlay = document.getElementById('theatre-overlay');
const theatreCloseBtn = document.getElementById('theatre-close-btn');
const theatreHeroImg = document.getElementById('theatre-hero-img');
const theatreRecipeTitle = document.getElementById('theatre-recipe-title');
const theatreRecipeTag = document.getElementById('theatre-recipe-tag');
const theatrePrepTime = document.getElementById('theatre-prep-time');
const theatreDifficulty = document.getElementById('theatre-difficulty');
const theatreCalories = document.getElementById('theatre-calories');
const theatreIngredientsList = document.getElementById('theatre-ingredients-list');
const theatreStepsList = document.getElementById('theatre-steps-list');
const voiceCoachPlayBtn = document.getElementById('voice-coach-play-btn');

// Timer elements
const timerDigits = document.getElementById('timer-digits');
const timerCtrlBtn = document.getElementById('timer-ctrl-btn');
let kitchenTimer = null;
let timerSeconds = 300; // 5 minutes default
let timerRunning = false;

// --- Initialize App ---
function init() {
  // Load inventory from local storage
  const storedInventory = localStorage.getItem('smart_fridj_inventory');
  if (storedInventory) {
    inventory = JSON.parse(storedInventory);
  } else {
    // Insert dynamic starter items
    inventory = [
      { name: 'tomato', qty: 3, category: 'produce' },
      { name: 'garlic', qty: 4, category: 'produce' },
      { name: 'pasta', qty: 1, category: 'pantry' }
    ];
    saveInventory();
  }

  recipes = [...LOCAL_RECIPES];

  updateApiStatusUI();
  renderInventory();
  renderRecipes();
  setupEventListeners();
}

// --- Event Listeners Setup ---
function setupEventListeners() {
  // Slide Drawer Toggle
  openSettingsBtn.addEventListener('click', () => settingsDrawer.classList.add('open'));
  closeSettingsBtn.addEventListener('click', () => settingsDrawer.classList.remove('open'));
  
  // Settings Actions
  saveSettingsBtn.addEventListener('click', () => {
    geminiApiKey = geminiApiKeyInput.value.trim();
    if (geminiApiKey) {
      localStorage.setItem('smart_fridj_api_key', geminiApiKey);
      showToast('Settings saved successfully!', 'emerald');
    } else {
      localStorage.removeItem('smart_fridj_api_key');
    }
    updateApiStatusUI();
    settingsDrawer.classList.remove('open');
  });

  resetSettingsBtn.addEventListener('click', () => {
    localStorage.removeItem('smart_fridj_api_key');
    geminiApiKey = '';
    geminiApiKeyInput.value = '';
    updateApiStatusUI();
    showToast('Custom key cleared.', 'rose');
    settingsDrawer.classList.remove('open');
  });

  // Dropzone file handling
  dropZone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => handleImageSelect(e.target.files[0]));

  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
  });

  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('dragover');
  });

  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) {
      handleImageSelect(e.dataTransfer.files[0]);
    }
  });

  // Inventory Filtering
  categoryFilters.addEventListener('click', (e) => {
    const chip = e.target.closest('.filter-chip');
    if (!chip) return;
    
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    currentFilter = chip.dataset.category;
    renderInventory();
  });

  // Clear Inventory
  clearInventoryBtn.addEventListener('click', () => {
    if (confirm('Clear all ingredients inside your Fridge?')) {
      inventory = [];
      saveInventory();
      renderInventory();
      renderRecipes();
      showToast('Fridge emptied.', 'rose');
    }
  });

  // Manual Add Form
  manualAddForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('add-item-name');
    const qtyInput = document.getElementById('add-item-qty');
    const catInput = document.getElementById('add-item-category');

    const name = nameInput.value.trim().toLowerCase();
    const qty = parseInt(qtyInput.value) || 1;
    const category = catInput.value;

    if (!name) return;

    addOrIncrementItem(name, qty, category);
    
    // Reset form
    nameInput.value = '';
    qtyInput.value = '1';
    
    renderInventory();
    renderRecipes();
    showToast(`Added ${name}!`, 'emerald');
  });

  // Cooking Theatre Close
  theatreCloseBtn.addEventListener('click', closeCookingTheatre);
  
  // Voice Assist
  voiceCoachPlayBtn.addEventListener('click', toggleVoiceAssistant);

  // Timer Click Handles
  timerCtrlBtn.addEventListener('click', toggleKitchenTimer);
}

// --- Image Handling & AI Scan Engine ---
function handleImageSelect(file) {
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    // Show scanner container and hide dropzone
    dropZone.style.display = 'none';
    scannerView.style.display = 'block';
    scannerImg.src = e.target.result;
    
    // Clear previous bounding boxes
    document.querySelectorAll('.bounding-box').forEach(b => b.remove());
    
    // Run laser animation
    scannerLaser.style.display = 'block';
    scannerGrid.style.display = 'block';
    scanLoadingIndicator.style.display = 'flex';
    
    if (geminiApiKey) {
      // Execute Real Gemini Visual Analysis
      runRealGeminiScan(e.target.result.split(',')[1]);
    } else {
      // Execute Smart Simulated Scan
      runSimulatedScan(file.name);
    }
  };
  reader.readAsDataURL(file);
}

// Simulated visual intelligence scan
function runSimulatedScan(filename) {
  setTimeout(() => {
    // Determine items based on filename cues
    const nameLower = filename.toLowerCase();
    let detectKey = 'default';
    if (nameLower.includes('veg') || nameLower.includes('tomato') || nameLower.includes('salad')) {
      detectKey = 'vegetables';
    } else if (nameLower.includes('chicken') || nameLower.includes('meat')) {
      detectKey = 'protein';
    } else if (nameLower.includes('fish') || nameLower.includes('salmon') || nameLower.includes('sea')) {
      detectKey = 'seafood';
    } else if (nameLower.includes('bread') || nameLower.includes('toast') || nameLower.includes('bake') || nameLower.includes('loaf')) {
      detectKey = 'bakery';
    }
    
    const detectedItems = MOCK_SCAN_RESULTS[detectKey];
    
    // Render visual bounding boxes
    detectedItems.forEach((item, index) => {
      setTimeout(() => {
        createBoundingBox(item);
        addOrIncrementItem(item.name, 1, item.category);
        renderInventory();
        renderRecipes();
      }, (index + 1) * 600);
    });

    // Complete scan animations after drawing boxes
    setTimeout(() => {
      stopScanAnimations();
      showToast(`Scan complete! Detected ${detectedItems.length} groceries.`, 'emerald');
    }, (detectedItems.length + 1) * 600);

  }, 1500);
}

// Connect to Gemini 2.5 Flash developer API directly in browser
async function runRealGeminiScan(base64Image) {
  try {
    const prompt = `Analyze this grocery/fridge image. Identify all food ingredients present. 
    Output exactly in this JSON format structure:
    {
      "detected": [
        {"name": "ingredient_name_lowercase", "category": "produce|protein|dairy|pantry|other"}
      ]
    }
    Return ONLY clean JSON. Do not write markdown tags.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`, {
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
      throw new Error(`API error: ${response.statusText}`);
    }

    const data = await response.json();
    const resultText = data.candidates[0].content.parts[0].text;
    
    // Parse clean JSON containing food array
    const jsonStart = resultText.indexOf('{');
    const jsonEnd = resultText.lastIndexOf('}') + 1;
    const cleanJson = resultText.substring(jsonStart, jsonEnd);
    const parsedData = JSON.parse(cleanJson);
    
    if (parsedData && parsedData.detected) {
      // Loop over detected groceries and add them
      parsedData.detected.forEach((item, index) => {
        // Place mock boxes randomly on canvas for real results
        const mockBox = {
          name: item.name,
          category: item.category,
          x: Math.floor(Math.random() * 60) + 10,
          y: Math.floor(Math.random() * 60) + 10,
          w: 20,
          h: 20
        };
        setTimeout(() => {
          createBoundingBox(mockBox);
          addOrIncrementItem(item.name, 1, item.category);
          renderInventory();
          renderRecipes();
        }, (index + 1) * 450);
      });

      setTimeout(() => {
        stopScanAnimations();
        showToast(`AI Recognition completed!`, 'emerald');
      }, (parsedData.detected.length + 1) * 450);
      
      // Bonus: Trigger Gemini custom recipe synthesis!
      generateGeminiCustomRecipes();

    } else {
      throw new Error("Invalid response format");
    }

  } catch (error) {
    console.error("Gemini Visual Scanning Error:", error);
    showToast("Gemini scan failed. Falling back to local scanning engine.", "amber");
    runSimulatedScan("fallback_default.jpg");
  }
}

function generateGeminiCustomRecipes() {
  // If user has a real key, let's ask Gemini to produce custom recipes based on ingredients
  recipeLoadingIndicator.style.display = 'flex';
  
  const currentIngredients = inventory.map(i => i.name).join(', ');
  const prompt = `Act as a world-class gourmet chef. Create exactly 2 personalized gourmet recipes using some of these ingredients: [${currentIngredients}]. 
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

  fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }]
    })
  })
  .then(res => res.json())
  .then(data => {
    const text = data.candidates[0].content.parts[0].text;
    const jsonStart = text.indexOf('[');
    const jsonEnd = text.lastIndexOf(']') + 1;
    const parsedRecipes = JSON.parse(text.substring(jsonStart, jsonEnd));
    
    // Inject custom AI recipes into list
    recipes = [...parsedRecipes, ...LOCAL_RECIPES];
    renderRecipes();
    showToast("Gourmet AI chef has customized fresh recipes!", "emerald");
  })
  .catch(err => {
    console.warn("Chef synthesis fallback:", err);
  })
  .finally(() => {
    recipeLoadingIndicator.style.display = 'none';
  });
}

function createBoundingBox(item) {
  const box = document.createElement('div');
  box.className = 'bounding-box';
  box.style.left = `${item.x}%`;
  box.style.top = `${item.y}%`;
  box.style.width = `${item.w}%`;
  box.style.height = `${item.h}%`;
  box.setAttribute('data-label', `${getItemEmoji(item.name)} ${item.name}`);
  
  scannerView.appendChild(box);
  
  // Animate box presence
  setTimeout(() => {
    box.style.opacity = '1';
    box.style.transform = 'scale(1)';
  }, 50);
}

function stopScanAnimations() {
  scannerLaser.style.display = 'none';
  scannerGrid.style.display = 'none';
  scanLoadingIndicator.style.display = 'none';
  
  // Re-enable Dragzone click after scan
  setTimeout(() => {
    dropZone.style.display = 'flex';
    scannerView.style.display = 'none';
  }, 3500);
}

// --- Fridge Inventory Core Controls ---
function addOrIncrementItem(name, qty, category) {
  const existing = inventory.find(i => i.name === name);
  if (existing) {
    existing.qty += qty;
  } else {
    inventory.push({ name, qty, category });
  }
  saveInventory();
}

function updateItemQuantity(name, change) {
  const item = inventory.find(i => i.name === name);
  if (!item) return;

  item.qty += change;
  if (item.qty <= 0) {
    inventory = inventory.filter(i => i.name !== name);
  }
  saveInventory();
  renderInventory();
  renderRecipes();
}

function deleteItem(name) {
  inventory = inventory.filter(i => i.name !== name);
  saveInventory();
  renderInventory();
  renderRecipes();
}

function saveInventory() {
  localStorage.setItem('smart_fridj_inventory', JSON.stringify(inventory));
}

// Render inventory items grid
function renderInventory() {
  inventoryList.innerHTML = '';
  
  const filtered = currentFilter === 'all' 
    ? inventory 
    : inventory.filter(i => i.category === currentFilter);

  // Update summary badges
  statTotalItems.textContent = inventory.reduce((total, i) => total + i.qty, 0);
  const categoriesCount = new Set(inventory.map(i => i.category)).size;
  statCategories.textContent = categoriesCount;

  if (filtered.length === 0) {
    inventoryList.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 2rem 0; font-size: 0.85rem;">
        No items in this category. Use manual add or upload a visual grocery scan above!
      </div>
    `;
    return;
  }

  filtered.forEach(item => {
    const card = document.createElement('div');
    card.className = 'inventory-item';
    
    card.innerHTML = `
      <button class="item-delete-btn" onclick="deleteItem('${item.name}')">&times;</button>
      <div class="item-emoji">${getItemEmoji(item.name)}</div>
      <div class="item-details">
        <h4>${capitalize(item.name)}</h4>
        <p>${capitalize(item.category)}</p>
      </div>
      <div class="item-controls">
        <button class="qty-btn" onclick="updateItemQuantity('${item.name}', -1)">-</button>
        <span class="qty-val">${item.qty}</span>
        <button class="qty-btn" onclick="updateItemQuantity('${item.name}', 1)">+</button>
      </div>
    `;
    inventoryList.appendChild(card);
  });
}

// --- Recipe Suggestion Engine ---
function renderRecipes() {
  recipeDeck.innerHTML = '';
  
  // Score recipes by overlap with current inventory
  const scoredRecipes = recipes.map(recipe => {
    let ownedCount = 0;
    recipe.ingredients.forEach(reqIng => {
      // Find matching ingredients
      const owned = inventory.find(ownedIng => ownedIng.name.toLowerCase().includes(reqIng.name.toLowerCase()) || reqIng.name.toLowerCase().includes(ownedIng.name.toLowerCase()));
      if (owned) ownedCount++;
    });

    const matchPercent = Math.round((ownedCount / recipe.ingredients.length) * 100);
    return { ...recipe, matchPercent, ownedCount };
  });

  // Sort recipes by highest match percentage
  scoredRecipes.sort((a, b) => b.matchPercent - a.matchPercent);

  // Update matched recipes count in stat cards
  const activeMatches = scoredRecipes.filter(r => r.matchPercent > 0).length;
  statRecipes.textContent = activeMatches;

  if (scoredRecipes.length === 0) {
    recipeDeck.innerHTML = `<div style="text-align:center;color:var(--text-muted);padding:4rem 0;">No recipes suggested.</div>`;
    return;
  }

  scoredRecipes.forEach(recipe => {
    const card = document.createElement('div');
    card.className = 'recipe-card';
    card.addEventListener('click', () => openCookingTheatre(recipe));

    const ingListPreview = recipe.ingredients.map(i => `${getItemEmoji(i.name)} ${i.name}`).slice(0, 4).join(', ') + (recipe.ingredients.length > 4 ? '...' : '');

    card.innerHTML = `
      <img src="${recipe.image}" class="recipe-card-img" alt="${recipe.title}">
      <div class="recipe-card-content">
        <div>
          <div class="recipe-card-header">
            <h4 class="recipe-card-title">${recipe.title}</h4>
            <div class="match-gauge">
              🎯 ${recipe.matchPercent}% Match
            </div>
          </div>
          <span class="recipe-tag">${recipe.tag}</span>
        </div>
        <div>
          <div class="recipe-ingredients-preview">${ingListPreview}</div>
          <div class="recipe-meta-row" style="margin-top: 0.5rem; margin-bottom: 0;">
            <div class="recipe-meta-item">⏱️ ${recipe.prepTime}</div>
            <div class="recipe-meta-item">🔥 ${recipe.calories}</div>
            <div class="recipe-meta-item">⭐ ${recipe.difficulty}</div>
          </div>
        </div>
      </div>
    `;
    recipeDeck.appendChild(card);
  });
}

// --- Cooking Theatre Modal Panel ---
function openCookingTheatre(recipe) {
  activeRecipe = recipe;
  
  theatreHeroImg.src = recipe.image;
  theatreRecipeTitle.textContent = recipe.title;
  theatreRecipeTag.textContent = recipe.tag;
  theatrePrepTime.textContent = recipe.prepTime;
  theatreDifficulty.textContent = recipe.difficulty;
  theatreCalories.textContent = recipe.calories;

  // Render required items list indicating if owned
  theatreIngredientsList.innerHTML = '';
  recipe.ingredients.forEach(req => {
    const owned = inventory.find(i => i.name.toLowerCase().includes(req.name.toLowerCase()) || req.name.toLowerCase().includes(i.name.toLowerCase()));
    
    const div = document.createElement('div');
    div.className = `theatre-ingredient-item ${owned ? 'owned' : 'missing'}`;
    div.innerHTML = `
      <span>${getItemEmoji(req.name)} ${capitalize(req.name)}</span>
      <span style="font-weight:700;">${req.qty}</span>
    `;
    theatreIngredientsList.appendChild(div);
  });

  // Render preparation step timeline blocks
  theatreStepsList.innerHTML = '';
  recipe.steps.forEach((step, index) => {
    const div = document.createElement('div');
    div.className = `step-block ${index === 0 ? 'active' : ''}`;
    div.id = `step-block-${index}`;
    div.addEventListener('click', () => highlightActiveStep(index));
    
    div.innerHTML = `
      <div class="step-number">${index + 1}</div>
      <div class="step-content">
        <h5>Step ${index + 1}</h5>
        <p>${step}</p>
      </div>
    `;
    theatreStepsList.appendChild(div);
  });

  // Reset timer
  resetKitchenTimer();

  theatreOverlay.style.display = 'flex';
  setTimeout(() => {
    theatreOverlay.classList.add('open');
  }, 10);
}

function closeCookingTheatre() {
  // Cancel voice coach reading
  window.speechSynthesis.cancel();
  voiceCoachPlayBtn.textContent = 'Read Aloud';
  
  // Clear running timers
  clearInterval(kitchenTimer);
  timerRunning = false;
  
  theatreOverlay.classList.remove('open');
  setTimeout(() => {
    theatreOverlay.style.display = 'none';
  }, 300);
}

function highlightActiveStep(index) {
  document.querySelectorAll('.step-block').forEach(b => b.classList.remove('active'));
  const activeBlock = document.getElementById(`step-block-${index}`);
  if (activeBlock) {
    activeBlock.classList.add('active');
    activeBlock.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    
    // Stop voice coach if reading, and start reading the new selected step!
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      readStepAloud(index);
    }
  }
}

function readStepAloud(stepIndex) {
  if (!activeRecipe) return;
  const stepText = activeRecipe.steps[stepIndex];
  
  const utterance = new SpeechSynthesisUtterance(stepText);
  utterance.rate = 0.95;
  utterance.pitch = 1.0;
  
  utterance.onend = () => {
    voiceCoachPlayBtn.textContent = 'Read Aloud';
  };
  
  window.speechSynthesis.speak(utterance);
  voiceCoachPlayBtn.textContent = '⏸ Stop Coach';
}

function toggleVoiceAssistant() {
  if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    voiceCoachPlayBtn.textContent = 'Read Aloud';
  } else {
    // Find active step index
    const activeBlock = document.querySelector('.step-block.active');
    const index = activeBlock ? parseInt(activeBlock.id.replace('step-block-', '')) : 0;
    readStepAloud(index);
  }
}

// --- Kitchen Timer Controller ---
function toggleKitchenTimer() {
  if (timerRunning) {
    clearInterval(kitchenTimer);
    timerCtrlBtn.textContent = 'Start';
    timerRunning = false;
  } else {
    timerCtrlBtn.textContent = 'Pause';
    timerRunning = true;
    kitchenTimer = setInterval(() => {
      timerSeconds--;
      updateTimerDisplay();
      
      if (timerSeconds <= 0) {
        clearInterval(kitchenTimer);
        timerRunning = false;
        timerCtrlBtn.textContent = 'Reset';
        alert('⏲️ Cooking Timer complete! Check your food!');
      }
    }, 1000);
  }
}

function resetKitchenTimer() {
  clearInterval(kitchenTimer);
  timerSeconds = 300; // 5 min default
  timerRunning = false;
  timerCtrlBtn.textContent = 'Start';
  updateTimerDisplay();
}

function updateTimerDisplay() {
  const min = Math.floor(timerSeconds / 60);
  const sec = timerSeconds % 60;
  timerDigits.textContent = `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

// --- UI Utility Utilities ---
function updateApiStatusUI() {
  if (geminiApiKey) {
    statusIndicator.className = 'status-indicator connected';
    statusLabel.textContent = 'Gemini Visual AI Active';
    geminiApiKeyInput.value = geminiApiKey;
  } else {
    statusIndicator.className = 'status-indicator simulated';
    statusLabel.textContent = 'Smart Simulation Engine';
    geminiApiKeyInput.value = '';
  }
}

function getItemEmoji(name) {
  const lower = name.toLowerCase();
  for (const [key, value] of Object.entries(ITEM_EMOJIS)) {
    if (lower.includes(key)) return value;
  }
  return '🛒';
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Display modern visual Toast notifications
function showToast(message, color = 'emerald') {
  const toast = document.createElement('div');
  toast.style.position = 'fixed';
  toast.style.bottom = '2rem';
  toast.style.left = '50%';
  toast.style.transform = 'translateX(-50%) translateY(20px)';
  toast.style.background = color === 'emerald' ? 'rgba(16, 185, 129, 0.95)' : color === 'rose' ? 'rgba(244, 63, 94, 0.95)' : 'rgba(245, 158, 11, 0.95)';
  toast.style.backdropFilter = 'blur(10px)';
  toast.style.border = '1px solid rgba(255,255,255,0.15)';
  toast.style.color = '#fff';
  toast.style.padding = '0.75rem 1.5rem';
  toast.style.borderRadius = '99px';
  toast.style.zIndex = '9999';
  toast.style.fontFamily = 'var(--font-sans)';
  toast.style.fontSize = '0.85rem';
  toast.style.fontWeight = '600';
  toast.style.boxShadow = '0 10px 25px rgba(0,0,0,0.3)';
  toast.style.transition = 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
  toast.style.opacity = '0';
  
  toast.textContent = message;
  document.body.appendChild(toast);
  
  // Trigger entry animation
  setTimeout(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  }, 50);
  
  // Auto remove
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(20px)';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3500);
}

// Export functions to global window context for manual onclick callbacks in index.html
window.updateItemQuantity = updateItemQuantity;
window.deleteItem = deleteItem;

// Launch App
window.onload = init;
