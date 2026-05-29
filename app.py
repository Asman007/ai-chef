import streamlit as st
import json
import random
import time
from PIL import Image
import google.generativeai as genai

# --- Page Setup & Configurations ---
st.set_page_config(
    page_title="Smart Fridj - Visual Grocery Scanner & AI Recipe Chef",
    page_icon="🍳",
    layout="wide",
    initial_sidebar_state="expanded"
)

# --- Custom Premium Glassmorphic Theme CSS Injection ---
st.markdown("""
<style>
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

    /* Global settings */
    .stApp {
        background-color: #080b11;
        background-image: 
            radial-gradient(circle at 10% 20%, rgba(59, 130, 246, 0.08) 0%, transparent 40%),
            radial-gradient(circle at 90% 80%, rgba(16, 185, 129, 0.08) 0%, transparent 45%);
        font-family: 'Plus Jakarta Sans', sans-serif;
        color: #f8fafc;
    }
    
    h1, h2, h3, h4 {
        font-family: 'Outfit', sans-serif !important;
        font-weight: 700 !important;
    }
    
    /* Glassmorphic Container Cards */
    .glass-card {
        background: rgba(15, 23, 42, 0.45);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 20px;
        padding: 1.5rem;
        margin-bottom: 1.5rem;
        transition: all 0.3s ease;
    }
    
    .glass-card:hover {
        background: rgba(30, 41, 59, 0.6);
        border-color: rgba(255, 255, 255, 0.15);
        box-shadow: 0 12px 30px -10px rgba(0, 0, 0, 0.5);
    }
    
    /* Neon Badges & Tags */
    .brand-glow {
        background: linear-gradient(135deg, #10b981, #3b82f6);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        font-family: 'Outfit', sans-serif;
        font-weight: 800;
    }
    
    .recipe-tag {
        font-size: 0.65rem;
        font-weight: 700;
        text-transform: uppercase;
        background: rgba(59, 130, 246, 0.15);
        color: #3b82f6;
        padding: 0.2rem 0.6rem;
        border-radius: 6px;
        letter-spacing: 0.5px;
        display: inline-block;
        margin-bottom: 0.5rem;
    }
    
    .match-gauge {
        background: rgba(16, 185, 129, 0.15);
        border: 1px solid rgba(16, 185, 129, 0.3);
        color: #10b981;
        padding: 0.25rem 0.6rem;
        border-radius: 8px;
        font-size: 0.75rem;
        font-weight: 700;
        font-family: 'Outfit', sans-serif;
        display: inline-block;
    }

    /* Streamlit overrides */
    .stButton>button {
        background: linear-gradient(135deg, #10b981, #059669) !important;
        color: white !important;
        border: none !important;
        border-radius: 12px !important;
        font-weight: 600 !important;
        padding: 0.5rem 1.2rem !important;
        box-shadow: 0 4px 15px rgba(16, 185, 129, 0.3) !important;
        transition: all 0.2s ease !important;
    }
    .stButton>button:hover {
        transform: translateY(-2px) !important;
        box-shadow: 0 6px 20px rgba(16, 185, 129, 0.5) !important;
    }
    
    /* Sidebar styling */
    section[data-testid="stSidebar"] {
        background-color: #0b0f19 !important;
        border-right: 1px solid rgba(255, 255, 255, 0.08) !important;
    }
    
    /* Custom Inventory Item Blocks */
    .inventory-chip {
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.06);
        border-radius: 12px;
        padding: 0.6rem 0.8rem;
        margin-bottom: 0.5rem;
    }
    
    /* Scanner Scanning Animation Laser Effect */
    @keyframes laserScan {
        0% { top: 0%; }
        50% { top: 100%; }
        100% { top: 0%; }
    }
</style>
""", unsafe_allow_html=True)

# --- Preset Data ---
ITEM_EMOJIS = {
    'tomato': '🍅', 'spinach': '🥬', 'chicken': '🍗', 'salmon': '🐟', 'beef': '🥩', 'eggs': '🥚', 
    'milk': '🥛', 'cheese': '🧀', 'butter': '🧈', 'garlic': '🧄', 'onion': '🧅', 'avocado': '🥑', 
    'lime': '🍋', 'lemon': '🍋', 'pasta': '🍝', 'rice': '🍚', 'bread': '🍞', 'pepper': '🫑',
    'potato': '🥔', 'carrot': '🥕', 'mushroom': '🍄', 'bacon': '🥓', 'shrimp': '🍤', 'basil': '🌿',
    'oil': '🫗', 'salt': '🧂', 'flour': '🌾', 'sugar': '🍬', 'yogurt': '🥛', 'honey': '🍯'
}

LOCAL_RECIPES = [
    {
        'id': 'pasta_tuscan',
        'title': 'Rustic Tuscan Tomato Garlic Pasta',
        'tag': 'Italian Classic',
        'image': 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=600&auto=format&fit=crop',
        'prepTime': '20 min',
        'difficulty': 'Easy',
        'calories': '450 kcal',
        'ingredients': [
            {'name': 'pasta', 'qty': '200g'},
            {'name': 'tomato', 'qty': '4 large'},
            {'name': 'garlic', 'qty': '4 cloves'},
            {'name': 'spinach', 'qty': '1 cup'},
            {'name': 'cheese', 'qty': '50g'}
        ],
        'steps': [
            'Bring a large pot of salted water to a boil, then cook the pasta according to package instructions.',
            'While the pasta cooks, finely slice the garlic and chop the fresh tomatoes into rustic chunks.',
            'Sauté the garlic in a splash of oil until fragrant and glowing golden, then add the chopped tomatoes.',
            'Toss in the fresh spinach and cook until wilted, then add the drained pasta directly into the sauce.',
            'Stir gently to combine, top with grated cheese, and serve hot.'
        ]
    },
    {
        'id': 'salmon_avocado',
        'title': 'Pan-Seared Citrus Salmon with Avocado Salad',
        'tag': 'Gourmet Keto',
        'image': 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?q=80&w=600&auto=format&fit=crop',
        'prepTime': '25 min',
        'difficulty': 'Medium',
        'calories': '520 kcal',
        'ingredients': [
            {'name': 'salmon', 'qty': '2 fillets'},
            {'name': 'avocado', 'qty': '1 whole'},
            {'name': 'lime', 'qty': '1 whole'},
            {'name': 'garlic', 'qty': '2 cloves'},
            {'name': 'spinach', 'qty': '2 cups'}
        ],
        'steps': [
            'Pat the salmon fillets dry with paper towels, then season with salt, pepper, and minced garlic.',
            'Heat oil in a heavy-bottomed skillet and sear the salmon skin-side down for 4-5 minutes until crispy.',
            'Flip the fillets and sear for an additional 3 minutes, squeezing fresh lime juice over the top.',
            'In a side bowl, dice the avocado and toss with spinach, lime zest, and a light splash of olive oil.',
            'Plate the hot seared salmon alongside the refreshing avocado salad and enjoy.'
        ]
    },
    {
        'id': 'garlic_spinach_chicken',
        'title': 'Garlic Butter Spinach Chicken Sauté',
        'tag': 'High Protein',
        'image': 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?q=80&w=600&auto=format&fit=crop',
        'prepTime': '30 min',
        'difficulty': 'Easy',
        'calories': '480 kcal',
        'ingredients': [
            {'name': 'chicken', 'qty': '300g'},
            {'name': 'butter', 'qty': '2 tbsp'},
            {'name': 'garlic', 'qty': '4 cloves'},
            {'name': 'spinach', 'qty': '2 cups'},
            {'name': 'cheese', 'qty': '50g'}
        ],
        'steps': [
            'Slice the chicken breasts into bite-sized strips and season lightly with salt and pepper.',
            'Melt the butter in a pan over medium heat, adding the chicken strips and sautéing until gold.',
            'Toss in the finely minced garlic, sautéing for 2 minutes until incredibly fragrant.',
            'Add the spinach leaves, stirring until they fully collapse and wrap the golden chicken.',
            'Top with a sprinkle of grated cheese, let it melt slightly, and serve immediately.'
        ]
    },
    {
        'id': 'eggs_avocado_toast',
        'title': 'Avocado Toast with Crispy Fried Eggs',
        'tag': 'Quick Breakfast',
        'image': 'https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=600&auto=format&fit=crop',
        'prepTime': '10 min',
        'difficulty': 'Easy',
        'calories': '380 kcal',
        'ingredients': [
            {'name': 'bread', 'qty': '2 slices'},
            {'name': 'avocado', 'qty': '1 whole'},
            {'name': 'eggs', 'qty': '2 large'},
            {'name': 'lime', 'qty': '1/2'}
        ],
        'steps': [
            'Toast your slices of rustic bread until perfectly golden and crisp.',
            'In a bowl, mash the ripe avocado with a fork, squeezing in lime juice, salt, and pepper.',
            'Spread the seasoned mashed avocado evenly over the warm toasted slices.',
            'Fry the eggs in a pan until the whites are set but the yolks remain beautifully runny.',
            'Carefully place the fried eggs on top of the avocado toast and finish with cracked pepper.'
        ]
    }
]

MOCK_SCAN_ITEMS = {
    'vegetables': [
        {'name': 'tomato', 'category': 'produce'},
        {'name': 'garlic', 'category': 'produce'},
        {'name': 'spinach', 'category': 'produce'}
    ],
    'protein': [
        {'name': 'chicken', 'category': 'protein'},
        {'name': 'garlic', 'category': 'produce'},
        {'name': 'butter', 'category': 'pantry'}
    ],
    'seafood': [
        {'name': 'salmon', 'category': 'protein'},
        {'name': 'avocado', 'category': 'produce'},
        {'name': 'lime', 'category': 'produce'}
    ],
    'bakery': [
        {'name': 'bread', 'category': 'pantry'},
        {'name': 'butter', 'category': 'pantry'},
        {'name': 'eggs', 'category': 'protein'}
    ],
    'default': [
        {'name': 'eggs', 'category': 'protein'},
        {'name': 'milk', 'category': 'dairy'},
        {'name': 'cheese', 'category': 'dairy'}
    ]
}

# --- Session State Managers ---
if 'inventory' not in st.session_state:
    from datetime import datetime
    now_str = datetime.now().strftime("%b %d, %Y")
    st.session_state.inventory = [
        {'name': 'tomato', 'qty': 3, 'category': 'produce', 'added_on': now_str},
        {'name': 'garlic', 'qty': 4, 'category': 'produce', 'added_on': now_str},
        {'name': 'pasta', 'qty': 1, 'category': 'pantry', 'added_on': now_str}
    ]

if 'custom_recipes' not in st.session_state:
    st.session_state.custom_recipes = []

if 'active_recipe' not in st.session_state:
    st.session_state.active_recipe = None

if 'scan_history' not in st.session_state:
    from datetime import datetime
    now_str = datetime.now().strftime("%b %d, %I:%M %p")
    st.session_state.scan_history = [
        {'timestamp': now_str, 'filename': 'preloaded_fridge.jpg', 'items': 'Tomato, Garlic, Pasta', 'image': None}
    ]

if 'temp_scanned_items' not in st.session_state:
    st.session_state.temp_scanned_items = None

if 'temp_scanned_filename' not in st.session_state:
    st.session_state.temp_scanned_filename = None

# --- UI Helpers ---
def get_emoji(name):
    lower = name.lower()
    for key, value in ITEM_EMOJIS.items():
        if key in lower:
            return value
    return '🛒'

def show_toast(message, duration=3):
    st.sidebar.success(message)

# --- Inventory Actions ---
def add_item(name, qty, category):
    name = name.strip().lower()
    if not name:
        return
    from datetime import datetime
    added_time = datetime.now().strftime("%b %d, %Y")
    existing = next((i for i in st.session_state.inventory if i['name'] == name), None)
    if existing:
        existing['qty'] += qty
        existing['added_on'] = added_time
    else:
        st.session_state.inventory.append({
            'name': name, 
            'qty': qty, 
            'category': category, 
            'added_on': added_time
        })

def add_item_with_custom_date(name, qty, category, custom_date):
    name = name.strip().lower()
    if not name:
        return
    existing = next((i for i in st.session_state.inventory if i['name'] == name), None)
    if existing:
        existing['qty'] += qty
        existing['added_on'] = custom_date
    else:
        st.session_state.inventory.append({
            'name': name, 
            'qty': qty, 
            'category': category, 
            'added_on': custom_date
        })

def delete_item(name):
    st.session_state.inventory = [i for i in st.session_state.inventory if i['name'] != name]

def change_qty(name, amt):
    item = next((i for i in st.session_state.inventory if i['name'] == name), None)
    if item:
        item['qty'] += amt
        if item['qty'] <= 0:
            delete_item(name)

# --- API Keys & Sidebar Configurations ---
with st.sidebar:
    st.markdown('<h2 class="brand-glow" style="font-size:1.8rem;margin-bottom:0.5rem;">🍳 Smart Fridj</h2>', unsafe_allow_html=True)
    st.markdown("---")
    
    # Gemini Key Input
    api_key_input = st.text_input("Gemini API Key", type="password", help="Providing your key enables direct visual visual OCR scans and AI recipe synthesis.")
    if api_key_input:
        genai.configure(api_key=api_key_input)
        st.markdown('<p style="color:#10b981;font-size:0.8rem;font-weight:600;">✓ Connected to Gemini AI</p>', unsafe_allow_html=True)
    else:
        st.markdown('<p style="color:#f59e0b;font-size:0.8rem;font-weight:600;">⚠ Running Simulated Engine</p>', unsafe_allow_html=True)
        
    st.markdown("---")
    
    # Quick Commands
    if st.button("Clear Fridge", use_container_width=True):
        st.session_state.inventory = []
        st.session_state.custom_recipes = []
        st.session_state.scan_history = []
        st.session_state.temp_scanned_items = None
        st.rerun()

# --- Main Page Layout ---
col_left, col_right = st.columns([1.1, 0.9])

with col_left:
    
    # 1. Vision Scan Arena
    st.markdown('<div class="glass-card">', unsafe_allow_html=True)
    st.markdown('<h3>📸 Grocery Vision Scanner</h3>', unsafe_allow_html=True)
    
    uploaded_file = st.file_uploader("Upload an image of your groceries or fridge", type=['jpg', 'jpeg', 'png'])
    
    if uploaded_file:
        image = Image.open(uploaded_file)
        st.image(image, use_container_width=True, caption="Uploaded Grocery Picture")
        
        if st.button("Scan Groceries", use_container_width=True):
            with st.spinner("AI Visual Scanning in progress..."):
                time.sleep(1.5) # Scanning overlay delay
                
                scanned_list = []
                if api_key_input:
                    # Real visual parsing via Gemini API
                    try:
                        model = genai.GenerativeModel('gemini-2.5-flash')
                        prompt = """Identify all ingredients/food items visible. 
                        Output EXACTLY in this JSON format structure:
                        {
                          "detected": [
                            {"name": "ingredient_name_lowercase", "category": "produce|protein|dairy|pantry|other"}
                          ]
                        }"""
                        response = model.generate_content([prompt, image])
                        
                        # Parse clean JSON
                        text = response.text
                        json_start = text.find('{')
                        json_end = text.rfind('}') + 1
                        clean_json = text[json_start:json_end]
                        data = json.loads(clean_json)
                        scanned_list = data.get('detected', [])
                        
                        st.success(f"Gemini scan completed! {len(scanned_list)} items detected.")
                        
                        # Sync Custom Recipes Synthesis
                        with st.spinner("Synthesizing custom AI chef recipes..."):
                            current_list = ", ".join([i['name'] for i in scanned_list])
                            recipe_prompt = f"""Act as a gourmet chef. Create 2 personalized recipes using: [{current_list}]. 
                            Output exactly as a JSON array matching this schema:
                            [
                              {{
                                "id": "gemini_recipe_1",
                                "title": "Gourmet Recipe Title",
                                "tag": "AI Personalized",
                                "image": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop",
                                "prepTime": "25 min",
                                "difficulty": "Easy",
                                "calories": "410 kcal",
                                "ingredients": [
                                  {{"name": "ingredient_name_lowercase", "qty": "quantity"}}
                                ],
                                "steps": [
                                  "First step", "Second step"
                                ]
                              }}
                            ]"""
                            recipe_response = model.generate_content([recipe_prompt])
                            text_recipes = recipe_response.text
                            r_start = text_recipes.find('[')
                            r_end = text_recipes.rfind(']') + 1
                            parsed_recipes = json.loads(text_recipes[r_start:r_end])
                            st.session_state.custom_recipes = parsed_recipes
                            
                    except Exception as e:
                        st.error(f"Gemini scan error: {str(e)}. Falling back to simulation.")
                        # Simulated fallback
                        sim_items = MOCK_SCAN_ITEMS['default']
                        scanned_list = sim_items
                else:
                    # Simulated engine scan
                    filename = uploaded_file.name.lower()
                    detect_key = 'default'
                    if 'veg' in filename or 'tomato' in filename or 'salad' in filename:
                        detect_key = 'vegetables'
                    elif 'chicken' in filename or 'meat' in filename:
                        detect_key = 'protein'
                    elif 'fish' in filename or 'salmon' in filename or 'sea' in filename:
                        detect_key = 'seafood'
                    elif 'bread' in filename or 'toast' in filename or 'bake' in filename or 'loaf' in filename:
                        detect_key = 'bakery'
                        
                    scanned_list = MOCK_SCAN_ITEMS[detect_key]
                    st.success(f"Scan complete! Detected {len(scanned_list)} items.")
                
                # Set temporary session states for confirmation view
                st.session_state.temp_scanned_items = scanned_list
                st.session_state.temp_scanned_filename = uploaded_file.name
                
                # Create a thumbnail for our upload history
                try:
                    thumb = image.copy()
                    thumb.thumbnail((120, 120))
                except Exception:
                    thumb = None
                
                # Save scan to history
                from datetime import datetime
                now_time_str = datetime.now().strftime("%b %d, %I:%M %p")
                detected_names = ", ".join([item['name'].capitalize() for item in scanned_list])
                st.session_state.scan_history.insert(0, {
                    'timestamp': now_time_str,
                    'filename': uploaded_file.name,
                    'items': detected_names if detected_names else "No items found",
                    'image': thumb
                })
                st.rerun()

        # Render premium confirmation checklist if scanner detected something
        if st.session_state.temp_scanned_items is not None:
            st.markdown('<div style="background:rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.25); border-radius:15px; padding:1.2rem; margin-top:1.2rem; margin-bottom:1.2rem;">', unsafe_allow_html=True)
            st.markdown('<h4 style="color:#10b981; margin-top:0; font-family:\'Outfit\', sans-serif;">🔍 Review Scanned Groceries</h4>', unsafe_allow_html=True)
            st.markdown('<p style="font-size:0.8rem;color:#94a3b8;margin-bottom:0.75rem;">Confirm details, adjust quantities, change categories, or custom upload dates before importing.</p>', unsafe_allow_html=True)
            
            from datetime import datetime
            default_date = datetime.now().strftime("%b %d, %Y")
            custom_upload_date = st.text_input("📅 Custom Upload Date", value=default_date, key="scan_custom_date")
            
            confirmed_items = []
            st.markdown("<p style='font-size:0.75rem;font-weight:700;color:#10b981;margin-bottom:0.5rem;'>ITEMS FOUND:</p>", unsafe_allow_html=True)
            for idx, item in enumerate(st.session_state.temp_scanned_items):
                c_col1, c_col2, c_col3, c_col4 = st.columns([0.15, 0.4, 0.2, 0.25])
                with c_col1:
                    is_selected = st.checkbox("", value=True, key=f"confirm_check_{idx}")
                with c_col2:
                    name_val = st.text_input("Name", value=item['name'].capitalize(), key=f"confirm_name_{idx}").strip().lower()
                with c_col3:
                    qty_val = st.number_input("Qty", min_value=1, value=1, key=f"confirm_qty_{idx}")
                with c_col4:
                    cat_val = st.selectbox("Category", ['produce', 'protein', 'dairy', 'pantry', 'other'], index=['produce', 'protein', 'dairy', 'pantry', 'other'].index(item.get('category', 'other')), key=f"confirm_cat_{idx}")
                
                if is_selected and name_val:
                    confirmed_items.append({'name': name_val, 'qty': qty_val, 'category': cat_val})
            
            st.markdown("---")
            st.markdown("<p style='font-size:0.85rem;font-weight:600;margin-bottom:0.3rem;'>Did the scan miss something? (Add custom item below, e.g. Bread)</p>", unsafe_allow_html=True)
            m_col1, m_col2, m_col3 = st.columns([0.45, 0.25, 0.3])
            with m_col1:
                extra_name = st.text_input("Add Extra Scanned Item", placeholder="e.g. bread", key="scanner_extra_name")
            with m_col2:
                extra_qty = st.number_input("Qty", min_value=1, value=1, key="scanner_extra_qty")
            with m_col3:
                extra_cat = st.selectbox("Category", ['produce', 'protein', 'dairy', 'pantry', 'other'], index=3, key="scanner_extra_cat")
                
            col_b1, col_b2 = st.columns(2)
            with col_b1:
                if st.button("📥 Import Selected Items", use_container_width=True):
                    for item in confirmed_items:
                        add_item_with_custom_date(item['name'], item['qty'], item['category'], custom_upload_date)
                    if extra_name:
                        add_item_with_custom_date(extra_name, extra_qty, extra_cat, custom_upload_date)
                    
                    st.session_state.temp_scanned_items = None
                    st.success("Items imported successfully!")
                    st.rerun()
            with col_b2:
                if st.button("✕ Cancel Batch", use_container_width=True):
                    st.session_state.temp_scanned_items = None
                    st.rerun()
            st.markdown('</div>', unsafe_allow_html=True)
            
    st.markdown('</div>', unsafe_allow_html=True)
    
    # 2. Fridge Inventory Deck
    st.markdown('<div class="glass-card">', unsafe_allow_html=True)
    st.markdown('<h3>🥦 Fridge Inventory</h3>', unsafe_allow_html=True)
    
    # Category filters
    categories = ['All', 'Produce', 'Protein', 'Dairy', 'Pantry', 'Other']
    selected_cat = st.segmented_control("Filter Fridge", categories, default="All")
    
    # Show items
    filtered_items = st.session_state.inventory
    if selected_cat != "All":
        filtered_items = [i for i in st.session_state.inventory if i['category'] == selected_cat.lower()]
        
    if not filtered_items:
        st.info("Fridge is empty. Upload grocery photos or add items manually!")
    else:
        for item in filtered_items:
            emoji = get_emoji(item['name'])
            col_icon, col_details, col_qty, col_del = st.columns([0.1, 0.45, 0.35, 0.1])
            
            with col_icon:
                st.markdown(f"<span style='font-size:1.4rem;'>{emoji}</span>", unsafe_allow_html=True)
            with col_details:
                added_date = item.get('added_on', 'Just now')
                st.markdown(f"**{item['name'].capitalize()}**<br><span style='font-size:0.75rem;color:#64748b;'>{item['category'].capitalize()}</span><br><span style='font-size:0.65rem;color:#10b981;'>📅 Added: {added_date}</span>", unsafe_allow_html=True)
            with col_qty:
                q_col1, q_col2, q_col3 = st.columns([1,1,1])
                with q_col1:
                    if st.button("-", key=f"minus_{item['name']}", use_container_width=True):
                        change_qty(item['name'], -1)
                        st.rerun()
                with q_col2:
                    st.markdown(f"<p style='text-align:center;font-weight:700;margin-top:6px;'>{item['qty']}</p>", unsafe_allow_html=True)
                with q_col3:
                    if st.button("+", key=f"plus_{item['name']}", use_container_width=True):
                        change_qty(item['name'], 1)
                        st.rerun()
            with col_del:
                if st.button("✕", key=f"del_{item['name']}", use_container_width=True):
                    delete_item(item['name'])
                    st.rerun()
                    
    st.markdown("---")
    
    # Add Item Manually
    with st.expander("Add Custom Ingredient Manually"):
        manual_name = st.text_input("Ingredient Name", placeholder="e.g. Avocado")
        manual_qty = st.number_input("Quantity", min_value=1, value=1)
        manual_cat = st.selectbox("Category", ['produce', 'protein', 'dairy', 'pantry', 'other'])
        if st.button("Add to Fridge", use_container_width=True):
            if manual_name:
                add_item(manual_name, manual_qty, manual_cat)
                st.success(f"Added {manual_name}!")
                st.rerun()
                
    st.markdown('</div>', unsafe_allow_html=True)
    
    # 3. Scan History Deck
    st.markdown('<div class="glass-card">', unsafe_allow_html=True)
    st.markdown('<h3>⏳ Upload History & Scanned Images</h3>', unsafe_allow_html=True)
    if not st.session_state.scan_history:
        st.info("No scan history yet. Upload and scan groceries to build your history!")
    else:
        for idx, entry in enumerate(st.session_state.scan_history):
            h_col1, h_col2 = st.columns([0.3, 0.7])
            with h_col1:
                if 'image' in entry and entry['image'] is not None:
                    st.image(entry['image'], use_container_width=True)
                else:
                    # Default placeholder if no image
                    st.markdown("<div style='background:rgba(255,255,255,0.05);height:75px;border-radius:8px;display:flex;align-items:center;justify-content:center;'>📷</div>", unsafe_allow_html=True)
            with h_col2:
                st.markdown(f"**{entry.get('filename', 'Image Scan')}**")
                st.markdown(f"<span style='font-size:0.75rem;color:#10b981;'>📅 Uploaded: {entry['timestamp']}</span>", unsafe_allow_html=True)
                st.markdown(f"<span style='font-size:0.8rem;color:#94a3b8;'>🔍 Found: {entry.get('items', 'None')}</span>", unsafe_allow_html=True)
            st.markdown("<hr style='margin:0.5rem 0;opacity:0.15;'/>", unsafe_allow_html=True)
    st.markdown('</div>', unsafe_allow_html=True)

# --- Right Column: Recipes Deck ---
with col_right:
    st.markdown('<div class="glass-card" style="height: 100%;">', unsafe_allow_html=True)
    st.markdown('<h3>👨‍🍳 AI Chef Suggestions</h3>', unsafe_allow_html=True)
    
    all_recipes = st.session_state.custom_recipes + LOCAL_RECIPES
    
    scored_recipes = []
    for recipe in all_recipes:
        owned_count = 0
        for req in recipe['ingredients']:
            if any(owned['name'].lower() in req['name'].lower() or req['name'].lower() in owned['name'].lower() for owned in st.session_state.inventory):
                owned_count += 1
        match_pct = round((owned_count / len(recipe['ingredients'])) * 100) if recipe['ingredients'] else 0
        scored_recipes.append({**recipe, 'match': match_pct, 'owned': owned_count})
        
    # Sort by score
    scored_recipes.sort(key=lambda x: x['match'], reverse=True)
    
    for recipe in scored_recipes:
        st.markdown(f"""
        <div class="glass-card" style="margin-bottom:0.75rem;padding:1rem;">
            <div style="display:flex;justify-content:between;align-items:start;">
                <div>
                    <span class="recipe-tag">{recipe['tag']}</span>
                    <h4 style="margin:0 0 0.25rem 0;font-size:1.1rem;">{recipe['title']}</h4>
                </div>
                <div class="match-gauge">🎯 {recipe['match']}% Match</div>
            </div>
            <p style="font-size:0.8rem;color:#94a3b8;margin-bottom:0.5rem;">
                ⏱ {recipe['prepTime']} | 🔥 {recipe['calories']} | ⭐ {recipe['difficulty']}
            </p>
        </div>
        """, unsafe_allow_html=True)
        
        # Open recipe steps in expander
        with st.expander("🍳 View Preparation Steps"):
            # Ingredients list
            st.markdown("##### Required Ingredients")
            for req in recipe['ingredients']:
                owned = any(owned['name'].lower() in req['name'].lower() or req['name'].lower() in owned['name'].lower() for owned in st.session_state.inventory)
                emoji = get_emoji(req['name'])
                status = "🟢 (Have)" if owned else "🔴 (Missing)"
                st.markdown(f"- {emoji} **{req['name'].capitalize()}** ({req['qty']}) {status}")
                
            st.markdown("##### Preparation Steps")
            for idx, step in enumerate(recipe['steps']):
                st.markdown(f"**Step {idx+1}:** {step}")
                
            # Text Speech Coach alert
            st.info("🔊 Speech assistant is available on the client HTML/JS version.")
            
    st.markdown("---")
    with st.expander("➕ Create Custom Recipe"):
        rec_title = st.text_input("Recipe Title", placeholder="e.g. Grandma's Buttered Toast")
        rec_tag = st.text_input("Recipe Tag", placeholder="e.g. Comfort Food")
        
        col_t1, col_t2, col_t3 = st.columns(3)
        with col_t1:
            rec_prep = st.text_input("Prep Time", placeholder="e.g. 10 min")
        with col_t2:
            rec_diff = st.selectbox("Difficulty", ["Easy", "Medium", "Hard"])
        with col_t3:
            rec_cal = st.text_input("Calories", placeholder="e.g. 250 kcal")
            
        rec_ing_raw = st.text_area("Required Ingredients (Format: Name:Quantity, one per line)", 
                                   placeholder="bread:2 slices\nbutter:1 tbsp")
        rec_steps_raw = st.text_area("Cooking Steps (one per line)", 
                                     placeholder="Toast the bread until golden brown.\nSpread butter evenly over the hot toast.")
        
        if st.button("Save Custom Recipe", use_container_width=True):
            if rec_title and rec_ing_raw and rec_steps_raw:
                # Parse ingredients
                parsed_ings = []
                for line in rec_ing_raw.strip().split('\n'):
                    if ':' in line:
                        name, qty = line.split(':', 1)
                        parsed_ings.append({'name': name.strip().lower(), 'qty': qty.strip()})
                    else:
                        parsed_ings.append({'name': line.strip().lower(), 'qty': '1 unit'})
                
                # Parse steps
                parsed_steps = [s.strip() for s in rec_steps_raw.strip().split('\n') if s.strip()]
                
                new_recipe = {
                    'id': f"custom_{int(time.time())}",
                    'title': rec_title,
                    'tag': rec_tag or "Custom",
                    'image': "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop",
                    'prepTime': rec_prep or "15 min",
                    'difficulty': rec_diff,
                    'calories': rec_cal or "300 kcal",
                    'ingredients': parsed_ings,
                    'steps': parsed_steps
                }
                
                st.session_state.custom_recipes.insert(0, new_recipe)
                st.success(f"Custom Recipe '{rec_title}' added successfully!")
                st.rerun()
            else:
                st.error("Please fill in the title, ingredients, and steps!")
                
    st.markdown('</div>', unsafe_allow_html=True)
