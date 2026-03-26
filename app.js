// Global state
let currentUser = null;
let currentView = 'dashboard';
let plannerView = 'weekly';
let currentWeekStart = new Date();
let voiceRecognition = null;
let voiceSynthesis = window.speechSynthesis;

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('app.html')) {
        initApp();
    }
});

function initApp() {
    // Check authentication
    const userStr = localStorage.getItem('currentUser');
    if (!userStr) {
        window.location.href = 'index.html';
        return;
    }

    currentUser = JSON.parse(userStr);
    loadUserData();
    initializeRecipeDatabase();
    initializeChallenges();
    initializeVoiceAssistant();
    showView('dashboard');
}

// View Management
function showView(viewName) {
    // Hide all views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });

    // Remove active class from all nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });

    // Show selected view
    const viewMap = {
        'dashboard': 'dashboardView',
        'profile': 'profileView',
        'planner': 'plannerView',
        'recipes': 'recipesView',
        'challenges': 'challengesView',
        'nutrition': 'nutritionView',
        'grocery': 'groceryView',
        'mealPrep': 'mealPrepView'
    };

    const viewId = viewMap[viewName];
    if (viewId) {
        document.getElementById(viewId).classList.add('active');
        currentView = viewName;

        // Load view-specific content
        switch(viewName) {
            case 'dashboard':
                loadDashboard();
                break;
            case 'profile':
                loadProfile();
                break;
            case 'planner':
                loadPlanner();
                break;
            case 'recipes':
                loadRecipes();
                break;
            case 'challenges':
                loadChallenges();
                break;
            case 'nutrition':
                loadNutrition();
                break;
            case 'grocery':
                loadGroceryList();
                break;
            case 'mealPrep':
                loadMealPrep();
                break;
        }
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Profile Management
function loadUserData() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    currentUser = users.find(u => u.id === currentUser.id) || currentUser;
}

function loadProfile() {
    if (!currentUser.profile) return;

    const profile = currentUser.profile;
    document.getElementById('age').value = profile.age || '';
    document.getElementById('gender').value = profile.gender || '';
    document.getElementById('weight').value = profile.weight || '';
    document.getElementById('height').value = profile.height || '';
    document.getElementById('goal').value = profile.goal || '';
    document.getElementById('activityLevel').value = profile.activityLevel || '';
    document.getElementById('allergies').value = profile.allergies || '';

    if (profile.dietPreferences) {
        profile.dietPreferences.forEach(pref => {
            const checkbox = document.getElementById(pref);
            if (checkbox) checkbox.checked = true;
        });
    }

    calculateMetrics();
}

function saveProfile(e) {
    e.preventDefault();

    const dietPreferences = [];
    ['vegetarian', 'vegan', 'glutenFree', 'dairyFree', 'keto', 'paleo'].forEach(id => {
        if (document.getElementById(id).checked) {
            dietPreferences.push(id);
        }
    });

    const profile = {
        age: parseInt(document.getElementById('age').value),
        gender: document.getElementById('gender').value,
        weight: parseFloat(document.getElementById('weight').value),
        height: parseFloat(document.getElementById('height').value),
        goal: document.getElementById('goal').value,
        activityLevel: document.getElementById('activityLevel').value,
        dietPreferences: dietPreferences,
        allergies: document.getElementById('allergies').value
    };

    currentUser.profile = profile;

    // Update user in localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex] = currentUser;
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }

    calculateMetrics();
    alert('Profile saved successfully!');
}

function calculateMetrics() {
    if (!currentUser.profile) return;

    const profile = currentUser.profile;
    const weight = profile.weight;
    const height = profile.height;
    const age = profile.age;
    const gender = profile.gender;

    // Calculate BMI
    const heightInMeters = height / 100;
    const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1);

    // Calculate BMR (Basal Metabolic Rate) using Mifflin-St Jeor Equation
    let bmr;
    if (gender === 'male') {
        bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
    } else {
        bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
    }

    // Calculate TDEE (Total Daily Energy Expenditure)
    const activityMultipliers = {
        sedentary: 1.2,
        light: 1.375,
        moderate: 1.55,
        active: 1.725,
        very_active: 1.9
    };

    const tdee = Math.round(bmr * (activityMultipliers[profile.activityLevel] || 1.2));

    // Adjust calories based on goal
    let targetCalories = tdee;
    if (profile.goal === 'weight_loss') {
        targetCalories = tdee - 500; // 500 calorie deficit
    } else if (profile.goal === 'muscle_gain') {
        targetCalories = tdee + 300; // 300 calorie surplus
    }

    // Calculate macros
    let proteinPercent, carbPercent, fatPercent;
    if (profile.goal === 'weight_loss') {
        proteinPercent = 0.35;
        carbPercent = 0.35;
        fatPercent = 0.30;
    } else if (profile.goal === 'muscle_gain') {
        proteinPercent = 0.30;
        carbPercent = 0.45;
        fatPercent = 0.25;
    } else {
        proteinPercent = 0.30;
        carbPercent = 0.40;
        fatPercent = 0.30;
    }

    const proteinGrams = Math.round((targetCalories * proteinPercent) / 4);
    const carbGrams = Math.round((targetCalories * carbPercent) / 4);
    const fatGrams = Math.round((targetCalories * fatPercent) / 9);

    // Save calculated metrics
    currentUser.profile.calculatedMetrics = {
        bmi,
        bmr: Math.round(bmr),
        tdee,
        targetCalories,
        proteinGrams,
        carbGrams,
        fatGrams
    };

    // Update user in storage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex] = currentUser;
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }

    // Display metrics
    displayCalculatedMetrics();
}

function displayCalculatedMetrics() {
    if (!currentUser.profile || !currentUser.profile.calculatedMetrics) return;

    const metrics = currentUser.profile.calculatedMetrics;
    const html = `
        <h4>Calculated Metrics</h4>
        <div class="metric-item">
            <span class="metric-label">BMI:</span>
            <span class="metric-value">${metrics.bmi}</span>
        </div>
        <div class="metric-item">
            <span class="metric-label">BMR:</span>
            <span class="metric-value">${metrics.bmr} calories</span>
        </div>
        <div class="metric-item">
            <span class="metric-label">TDEE:</span>
            <span class="metric-value">${metrics.tdee} calories</span>
        </div>
        <div class="metric-item">
            <span class="metric-label">Target Calories:</span>
            <span class="metric-value">${metrics.targetCalories} calories/day</span>
        </div>
        <div class="metric-item">
            <span class="metric-label">Protein:</span>
            <span class="metric-value">${metrics.proteinGrams}g/day</span>
        </div>
        <div class="metric-item">
            <span class="metric-label">Carbs:</span>
            <span class="metric-value">${metrics.carbGrams}g/day</span>
        </div>
        <div class="metric-item">
            <span class="metric-label">Fats:</span>
            <span class="metric-value">${metrics.fatGrams}g/day</span>
        </div>
    `;

    document.getElementById('calculatedMetrics').innerHTML = html;
}

// Recipe Database
function initializeRecipeDatabase() {
    if (!localStorage.getItem('recipes')) {
        const defaultRecipes = [
            {
                id: '1',
                name: 'Masala Dosa with Sambar',
                category: 'breakfast',
                calories: 350,
                protein: 12,
                carbs: 62,
                fat: 8,
                fiber: 6,
                prepTime: 25,
                ingredients: ['1 cup dosa batter', '1/2 cup potato filling', '1 cup sambar', '2 tbsp coconut chutney', 'curry leaves'],
                instructions: 'Make crispy dosa, fill with spiced potato. Serve with sambar and chutney.',
                tags: ['vegan', 'gluten_free'],
                micronutrients: { iron: 3.5, vitaminC: 18, folate: 30 }
            },
            {
                id: '2',
                name: 'Poha with Peanuts',
                category: 'breakfast',
                calories: 280,
                protein: 9,
                carbs: 45,
                fat: 8,
                fiber: 4,
                prepTime: 15,
                ingredients: ['1.5 cups flattened rice', '2 tbsp peanuts', '1 potato', 'curry leaves', 'turmeric and spices'],
                instructions: 'Soak poha, sauté with peanuts, potato and spices. Garnish with coriander.',
                tags: ['vegan', 'gluten_free'],
                micronutrients: { iron: 4.2, vitaminC: 12, magnesium: 45 }
            },
            {
                id: '3',
                name: 'Idli with Coconut Chutney',
                category: 'breakfast',
                calories: 260,
                protein: 8,
                carbs: 52,
                fat: 4,
                fiber: 3,
                prepTime: 20,
                ingredients: ['4 idlis', '1/4 cup coconut chutney', '1/2 cup sambar', 'curry leaves', 'mustard seeds'],
                instructions: 'Steam idli batter. Serve hot with coconut chutney and sambar.',
                tags: ['vegan', 'gluten_free'],
                micronutrients: { iron: 2.8, calcium: 85, folate: 22 }
            },
            {
                id: '4',
                name: 'Upma with Vegetables',
                category: 'breakfast',
                calories: 290,
                protein: 10,
                carbs: 48,
                fat: 7,
                fiber: 5,
                prepTime: 18,
                ingredients: ['1 cup semolina', 'mixed vegetables', 'curry leaves', 'mustard seeds', 'lemon juice'],
                instructions: 'Roast semolina, cook with vegetables and spices. Garnish with lemon.',
                tags: ['vegan'],
                micronutrients: { iron: 3.6, vitaminC: 15, magnesium: 38 }
            },
            {
                id: '5',
                name: 'Dal Tadka with Brown Rice',
                category: 'lunch',
                calories: 380,
                protein: 18,
                carbs: 64,
                fat: 6,
                fiber: 12,
                prepTime: 30,
                ingredients: ['1 cup toor dal', '1 cup brown rice', 'tomatoes', 'onions', 'cumin and spices'],
                instructions: 'Cook dal with spices. Prepare tadka with cumin. Serve with brown rice.',
                tags: ['vegan', 'gluten_free'],
                micronutrients: { iron: 5.8, folate: 65, magnesium: 90 }
            },
            {
                id: '6',
                name: 'Chicken Tikka with Roti',
                category: 'lunch',
                calories: 420,
                protein: 38,
                carbs: 42,
                fat: 10,
                fiber: 6,
                prepTime: 40,
                ingredients: ['200g chicken breast', '2 whole wheat roti', 'yogurt marinade', 'tikka spices', 'mint chutney'],
                instructions: 'Marinate chicken in yogurt and spices. Grill until cooked. Serve with roti.',
                tags: ['gluten_free'],
                micronutrients: { iron: 3.2, vitaminB12: 1.5, zinc: 3.8 }
            },
            {
                id: '7',
                name: 'Rajma Chawal',
                category: 'lunch',
                calories: 410,
                protein: 16,
                carbs: 68,
                fat: 8,
                fiber: 14,
                prepTime: 35,
                ingredients: ['1.5 cups kidney beans', '1 cup basmati rice', 'onion tomato gravy', 'rajma masala', 'coriander'],
                instructions: 'Cook kidney beans in spiced gravy. Serve hot with steamed rice.',
                tags: ['vegan', 'gluten_free'],
                micronutrients: { iron: 6.5, folate: 80, magnesium: 95 }
            },
            {
                id: '8',
                name: 'Chole Bhature',
                category: 'lunch',
                calories: 520,
                protein: 18,
                carbs: 78,
                fat: 16,
                fiber: 12,
                prepTime: 45,
                ingredients: ['1.5 cups chickpeas', '2 bhature', 'chole masala', 'onions', 'pickled onions'],
                instructions: 'Cook chickpeas in spicy gravy. Serve with deep-fried bhature.',
                tags: ['vegetarian'],
                micronutrients: { iron: 5.5, folate: 70, magnesium: 88 }
            },
            {
                id: '9',
                name: 'Paneer Tikka Masala',
                category: 'dinner',
                calories: 450,
                protein: 24,
                carbs: 38,
                fat: 22,
                fiber: 8,
                prepTime: 35,
                ingredients: ['200g paneer', '1 cup tomato gravy', 'cream', 'tikka spices', '2 roti'],
                instructions: 'Grill marinated paneer. Prepare creamy tomato gravy. Simmer together and serve.',
                tags: ['vegetarian', 'gluten_free'],
                micronutrients: { calcium: 420, vitaminD: 3, iron: 2.8 }
            },
            {
                id: '10',
                name: 'Butter Chicken with Naan',
                category: 'dinner',
                calories: 520,
                protein: 36,
                carbs: 45,
                fat: 20,
                fiber: 5,
                prepTime: 40,
                ingredients: ['200g chicken breast', '1 cup tomato butter gravy', '2 naan', 'cream', 'kasuri methi'],
                instructions: 'Cook marinated chicken in rich tomato butter gravy. Serve with naan.',
                tags: ['gluten_free'],
                micronutrients: { iron: 3.8, vitaminB12: 1.8, calcium: 180 }
            },
            {
                id: '11',
                name: 'Chana Masala with Quinoa',
                category: 'dinner',
                calories: 390,
                protein: 16,
                carbs: 58,
                fat: 10,
                fiber: 14,
                prepTime: 25,
                ingredients: ['1.5 cups chickpeas', '1 cup quinoa', 'tomato and onion gravy', 'garam masala', 'coriander'],
                instructions: 'Cook chickpeas in spiced tomato gravy. Serve over quinoa.',
                tags: ['vegan', 'gluten_free'],
                micronutrients: { iron: 6.2, folate: 75, magnesium: 110 }
            },
            {
                id: '12',
                name: 'Palak Paneer with Rice',
                category: 'dinner',
                calories: 410,
                protein: 20,
                carbs: 48,
                fat: 16,
                fiber: 9,
                prepTime: 30,
                ingredients: ['150g paneer', '2 cups spinach', '1 cup brown rice', 'onion tomato base', 'spices'],
                instructions: 'Blend cooked spinach. Prepare gravy with paneer cubes. Serve with rice.',
                tags: ['vegetarian', 'gluten_free'],
                micronutrients: { calcium: 380, iron: 5.5, vitaminA: 120 }
            },
            {
                id: '13',
                name: 'Tandoori Fish with Salad',
                category: 'dinner',
                calories: 340,
                protein: 42,
                carbs: 18,
                fat: 12,
                fiber: 5,
                prepTime: 35,
                ingredients: ['200g fish fillet', 'tandoori marinade', '2 cups mixed salad', 'cucumber raita', 'lemon'],
                instructions: 'Marinate fish in tandoori spices. Grill or bake. Serve with salad and raita.',
                tags: ['gluten_free', 'dairy_free'],
                micronutrients: { omega3: 2.8, vitaminD: 12, selenium: 45 }
            },
            {
                id: '14',
                name: 'Biryani with Raita',
                category: 'dinner',
                calories: 480,
                protein: 22,
                carbs: 72,
                fat: 12,
                fiber: 6,
                prepTime: 50,
                ingredients: ['1.5 cups basmati rice', '150g chicken or vegetables', 'biryani masala', 'fried onions', 'cucumber raita'],
                instructions: 'Layer marinated protein with partially cooked rice. Dum cook. Serve with raita.',
                tags: ['gluten_free'],
                micronutrients: { iron: 4.2, vitaminB12: 1.2, zinc: 3.5 }
            },
            {
                id: '15',
                name: 'Moong Dal Chilla',
                category: 'snack',
                calories: 220,
                protein: 14,
                carbs: 32,
                fat: 4,
                fiber: 8,
                prepTime: 20,
                ingredients: ['1 cup moong dal batter', 'onions', 'tomatoes', 'green chili', 'coriander'],
                instructions: 'Blend soaked moong dal. Add vegetables. Make savory pancakes on pan.',
                tags: ['vegan', 'gluten_free'],
                micronutrients: { iron: 4.5, folate: 55, magnesium: 65 }
            },
            {
                id: '16',
                name: 'Sprouts Salad',
                category: 'snack',
                calories: 180,
                protein: 12,
                carbs: 28,
                fat: 3,
                fiber: 7,
                prepTime: 10,
                ingredients: ['1.5 cups mixed sprouts', 'onions', 'tomatoes', 'lemon juice', 'chaat masala'],
                instructions: 'Mix sprouted beans with chopped vegetables. Season with lemon and spices.',
                tags: ['vegan', 'gluten_free'],
                micronutrients: { iron: 3.8, vitaminC: 25, folate: 48 }
            },
            {
                id: '17',
                name: 'Paneer Pakora',
                category: 'snack',
                calories: 320,
                protein: 16,
                carbs: 28,
                fat: 16,
                fiber: 4,
                prepTime: 20,
                ingredients: ['150g paneer cubes', 'besan batter', 'spices', 'green chutney', 'oil for frying'],
                instructions: 'Coat paneer in spiced gram flour batter. Deep fry until golden. Serve with chutney.',
                tags: ['vegetarian'],
                micronutrients: { calcium: 280, iron: 2.5, vitaminC: 8 }
            },
            {
                id: '18',
                name: 'Dhokla',
                category: 'snack',
                calories: 200,
                protein: 8,
                carbs: 38,
                fat: 3,
                fiber: 4,
                prepTime: 25,
                ingredients: ['1 cup besan', 'yogurt', 'eno', 'mustard seeds', 'curry leaves'],
                instructions: 'Make fermented besan batter. Steam until spongy. Temper with mustard and curry leaves.',
                tags: ['vegetarian', 'gluten_free'],
                micronutrients: { iron: 2.8, calcium: 95, folate: 32 }
            },
            {
                id: '19',
                name: 'Aloo Paratha with Curd',
                category: 'breakfast',
                calories: 380,
                protein: 12,
                carbs: 58,
                fat: 12,
                fiber: 6,
                prepTime: 30,
                ingredients: ['2 whole wheat paratha', 'potato filling', 'ghee', '1 cup curd', 'pickle'],
                instructions: 'Stuff wheat dough with spiced potato. Cook on griddle with ghee. Serve with curd.',
                tags: ['vegetarian'],
                micronutrients: { iron: 3.2, calcium: 180, vitaminC: 15 }
            },
            {
                id: '20',
                name: 'Sambar Rice',
                category: 'lunch',
                calories: 360,
                protein: 14,
                carbs: 62,
                fat: 6,
                fiber: 10,
                prepTime: 30,
                ingredients: ['1 cup rice', '1 cup sambar', 'mixed vegetables', 'tamarind', 'sambar powder'],
                instructions: 'Cook rice. Prepare sambar with lentils and vegetables. Mix together and serve hot.',
                tags: ['vegan', 'gluten_free'],
                micronutrients: { iron: 4.8, folate: 58, vitaminC: 20 }
            }
        ];

        localStorage.setItem('recipes', JSON.stringify(defaultRecipes));
    }
}

function loadRecipes() {
    displayRecipes(JSON.parse(localStorage.getItem('recipes') || '[]'));
}

function displayRecipes(recipes) {
    const grid = document.getElementById('recipeGrid');
    grid.innerHTML = recipes.map(recipe => `
        <div class="recipe-card">
            <div class="recipe-image" onclick="showRecipeDetails('${recipe.id}')">${recipe.name.charAt(0)}</div>
            <div class="recipe-content">
                <h3 class="recipe-title" onclick="showRecipeDetails('${recipe.id}')">${recipe.name}</h3>
                <div class="recipe-meta">
                    <span>${recipe.calories} cal</span>
                    <span>${recipe.prepTime} min</span>
                </div>
                <div class="recipe-meta">
                    <span>P: ${recipe.protein}g</span>
                    <span>C: ${recipe.carbs}g</span>
                    <span>F: ${recipe.fat}g</span>
                </div>
                <div class="recipe-tags">
                    ${recipe.tags.map(tag => `<span class="tag">${tag.replace('_', ' ')}</span>`).join('')}
                </div>
                <div class="recipe-actions">
                    <button class="btn-icon btn-edit" onclick="openEditRecipeModal('${recipe.id}')" title="Edit Recipe">✏️</button>
                    <button class="btn-icon btn-delete" onclick="deleteRecipe('${recipe.id}')" title="Delete Recipe">🗑️</button>
                </div>
            </div>
        </div>
    `).join('');
}

function searchRecipes() {
    const searchTerm = document.getElementById('recipeSearch').value.toLowerCase();
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    const filtered = recipes.filter(recipe =>
        recipe.name.toLowerCase().includes(searchTerm) ||
        recipe.ingredients.some(ing => ing.toLowerCase().includes(searchTerm))
    );
    displayRecipes(filtered);
}

function filterRecipes() {
    const filter = document.getElementById('recipeFilter').value;
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    const filtered = filter === 'all' ? recipes : recipes.filter(r => r.category === filter);
    displayRecipes(filtered);
}

function showRecipeDetails(recipeId) {
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    const recipe = recipes.find(r => r.id === recipeId);
    if (!recipe) return;

    alert(`${recipe.name}\n\nIngredients:\n${recipe.ingredients.join('\n')}\n\nInstructions:\n${recipe.instructions}\n\nCalories: ${recipe.calories}\nProtein: ${recipe.protein}g\nCarbs: ${recipe.carbs}g\nFat: ${recipe.fat}g`);
}

// Add Recipe Modal Functions
function openAddRecipeModal() {
    document.getElementById('addRecipeModal').classList.add('active');
    // Reset form
    document.getElementById('addRecipeForm').reset();
}

function closeAddRecipeModal() {
    document.getElementById('addRecipeModal').classList.remove('active');
}

function saveNewRecipe(e) {
    e.preventDefault();

    // Get form values
    const name = document.getElementById('recipeName').value;
    const category = document.getElementById('recipeCategory').value;
    const prepTime = parseInt(document.getElementById('recipePrepTime').value);
    const calories = parseInt(document.getElementById('recipeCalories').value);
    const protein = parseFloat(document.getElementById('recipeProtein').value);
    const carbs = parseFloat(document.getElementById('recipeCarbs').value);
    const fat = parseFloat(document.getElementById('recipeFat').value);
    const fiber = parseFloat(document.getElementById('recipeFiber').value) || 0;

    // Get ingredients (split by line)
    const ingredientsText = document.getElementById('recipeIngredients').value;
    const ingredients = ingredientsText.split('\n').filter(line => line.trim() !== '');

    const instructions = document.getElementById('recipeInstructions').value;

    // Get selected tags
    const tags = [];
    document.querySelectorAll('.recipe-tag:checked').forEach(checkbox => {
        tags.push(checkbox.value);
    });

    // Get micronutrients
    const micronutrients = {
        iron: parseFloat(document.getElementById('recipeIron').value) || 0,
        calcium: parseFloat(document.getElementById('recipeCalcium').value) || 0,
        vitaminC: parseFloat(document.getElementById('recipeVitaminC').value) || 0,
        vitaminD: parseFloat(document.getElementById('recipeVitaminD').value) || 0
    };

    // Create new recipe object
    const newRecipe = {
        id: Date.now().toString(),
        name,
        category,
        calories,
        protein,
        carbs,
        fat,
        fiber,
        prepTime,
        ingredients,
        instructions,
        tags,
        micronutrients
    };

    // Add to recipes database
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    recipes.push(newRecipe);
    localStorage.setItem('recipes', JSON.stringify(recipes));

    // Close modal and refresh recipes view
    closeAddRecipeModal();
    loadRecipes();
    alert('Recipe added successfully!');
}

// Edit Recipe Modal Functions
function openEditRecipeModal(recipeId) {
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    const recipe = recipes.find(r => r.id === recipeId);

    if (!recipe) {
        alert('Recipe not found');
        return;
    }

    // Populate form fields
    document.getElementById('editRecipeId').value = recipe.id;
    document.getElementById('editRecipeName').value = recipe.name;
    document.getElementById('editRecipeCategory').value = recipe.category;
    document.getElementById('editRecipePrepTime').value = recipe.prepTime;
    document.getElementById('editRecipeCalories').value = recipe.calories;
    document.getElementById('editRecipeProtein').value = recipe.protein;
    document.getElementById('editRecipeCarbs').value = recipe.carbs;
    document.getElementById('editRecipeFat').value = recipe.fat;
    document.getElementById('editRecipeFiber').value = recipe.fiber || 0;
    document.getElementById('editRecipeIngredients').value = recipe.ingredients.join('\n');
    document.getElementById('editRecipeInstructions').value = recipe.instructions;

    // Set checkboxes for tags
    document.querySelectorAll('.edit-recipe-tag').forEach(checkbox => {
        checkbox.checked = recipe.tags.includes(checkbox.value);
    });

    // Set micronutrients
    if (recipe.micronutrients) {
        document.getElementById('editRecipeIron').value = recipe.micronutrients.iron || 0;
        document.getElementById('editRecipeCalcium').value = recipe.micronutrients.calcium || 0;
        document.getElementById('editRecipeVitaminC').value = recipe.micronutrients.vitaminC || 0;
        document.getElementById('editRecipeVitaminD').value = recipe.micronutrients.vitaminD || 0;
    }

    // Show modal
    document.getElementById('editRecipeModal').classList.add('active');
}

function closeEditRecipeModal() {
    document.getElementById('editRecipeModal').classList.remove('active');
}

function updateRecipe(e) {
    e.preventDefault();

    const recipeId = document.getElementById('editRecipeId').value;

    // Get form values
    const name = document.getElementById('editRecipeName').value;
    const category = document.getElementById('editRecipeCategory').value;
    const prepTime = parseInt(document.getElementById('editRecipePrepTime').value);
    const calories = parseInt(document.getElementById('editRecipeCalories').value);
    const protein = parseFloat(document.getElementById('editRecipeProtein').value);
    const carbs = parseFloat(document.getElementById('editRecipeCarbs').value);
    const fat = parseFloat(document.getElementById('editRecipeFat').value);
    const fiber = parseFloat(document.getElementById('editRecipeFiber').value) || 0;

    // Get ingredients
    const ingredientsText = document.getElementById('editRecipeIngredients').value;
    const ingredients = ingredientsText.split('\n').filter(line => line.trim() !== '');

    const instructions = document.getElementById('editRecipeInstructions').value;

    // Get selected tags
    const tags = [];
    document.querySelectorAll('.edit-recipe-tag:checked').forEach(checkbox => {
        tags.push(checkbox.value);
    });

    // Get micronutrients
    const micronutrients = {
        iron: parseFloat(document.getElementById('editRecipeIron').value) || 0,
        calcium: parseFloat(document.getElementById('editRecipeCalcium').value) || 0,
        vitaminC: parseFloat(document.getElementById('editRecipeVitaminC').value) || 0,
        vitaminD: parseFloat(document.getElementById('editRecipeVitaminD').value) || 0
    };

    // Update recipe object
    const updatedRecipe = {
        id: recipeId,
        name,
        category,
        calories,
        protein,
        carbs,
        fat,
        fiber,
        prepTime,
        ingredients,
        instructions,
        tags,
        micronutrients
    };

    // Update in recipes database
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    const recipeIndex = recipes.findIndex(r => r.id === recipeId);

    if (recipeIndex !== -1) {
        recipes[recipeIndex] = updatedRecipe;
        localStorage.setItem('recipes', JSON.stringify(recipes));

        // Close modal and refresh
        closeEditRecipeModal();
        loadRecipes();
        alert('Recipe updated successfully!');
    } else {
        alert('Error updating recipe');
    }
}

// Delete Recipe Function
function deleteRecipe(recipeId) {
    if (!confirm('Are you sure you want to delete this recipe? This action cannot be undone.')) {
        return;
    }

    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    const recipe = recipes.find(r => r.id === recipeId);

    if (!recipe) {
        alert('Recipe not found');
        return;
    }

    // Check if recipe is used in any meal plans
    if (currentUser.mealPlans) {
        const isUsedInPlans = currentUser.mealPlans.some(plan => plan.meal.id === recipeId);

        if (isUsedInPlans) {
            const confirmDelete = confirm(
                `Warning: "${recipe.name}" is currently used in your meal plan.\n\n` +
                `Deleting it will remove it from your meal plans. Continue?`
            );

            if (!confirmDelete) {
                return;
            }

            // Remove from meal plans
            currentUser.mealPlans = currentUser.mealPlans.filter(plan => plan.meal.id !== recipeId);
            saveCurrentUser();
        }
    }

    // Remove recipe
    const updatedRecipes = recipes.filter(r => r.id !== recipeId);
    localStorage.setItem('recipes', JSON.stringify(updatedRecipes));

    loadRecipes();
    alert('Recipe deleted successfully!');
    speak(`Recipe ${recipe.name} has been deleted`);
}

// Meal Planner
function loadPlanner() {
    renderCalendar();
}

function setPlannerView(view) {
    plannerView = view;
    document.querySelectorAll('.view-toggle .btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    renderCalendar();
}

function renderCalendar() {
    const calendar = document.getElementById('plannerCalendar');

    if (plannerView === 'weekly') {
        renderWeeklyView(calendar);
    } else {
        renderDailyView(calendar);
    }
}

function renderWeeklyView(container) {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

    let html = '<div class="calendar">';
    html += '<div class="calendar-header"><h3>Weekly Meal Plan</h3></div>';
    html += '<div class="calendar-grid weekly-view">';

    days.forEach((day, index) => {
        html += `<div class="day-column">`;
        html += `<div class="day-header">${day}</div>`;

        mealTypes.forEach(mealType => {
            const dateKey = getDateKey(index);
            const meal = getMealForSlot(dateKey, mealType.toLowerCase());

            html += `<div class="meal-slot ${meal ? 'filled' : ''}" onclick="selectMeal('${dateKey}', '${mealType.toLowerCase()}')">`;
            html += `<div class="meal-type">${mealType}</div>`;
            if (meal) {
                html += `<div class="meal-name">${meal.name}</div>`;
                html += `<div class="meal-calories">${meal.calories} cal</div>`;
            } else {
                html += `<div class="meal-name">+ Add meal</div>`;
            }
            html += `</div>`;
        });

        html += `</div>`;
    });

    html += '</div></div>';
    container.innerHTML = html;
}

function renderDailyView(container) {
    const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
    const dateKey = getDateKey(0);

    let html = '<div class="calendar">';
    html += '<div class="calendar-header"><h3>Today\'s Meal Plan</h3></div>';
    html += '<div class="calendar-grid daily-view">';
    html += `<div class="day-column">`;

    mealTypes.forEach(mealType => {
        const meal = getMealForSlot(dateKey, mealType.toLowerCase());

        html += `<div class="meal-slot ${meal ? 'filled' : ''}" onclick="selectMeal('${dateKey}', '${mealType.toLowerCase()}')">`;
        html += `<div class="meal-type">${mealType}</div>`;
        if (meal) {
            html += `<div class="meal-name">${meal.name}</div>`;
            html += `<div class="meal-calories">${meal.calories} cal</div>`;
        } else {
            html += `<div class="meal-name">+ Add meal</div>`;
        }
        html += `</div>`;
    });

    html += `</div></div></div>`;
    container.innerHTML = html;
}

function getDateKey(dayOffset) {
    const date = new Date();
    date.setDate(date.getDate() + dayOffset);
    return date.toISOString().split('T')[0];
}

function getMealForSlot(dateKey, mealType) {
    if (!currentUser.mealPlans) currentUser.mealPlans = [];
    const plan = currentUser.mealPlans.find(p => p.date === dateKey && p.mealType === mealType);
    return plan ? plan.meal : null;
}

function selectMeal(dateKey, mealType) {
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    const categoryMap = {
        'breakfast': 'breakfast',
        'lunch': 'lunch',
        'dinner': 'dinner',
        'snack': 'snack'
    };

    const filteredRecipes = recipes.filter(r => r.category === categoryMap[mealType]);

    let selection = prompt(`Select a meal for ${mealType}:\n\n` +
        filteredRecipes.map((r, i) => `${i + 1}. ${r.name} (${r.calories} cal)`).join('\n') +
        '\n\nEnter number (or 0 to remove):');

    if (selection === null) return;

    const index = parseInt(selection) - 1;

    if (selection === '0') {
        removeMeal(dateKey, mealType);
    } else if (index >= 0 && index < filteredRecipes.length) {
        addMealToPlan(dateKey, mealType, filteredRecipes[index]);
    }

    renderCalendar();
}

function addMealToPlan(dateKey, mealType, meal) {
    if (!currentUser.mealPlans) currentUser.mealPlans = [];

    const existingIndex = currentUser.mealPlans.findIndex(p => p.date === dateKey && p.mealType === mealType);

    const planEntry = {
        date: dateKey,
        mealType: mealType,
        meal: {
            id: meal.id,
            name: meal.name,
            calories: meal.calories,
            protein: meal.protein,
            carbs: meal.carbs,
            fat: meal.fat
        }
    };

    if (existingIndex >= 0) {
        currentUser.mealPlans[existingIndex] = planEntry;
    } else {
        currentUser.mealPlans.push(planEntry);
    }

    saveCurrentUser();
}

function removeMeal(dateKey, mealType) {
    if (!currentUser.mealPlans) return;
    currentUser.mealPlans = currentUser.mealPlans.filter(p => !(p.date === dateKey && p.mealType === mealType));
    saveCurrentUser();
}

function saveCurrentUser() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex] = currentUser;
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }
}

// Nutrition Tracker
function loadNutrition() {
    const today = getDateKey(0);
    const todaysMeals = currentUser.mealPlans ? currentUser.mealPlans.filter(p => p.date === today) : [];

    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;

    todaysMeals.forEach(plan => {
        totalCalories += plan.meal.calories || 0;
        totalProtein += plan.meal.protein || 0;
        totalCarbs += plan.meal.carbs || 0;
        totalFat += plan.meal.fat || 0;
    });

    const targetCalories = currentUser.profile?.calculatedMetrics?.targetCalories || 2000;
    const targetProtein = currentUser.profile?.calculatedMetrics?.proteinGrams || 150;
    const targetCarbs = currentUser.profile?.calculatedMetrics?.carbGrams || 200;
    const targetFat = currentUser.profile?.calculatedMetrics?.fatGrams || 65;

    // Display nutrition summary
    document.getElementById('nutritionSummary').innerHTML = `
        <div class="nutrition-bar">
            <div class="nutrition-bar-header">
                <span>Calories</span>
                <span>${totalCalories} / ${targetCalories}</span>
            </div>
            <div class="nutrition-bar-fill">
                <div class="nutrition-bar-progress" style="width: ${Math.min(100, (totalCalories / targetCalories) * 100)}%">
                    ${Math.round((totalCalories / targetCalories) * 100)}%
                </div>
            </div>
        </div>
    `;

    // Display macro breakdown
    document.getElementById('macroBreakdown').innerHTML = `
        <div class="macro-chart">
            <div class="macro-item">
                <div class="macro-value">${totalProtein}g</div>
                <div class="macro-label">Protein</div>
                <div style="font-size: 0.9em; color: #666;">Target: ${targetProtein}g</div>
            </div>
            <div class="macro-item">
                <div class="macro-value">${totalCarbs}g</div>
                <div class="macro-label">Carbs</div>
                <div style="font-size: 0.9em; color: #666;">Target: ${targetCarbs}g</div>
            </div>
            <div class="macro-item">
                <div class="macro-value">${totalFat}g</div>
                <div class="macro-label">Fat</div>
                <div style="font-size: 0.9em; color: #666;">Target: ${targetFat}g</div>
            </div>
        </div>
    `;

    // Display micronutrients
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    let totalIron = 0, totalCalcium = 0, totalVitaminC = 0;

    todaysMeals.forEach(plan => {
        const recipe = recipes.find(r => r.id === plan.meal.id);
        if (recipe && recipe.micronutrients) {
            totalIron += recipe.micronutrients.iron || 0;
            totalCalcium += recipe.micronutrients.calcium || 0;
            totalVitaminC += recipe.micronutrients.vitaminC || 0;
        }
    });

    document.getElementById('micronutrients').innerHTML = `
        <div class="micro-grid">
            <div class="micro-item">
                <span>Iron</span>
                <span>${totalIron.toFixed(1)}mg</span>
            </div>
            <div class="micro-item">
                <span>Calcium</span>
                <span>${totalCalcium.toFixed(0)}mg</span>
            </div>
            <div class="micro-item">
                <span>Vitamin C</span>
                <span>${totalVitaminC.toFixed(0)}mg</span>
            </div>
            <div class="micro-item">
                <span>Fiber</span>
                <span>${(totalCarbs * 0.15).toFixed(0)}g</span>
            </div>
        </div>
    `;
}

// Grocery List
function removeQuantityFromProtein(ingredientText) {
    // Remove quantity measurements from protein ingredients
    // Patterns: "170g chicken", "6oz chicken", "1lb beef", etc.
    const quantityPattern = /^\d+(?:\.\d+)?\s*(?:g|grams?|oz|ounces?|lb|lbs|pounds?|kg)\.?\s+(.+)$/i;
    const match = ingredientText.match(quantityPattern);

    if (match) {
        return match[1]; // Return just the ingredient name
    }

    return ingredientText;
}

function generateGroceryList() {
    const weekStart = new Date();
    const groceryItems = {};

    for (let i = 0; i < 7; i++) {
        const dateKey = getDateKey(i);
        const dayMeals = currentUser.mealPlans ? currentUser.mealPlans.filter(p => p.date === dateKey) : [];

        dayMeals.forEach(plan => {
            const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
            const recipe = recipes.find(r => r.id === plan.meal.id);

            if (recipe && recipe.ingredients) {
                recipe.ingredients.forEach(ingredient => {
                    const category = categorizeIngredient(ingredient);

                    // Remove quantity from protein ingredients
                    let processedIngredient = ingredient;
                    if (category === 'Proteins') {
                        processedIngredient = removeQuantityFromProtein(ingredient);
                    }

                    if (!groceryItems[category]) groceryItems[category] = [];

                    const existingItem = groceryItems[category].find(item => item.name === processedIngredient);
                    if (existingItem) {
                        existingItem.count++;
                    } else {
                        groceryItems[category].push({ name: processedIngredient, count: 1, checked: false });
                    }
                });
            }
        });
    }

    displayGroceryList(groceryItems);
}

function categorizeIngredient(ingredient) {
    const lower = ingredient.toLowerCase();
    if (lower.includes('chicken') || lower.includes('beef') || lower.includes('turkey') || lower.includes('salmon') || lower.includes('tofu')) return 'Proteins';
    if (lower.includes('lettuce') || lower.includes('tomato') || lower.includes('spinach') || lower.includes('broccoli') || lower.includes('carrot')) return 'Vegetables';
    if (lower.includes('apple') || lower.includes('banana') || lower.includes('berries') || lower.includes('orange')) return 'Fruits';
    if (lower.includes('rice') || lower.includes('bread') || lower.includes('pasta') || lower.includes('oats') || lower.includes('quinoa')) return 'Grains';
    if (lower.includes('milk') || lower.includes('yogurt') || lower.includes('cheese')) return 'Dairy';
    return 'Other';
}

function displayGroceryList(items) {
    const container = document.getElementById('groceryList');
    let html = '';

    Object.keys(items).forEach(category => {
        html += `<div class="grocery-category">`;
        html += `<h3>${category}</h3>`;
        items[category].forEach((item, index) => {
            html += `<div class="grocery-item ${item.checked ? 'checked' : ''}" onclick="toggleGroceryItem('${category}', ${index})">`;
            html += `<input type="checkbox" ${item.checked ? 'checked' : ''}>`;
            html += `<span>${item.name} ${item.count > 1 ? '(x' + item.count + ')' : ''}</span>`;
            html += `</div>`;
        });
        html += `</div>`;
    });

    container.innerHTML = html;
    currentUser.currentGroceryList = items;
    saveCurrentUser();
}

function loadGroceryList() {
    if (currentUser.currentGroceryList) {
        displayGroceryList(currentUser.currentGroceryList);
    } else {
        document.getElementById('groceryList').innerHTML = '<p>No grocery list yet. Click "Generate from Meal Plan" to create one.</p>';
    }
}

function toggleGroceryItem(category, index) {
    if (!currentUser.currentGroceryList) return;
    currentUser.currentGroceryList[category][index].checked = !currentUser.currentGroceryList[category][index].checked;
    saveCurrentUser();
    displayGroceryList(currentUser.currentGroceryList);
}

function printGroceryList() {
    window.print();
}

// Dashboard
function loadDashboard() {
    loadWeeklyStats();
    loadCalorieChart();
    loadProgressChart();
    displayAISuggestions();
}

function loadWeeklyStats() {
    const stats = document.getElementById('weeklyStats');
    let totalCalories = 0;
    let mealsPlanned = 0;

    for (let i = 0; i < 7; i++) {
        const dateKey = getDateKey(i);
        const dayMeals = currentUser.mealPlans ? currentUser.mealPlans.filter(p => p.date === dateKey) : [];
        mealsPlanned += dayMeals.length;
        dayMeals.forEach(plan => {
            totalCalories += plan.meal.calories || 0;
        });
    }

    stats.innerHTML = `
        <div class="metric-item">
            <span class="metric-label">Meals Planned This Week:</span>
            <span class="metric-value">${mealsPlanned}</span>
        </div>
        <div class="metric-item">
            <span class="metric-label">Avg Daily Calories:</span>
            <span class="metric-value">${Math.round(totalCalories / 7)}</span>
        </div>
    `;
}

function loadCalorieChart() {
    const chart = document.getElementById('calorieChart');
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const targetCalories = currentUser.profile?.calculatedMetrics?.targetCalories || 2000;

    let html = '<div class="chart">';
    days.forEach((day, index) => {
        const dateKey = getDateKey(index);
        const dayMeals = currentUser.mealPlans ? currentUser.mealPlans.filter(p => p.date === dateKey) : [];
        let dayCalories = 0;
        dayMeals.forEach(plan => dayCalories += plan.meal.calories || 0);

        const percentage = Math.min(100, (dayCalories / targetCalories) * 100);

        html += `<div class="chart-bar">`;
        html += `<div class="chart-label">${day}</div>`;
        html += `<div class="chart-value">`;
        html += `<div class="chart-fill" style="width: ${percentage}%"></div>`;
        html += `</div>`;
        html += `<span style="margin-left: 10px; font-size: 0.9em;">${dayCalories} cal</span>`;
        html += `</div>`;
    });
    html += '</div>';

    chart.innerHTML = html;
}

function loadProgressChart() {
    const chart = document.getElementById('progressChart');
    const profile = currentUser.profile;

    if (!profile) {
        chart.innerHTML = '<p>Complete your profile to see progress tracking.</p>';
        return;
    }

    const goalText = profile.goal === 'weight_loss' ? 'Weight Loss Progress' :
                     profile.goal === 'muscle_gain' ? 'Muscle Gain Progress' : 'Maintenance';

    chart.innerHTML = `
        <h4>${goalText}</h4>
        <div class="metric-item">
            <span class="metric-label">Current Weight:</span>
            <span class="metric-value">${profile.weight} kg</span>
        </div>
        <div class="metric-item">
            <span class="metric-label">BMI:</span>
            <span class="metric-value">${profile.calculatedMetrics?.bmi || 'N/A'}</span>
        </div>
        <p style="margin-top: 1rem; color: #666; font-size: 0.9em;">Keep logging meals to track your progress over time!</p>
    `;
}

// AI Meal Suggestions
function generateAISuggestions() {
    displayAISuggestions();
}

function displayAISuggestions() {
    const suggestions = document.getElementById('aiSuggestions');
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    const profile = currentUser.profile;

    let filteredRecipes = [...recipes];

    if (profile && profile.dietPreferences) {
        filteredRecipes = recipes.filter(recipe => {
            return profile.dietPreferences.some(pref => recipe.tags.includes(pref));
        });
    }

    if (filteredRecipes.length === 0) {
        filteredRecipes = recipes;
    }

    const randomRecipes = filteredRecipes.sort(() => 0.5 - Math.random()).slice(0, 3);

    let html = '<h4>Recommended for You</h4>';
    randomRecipes.forEach(recipe => {
        const reason = getSuggestionReason(recipe, profile);
        html += `<div class="suggestion-item">`;
        html += `<div class="suggestion-title">${recipe.name}</div>`;
        html += `<div class="suggestion-reason">${reason}</div>`;
        html += `<div style="margin-top: 0.5rem; font-size: 0.9em;">${recipe.calories} cal | ${recipe.protein}g protein</div>`;
        html += `</div>`;
    });

    suggestions.innerHTML = html;
}

function getSuggestionReason(recipe, profile) {
    const reasons = [];

    if (profile) {
        if (profile.goal === 'weight_loss' && recipe.calories < 400) {
            reasons.push('Low calorie option for weight loss');
        } else if (profile.goal === 'muscle_gain' && recipe.protein > 25) {
            reasons.push('High protein for muscle building');
        }

        if (profile.dietPreferences) {
            const matchingPrefs = profile.dietPreferences.filter(pref => recipe.tags.includes(pref));
            if (matchingPrefs.length > 0) {
                reasons.push(`Matches your ${matchingPrefs.join(', ')} preference`);
            }
        }
    }

    if (reasons.length === 0) {
        reasons.push('Balanced nutrition and great taste');
    }

    return reasons[0];
}

// Meal Prep Mode
function loadMealPrep() {
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    const selector = document.getElementById('mealPrepSelector');

    let html = '';
    recipes.forEach(recipe => {
        html += `<div class="prep-meal-item">`;
        html += `<input type="checkbox" id="prep_${recipe.id}" value="${recipe.id}">`;
        html += `<label for="prep_${recipe.id}">${recipe.name} (${recipe.category})</label>`;
        html += `</div>`;
    });

    selector.innerHTML = html;
}

function createMealPrepPlan() {
    const selectedIds = [];
    const checkboxes = document.querySelectorAll('#mealPrepSelector input[type="checkbox"]:checked');
    checkboxes.forEach(cb => selectedIds.push(cb.value));

    if (selectedIds.length === 0) {
        alert('Please select at least one meal to prepare');
        return;
    }

    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    const selectedRecipes = recipes.filter(r => selectedIds.includes(r.id));

    let html = '<div class="meal-prep-plan"><h3>Your Meal Prep Plan</h3>';

    // Group ingredients
    const allIngredients = {};
    selectedRecipes.forEach(recipe => {
        recipe.ingredients.forEach(ing => {
            allIngredients[ing] = (allIngredients[ing] || 0) + 1;
        });
    });

    html += '<div class="prep-step"><h4>Step 1: Shopping List</h4><ul>';
    Object.keys(allIngredients).forEach(ing => {
        html += `<li>${ing} ${allIngredients[ing] > 1 ? '(x' + allIngredients[ing] + ')' : ''}</li>`;
    });
    html += '</ul></div>';

    html += '<div class="prep-step"><h4>Step 2: Preparation</h4><ul>';
    selectedRecipes.forEach((recipe, index) => {
        html += `<li><strong>${recipe.name}</strong> (${recipe.prepTime} min)<br>${recipe.instructions}</li>`;
    });
    html += '</ul></div>';

    html += '<div class="prep-step"><h4>Step 3: Storage Tips</h4>';
    html += '<p>Store meals in airtight containers. Most meals last 3-4 days in the refrigerator or can be frozen for up to 3 months.</p>';
    html += '</div></div>';

    document.getElementById('mealPrepPlan').innerHTML = html;
}

// Export Meal Plan
function exportMealPlan() {
    const weekStart = new Date();
    let exportText = 'WEEKLY MEAL PLAN\n';
    exportText += '==================\n\n';

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    for (let i = 0; i < 7; i++) {
        const dateKey = getDateKey(i);
        const dayMeals = currentUser.mealPlans ? currentUser.mealPlans.filter(p => p.date === dateKey) : [];

        exportText += `${days[i]} (${dateKey})\n`;
        exportText += '-'.repeat(40) + '\n';

        ['breakfast', 'lunch', 'dinner', 'snack'].forEach(mealType => {
            const meal = dayMeals.find(m => m.mealType === mealType);
            exportText += `${mealType.charAt(0).toUpperCase() + mealType.slice(1)}: `;
            if (meal) {
                exportText += `${meal.meal.name} (${meal.meal.calories} cal)\n`;
            } else {
                exportText += `Not planned\n`;
            }
        });

        exportText += '\n';
    }

    // Create downloadable file
    const blob = new Blob([exportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'meal-plan.txt';
    a.click();
    URL.revokeObjectURL(url);
}

// Challenges System
function initializeChallenges() {
    if (!localStorage.getItem('challengesDatabase')) {
        const defaultChallenges = [
            {
                id: '1',
                name: '7-Day Clean Eating Challenge',
                description: 'Eat whole, unprocessed foods for 7 consecutive days',
                type: '7day',
                duration: 7,
                icon: '🥗',
                badge: 'Clean Eater',
                badgeIcon: '⭐',
                requirements: [
                    'No processed foods',
                    'No added sugars',
                    'Whole grains only',
                    'Fresh fruits and vegetables',
                    'Lean proteins'
                ],
                points: 100
            },
            {
                id: '2',
                name: '7-Day Protein Power',
                description: 'Meet your daily protein target for 7 days straight',
                type: '7day',
                duration: 7,
                icon: '💪',
                badge: 'Protein Champion',
                badgeIcon: '🏆',
                requirements: [
                    'Meet daily protein goal',
                    'Track all meals',
                    'Stay within calorie target'
                ],
                points: 100
            },
            {
                id: '3',
                name: '7-Day Hydration Hero',
                description: 'Drink 8 glasses of water daily for 7 days',
                type: '7day',
                duration: 7,
                icon: '💧',
                badge: 'Hydration Master',
                badgeIcon: '💎',
                requirements: [
                    'Track water intake',
                    'Minimum 8 glasses daily',
                    'No sugary drinks'
                ],
                points: 75
            },
            {
                id: '4',
                name: '7-Day Meal Prep Master',
                description: 'Plan and prepare all meals in advance for one week',
                type: '7day',
                duration: 7,
                icon: '📅',
                badge: 'Prep Expert',
                badgeIcon: '🎯',
                requirements: [
                    'Plan all 7 days',
                    'Prep meals in advance',
                    'Stick to the plan'
                ],
                points: 120
            },
            {
                id: '5',
                name: '7-Day Veggie Victory',
                description: 'Eat 5+ servings of vegetables every day for a week',
                type: '7day',
                duration: 7,
                icon: '🥬',
                badge: 'Veggie Lover',
                badgeIcon: '🌟',
                requirements: [
                    'Minimum 5 veggie servings daily',
                    'Variety of colors',
                    'Track consumption'
                ],
                points: 90
            }
        ];
        localStorage.setItem('challengesDatabase', JSON.stringify(defaultChallenges));
    }
}

function loadChallenges() {
    if (!currentUser.challenges) {
        currentUser.challenges = {
            active: [],
            completed: [],
            badges: [],
            totalPoints: 0
        };
        saveCurrentUser();
    }

    displayBadges();
    displayAvailableChallenges();
    displayActiveChallenges();
    displayCompletedChallenges();
}

function displayBadges() {
    const container = document.getElementById('badgeDisplay');
    const badges = currentUser.challenges?.badges || [];

    if (badges.length === 0) {
        container.innerHTML = '<p style="color: #666;">Complete challenges to earn badges!</p>';
        return;
    }

    let html = '<div class="badges-container">';
    badges.forEach(badge => {
        html += `
            <div class="badge-item">
                <div class="badge-icon">${badge.icon}</div>
                <div class="badge-name">${badge.name}</div>
                <div class="badge-date">${new Date(badge.earnedDate).toLocaleDateString()}</div>
            </div>
        `;
    });
    html += '</div>';
    html += `<div class="total-points">Total Points: ${currentUser.challenges.totalPoints || 0} 🏅</div>`;

    container.innerHTML = html;
}

function displayAvailableChallenges() {
    const container = document.getElementById('availableChallenges');
    const allChallenges = JSON.parse(localStorage.getItem('challengesDatabase') || '[]');
    const activeChallengeIds = (currentUser.challenges?.active || []).map(c => c.id);
    const completedChallengeIds = (currentUser.challenges?.completed || []).map(c => c.challengeId);

    const available = allChallenges.filter(c =>
        !activeChallengeIds.includes(c.id) && !completedChallengeIds.includes(c.id)
    );

    if (available.length === 0) {
        container.innerHTML = '<p style="color: #666;">No available challenges. Great job!</p>';
        return;
    }

    let html = '';
    available.forEach(challenge => {
        html += `
            <div class="challenge-card">
                <div class="challenge-icon">${challenge.icon}</div>
                <h4>${challenge.name}</h4>
                <p>${challenge.description}</p>
                <div class="challenge-requirements">
                    <strong>Requirements:</strong>
                    <ul>
                        ${challenge.requirements.map(req => `<li>${req}</li>`).join('')}
                    </ul>
                </div>
                <div class="challenge-points">Reward: ${challenge.points} points + ${challenge.badgeIcon} ${challenge.badge} badge</div>
                <button class="btn btn-primary" onclick="startChallenge('${challenge.id}')">Start Challenge</button>
            </div>
        `;
    });

    container.innerHTML = html;
}

function displayActiveChallenges() {
    const container = document.getElementById('activeChallenges');
    const active = currentUser.challenges?.active || [];

    if (active.length === 0) {
        container.innerHTML = '<p style="color: #666;">No active challenges. Start one from the available challenges!</p>';
        return;
    }

    let html = '';
    active.forEach(challenge => {
        const progress = calculateChallengeProgress(challenge);
        const progressPercent = (progress.completed / progress.total) * 100;

        html += `
            <div class="challenge-active-card">
                <div class="challenge-active-header">
                    <span class="challenge-icon">${challenge.icon}</span>
                    <h4>${challenge.name}</h4>
                </div>
                <p>${challenge.description}</p>
                <div class="challenge-progress">
                    <div class="progress-header">
                        <span>Day ${progress.completed} of ${progress.total}</span>
                        <span>${Math.round(progressPercent)}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progressPercent}%"></div>
                    </div>
                </div>
                <div class="challenge-daily-check">
                    ${generateDailyCheckboxes(challenge, progress)}
                </div>
                <div class="challenge-actions">
                    <button class="btn btn-primary" onclick="logChallengeProgress('${challenge.id}')">Log Today's Progress</button>
                    <button class="btn btn-danger" onclick="abandonChallenge('${challenge.id}')">Abandon</button>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function generateDailyCheckboxes(challenge, progress) {
    let html = '<div class="daily-progress">';
    for (let i = 0; i < challenge.duration; i++) {
        const isCompleted = i < progress.completed;
        const isToday = i === progress.completed;
        html += `
            <div class="day-checkbox ${isCompleted ? 'completed' : ''} ${isToday ? 'today' : ''}">
                <span>${isCompleted ? '✓' : i + 1}</span>
            </div>
        `;
    }
    html += '</div>';
    return html;
}

function calculateChallengeProgress(challenge) {
    const startDate = new Date(challenge.startDate);
    const today = new Date();
    const daysPassed = Math.floor((today - startDate) / (1000 * 60 * 60 * 24));
    const completed = Math.min(challenge.progress?.length || 0, challenge.duration);

    return {
        completed: completed,
        total: challenge.duration,
        daysPassed: daysPassed
    };
}

function displayCompletedChallenges() {
    const container = document.getElementById('completedChallenges');
    const completed = currentUser.challenges?.completed || [];

    if (completed.length === 0) {
        container.innerHTML = '<p style="color: #666;">No completed challenges yet. Keep going!</p>';
        return;
    }

    let html = '';
    completed.forEach(record => {
        html += `
            <div class="challenge-completed-card">
                <div class="challenge-completed-badge">${record.badgeIcon}</div>
                <div class="challenge-completed-info">
                    <h4>${record.name}</h4>
                    <p>Completed on ${new Date(record.completedDate).toLocaleDateString()}</p>
                    <span class="points-earned">+${record.points} points</span>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function startChallenge(challengeId) {
    const allChallenges = JSON.parse(localStorage.getItem('challengesDatabase') || '[]');
    const challenge = allChallenges.find(c => c.id === challengeId);

    if (!challenge) return;

    if (!currentUser.challenges) {
        currentUser.challenges = {
            active: [],
            completed: [],
            badges: [],
            totalPoints: 0
        };
    }

    const activeChallenge = {
        ...challenge,
        startDate: new Date().toISOString(),
        progress: []
    };

    currentUser.challenges.active.push(activeChallenge);
    saveCurrentUser();
    loadChallenges();
    alert(`Challenge "${challenge.name}" started! Good luck! 🎯`);
    speak(`You've started the ${challenge.name}. Good luck!`);
}

function logChallengeProgress(challengeId) {
    const activeIndex = currentUser.challenges.active.findIndex(c => c.id === challengeId);
    if (activeIndex === -1) return;

    const challenge = currentUser.challenges.active[activeIndex];
    const today = new Date().toISOString().split('T')[0];

    // Check if already logged today
    if (challenge.progress && challenge.progress.includes(today)) {
        alert('You already logged progress for today!');
        return;
    }

    if (!challenge.progress) {
        challenge.progress = [];
    }

    challenge.progress.push(today);

    // Check if challenge is complete
    if (challenge.progress.length >= challenge.duration) {
        completeChallenge(challengeId, activeIndex);
    } else {
        saveCurrentUser();
        loadChallenges();
        const remaining = challenge.duration - challenge.progress.length;
        alert(`Progress logged! ${remaining} days remaining. Keep it up! 💪`);
        speak(`Great job! ${remaining} days to go!`);
    }
}

function completeChallenge(challengeId, activeIndex) {
    const challenge = currentUser.challenges.active[activeIndex];

    // Add to completed
    currentUser.challenges.completed.push({
        challengeId: challenge.id,
        name: challenge.name,
        badgeIcon: challenge.badgeIcon,
        points: challenge.points,
        completedDate: new Date().toISOString()
    });

    // Add badge
    currentUser.challenges.badges.push({
        name: challenge.badge,
        icon: challenge.badgeIcon,
        earnedDate: new Date().toISOString()
    });

    // Add points
    currentUser.challenges.totalPoints = (currentUser.challenges.totalPoints || 0) + challenge.points;

    // Remove from active
    currentUser.challenges.active.splice(activeIndex, 1);

    saveCurrentUser();
    loadChallenges();

    alert(`🎉 Congratulations! You completed "${challenge.name}"!\n\nYou earned the "${challenge.badge}" badge and ${challenge.points} points!`);
    speak(`Congratulations! You completed the ${challenge.name} and earned the ${challenge.badge} badge!`);
}

function abandonChallenge(challengeId) {
    if (!confirm('Are you sure you want to abandon this challenge?')) return;

    const activeIndex = currentUser.challenges.active.findIndex(c => c.id === challengeId);
    if (activeIndex !== -1) {
        currentUser.challenges.active.splice(activeIndex, 1);
        saveCurrentUser();
        loadChallenges();
        alert('Challenge abandoned.');
    }
}

// Voice Assistant
function initializeVoiceAssistant() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        voiceRecognition = new SpeechRecognition();
        voiceRecognition.continuous = false;
        voiceRecognition.interimResults = false;
        voiceRecognition.lang = 'en-US';

        voiceRecognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            document.getElementById('voiceTranscript').textContent = `You said: "${transcript}"`;
            processVoiceCommand(transcript);
        };

        voiceRecognition.onerror = function(event) {
            document.getElementById('voiceStatus').textContent = 'Error: ' + event.error;
            document.getElementById('micStatus').textContent = '🎤 Start Listening';
        };

        voiceRecognition.onend = function() {
            document.getElementById('voiceStatus').textContent = 'Click the microphone to start';
            document.getElementById('micStatus').textContent = '🎤 Start Listening';
        };
    } else {
        console.log('Speech recognition not supported');
    }
}

function toggleVoiceAssistant() {
    const panel = document.getElementById('voicePanel');
    panel.classList.toggle('active');
}

function startVoiceRecognition() {
    if (!voiceRecognition) {
        alert('Voice recognition is not supported in your browser. Please use Chrome or Edge.');
        return;
    }

    try {
        document.getElementById('voiceStatus').textContent = 'Listening...';
        document.getElementById('micStatus').textContent = '🎤 Listening...';
        document.getElementById('voiceTranscript').textContent = '';
        document.getElementById('voiceResponse').textContent = '';
        voiceRecognition.start();
    } catch (error) {
        console.error('Voice recognition error:', error);
    }
}

function processVoiceCommand(command) {
    const lowerCommand = command.toLowerCase();
    let response = '';

    // Navigation commands
    if (lowerCommand.includes('dashboard') || lowerCommand.includes('home')) {
        showView('dashboard');
        response = 'Opening dashboard';
    } else if (lowerCommand.includes('profile')) {
        showView('profile');
        response = 'Opening your profile';
    } else if (lowerCommand.includes('meal plan') || lowerCommand.includes('planner')) {
        showView('planner');
        response = 'Opening meal planner';
    } else if (lowerCommand.includes('recipe')) {
        showView('recipes');
        response = 'Opening recipes';
    } else if (lowerCommand.includes('challenge')) {
        showView('challenges');
        response = 'Opening challenges';
    } else if (lowerCommand.includes('nutrition') || lowerCommand.includes('tracker')) {
        showView('nutrition');
        response = 'Opening nutrition tracker';
    } else if (lowerCommand.includes('grocery') || lowerCommand.includes('shopping')) {
        showView('grocery');
        response = 'Opening grocery list';
    }

    // Information commands
    else if (lowerCommand.includes('calorie') && lowerCommand.includes('target')) {
        const target = currentUser.profile?.calculatedMetrics?.targetCalories || 'not set';
        response = `Your daily calorie target is ${target} calories`;
    } else if (lowerCommand.includes('macro')) {
        const protein = currentUser.profile?.calculatedMetrics?.proteinGrams || 0;
        const carbs = currentUser.profile?.calculatedMetrics?.carbGrams || 0;
        const fat = currentUser.profile?.calculatedMetrics?.fatGrams || 0;
        response = `Your macros are ${protein} grams of protein, ${carbs} grams of carbs, and ${fat} grams of fat`;
    } else if (lowerCommand.includes('bmi')) {
        const bmi = currentUser.profile?.calculatedMetrics?.bmi || 'not calculated';
        response = `Your BMI is ${bmi}`;
    } else if (lowerCommand.includes('goal')) {
        const goal = currentUser.profile?.goal || 'not set';
        response = `Your goal is ${goal.replace('_', ' ')}`;
    }

    // Action commands
    else if (lowerCommand.includes('generate') && lowerCommand.includes('grocery')) {
        generateGroceryList();
        response = 'Generating your grocery list';
    } else if (lowerCommand.includes('export') || lowerCommand.includes('download')) {
        exportMealPlan();
        response = 'Exporting your meal plan';
    }

    else {
        response = 'Sorry, I didn\'t understand that command. Try saying "show dashboard" or "what\'s my calorie target?"';
    }

    document.getElementById('voiceResponse').textContent = response;
    speak(response);
}

function speak(text) {
    if (voiceSynthesis) {
        // Cancel any ongoing speech
        voiceSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        voiceSynthesis.speak(utterance);
    }
}
