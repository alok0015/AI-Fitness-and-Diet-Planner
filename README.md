# NutriPlan - Smart Meal Planning Website

A comprehensive meal planning web application with nutrition tracking, AI-powered suggestions, and meal prep features.

## Features

### User Authentication
- Login and registration system
- Secure local storage of user data
- Session management

### User Profile
- Age, weight, height, and gender collection
- Fitness goals (weight loss, muscle gain, maintenance)
- Activity level tracking
- Diet preferences (vegetarian, vegan, gluten-free, dairy-free, keto, paleo)
- Allergy tracking
- Automatic calculation of:
  - BMI (Body Mass Index)
  - BMR (Basal Metabolic Rate)
  - TDEE (Total Daily Energy Expenditure)
  - Target calories based on goals
  - Macronutrient targets (protein, carbs, fats)

### Meal Planner
- Weekly view: Plan all meals for the entire week
- Daily view: Focus on today's meals
- Interactive calendar interface
- Meal types: Breakfast, Lunch, Dinner, Snack
- Easy meal selection from recipe database
- Persistent meal plans (saved and editable)

### Recipe Database
- 20 pre-loaded authentic Indian recipes
- **Add your own custom recipes** with full nutrition details
- **Edit existing recipes** - Modify any recipe with pre-populated form
- **Delete recipes** - Remove recipes with safety checks
- Categories: Breakfast, Lunch, Dinner, Snack
- Authentic Indian cuisine with traditional meals
- Detailed nutrition info for each recipe:
  - Calories
  - Protein, Carbs, Fat
  - Fiber
  - Micronutrients (Iron, Calcium, Vitamin C, Vitamin D, etc.)
- Search functionality
- Filter by meal type
- Recipe details with ingredients and instructions
- Diet preference tags
- Custom recipe form with:
  - Multiple ingredients support
  - Cooking instructions
  - Prep time tracking
  - Complete macro and micronutrient input
- Smart deletion: Warns if recipe is used in meal plans

### Nutrition Tracker
- Daily calorie tracking
- Progress bars showing calories vs target
- Macronutrient breakdown (protein, carbs, fat)
- Micronutrient tracking
- Real-time updates based on meal plan

### Grocery List Generator
- Automatic generation from weekly meal plan
- **Smart protein display**: Quantities removed from protein items for cleaner display
- Categorized by food type:
  - Proteins (displayed without quantities)
  - Vegetables
  - Fruits
  - Grains
  - Dairy
  - Other
- Ingredient quantity tracking for non-protein items
- Interactive checkboxes to mark items
- Print-friendly format

### AI-Powered Meal Suggestions
- Personalized recommendations based on:
  - Fitness goals
  - Diet preferences
  - Calorie targets
  - Protein requirements
- Diverse Indian cuisine options
- Smart reasoning for suggestions
- Refresh for new suggestions

### Progress Dashboard
- Weekly overview statistics
- Daily calorie charts
- Progress tracking based on goals
- Visual charts and metrics
- Meal planning completion status

### Meal Prep Mode
- Select multiple recipes for batch cooking
- Consolidated shopping list
- Step-by-step preparation guide
- Storage tips
- Time optimization

### Gamified Challenges
- **5 Different 7-Day Challenges**:
  - Clean Eating Challenge
  - Protein Power Challenge
  - Hydration Hero Challenge
  - Meal Prep Master Challenge
  - Veggie Victory Challenge
- **Badge System**: Earn unique badges for completing challenges
- **Points System**: Track your achievement points
- **Progress Bars**: Visual progress tracking for each active challenge
- **Daily Check-ins**: Log daily progress with interactive checkboxes
- **Challenge History**: View all completed challenges

### Voice Assistant
- **Hands-free Navigation**: Use voice commands to navigate the app
- **Web Speech API Integration**: Built-in speech recognition and synthesis
- **Voice Commands**:
  - "Show me the dashboard"
  - "Open recipes"
  - "What's my calorie target?"
  - "Show my meal plan"
  - "Open challenges"
  - "What are my macros?"
  - "Generate grocery list"
- **Voice Feedback**: Audio responses to your commands
- **Real-time Transcript**: See what you said
- **Works in Chrome & Edge**: Best experience in modern browsers

### Advanced Features
- **Portion Control**: Integrated into nutrition calculations
- **Export/Print**: Download meal plans as text files
- **Local Storage**: All data saved locally, edit and revisit anytime
- **Responsive Design**: Works on desktop and mobile devices
- **Print Optimization**: Grocery lists and meal plans print beautifully

## How to Use

1. **Getting Started**
   - Open `index.html` in your web browser
   - Register a new account with your email and password
   - Login with your credentials

2. **Set Up Your Profile**
   - Click "Profile" in the navigation
   - Enter your age, weight, height, and gender
   - Select your fitness goal
   - Choose your activity level
   - Select diet preferences and allergies
   - Click "Save Profile"
   - Your calorie and macro targets will be automatically calculated

3. **Browse, Add, Edit, and Delete Recipes**
   - Click "Recipes" to view the recipe database
   - Use the search bar to find specific recipes
   - Filter by meal type (breakfast, lunch, dinner, snack)
   - Click on any recipe card to view details
   - **Add New Recipe**: Click "Add Recipe" button
     - Enter recipe name, category, and prep time
     - Add complete nutrition information (calories, protein, carbs, fat, fiber)
     - List ingredients (one per line)
     - Write cooking instructions
     - Select diet tags (vegetarian, vegan, gluten-free, etc.)
     - Optionally add micronutrient data
     - Click "Save Recipe" to add it to your database
   - **Edit Recipe**: Click the ✏️ (pencil) icon on any recipe card
     - Form pre-populated with existing data
     - Make your changes
     - Click "Update Recipe" to save changes
   - **Delete Recipe**: Click the 🗑️ (trash) icon on any recipe card
     - Confirm deletion
     - If recipe is used in meal plans, you'll get a warning
     - Recipe will be removed from database and meal plans

4. **Plan Your Meals**
   - Click "Meal Planner"
   - Toggle between daily and weekly views
   - Click on any meal slot (e.g., Monday Breakfast)
   - Select a recipe from the filtered list (including your custom recipes)
   - Your meal plan is automatically saved

5. **Track Nutrition**
   - Click "Nutrition" to view today's nutrition
   - See calories consumed vs target
   - View macronutrient breakdown
   - Monitor micronutrients

6. **Generate Grocery List**
   - Click "Grocery List"
   - Click "Generate from Meal Plan"
   - View ingredients organized by category
   - Protein items display without quantities for easier shopping (e.g., "170g grilled chicken breast" → "grilled chicken breast")
   - Other ingredients keep their measurements
   - Check off items as you shop
   - Click "Print List" for a physical copy

7. **View Dashboard**
   - Click "Dashboard" for an overview
   - See weekly statistics
   - View calorie trends
   - Get AI-powered meal suggestions
   - Click "Get New Suggestions" for fresh ideas

8. **Meal Prep Mode**
   - Click "Meal Planner" then "Meal Prep Mode"
   - Select recipes you want to batch prepare (custom or default)
   - Click "Create Prep Plan"
   - Follow the consolidated shopping list and instructions

9. **Export Your Plan**
   - From the Meal Planner view
   - Click "Export Plan"
   - A text file will download with your weekly meal plan

10. **Join Challenges**
    - Click "Challenges" in the navigation
    - Browse available 7-day challenges
    - Click "Start Challenge" on any challenge
    - Log your daily progress by clicking "Log Today's Progress"
    - Complete all 7 days to earn badges and points
    - View your earned badges and total points
    - Track active challenges with visual progress bars

11. **Use Voice Assistant**
    - Click the microphone button (🎤) in the top navigation
    - The voice panel will slide in from the right
    - Click "Start Listening" button
    - Speak your command clearly
    - View the transcript and response
    - Voice assistant will speak the response back to you
    - Try commands like "What's my calorie target?" or "Show recipes"

## Technical Details

- **Technology**: Pure HTML, CSS, and JavaScript (no frameworks required)
- **Storage**: Browser localStorage for data persistence
- **Voice Technology**: Web Speech API (SpeechRecognition & SpeechSynthesis)
- **Compatibility**: Modern web browsers (Chrome, Firefox, Safari, Edge)
  - Voice Assistant works best in Chrome and Edge
- **No Backend Required**: Runs entirely in the browser
- **Gamification**: Custom challenge tracking system with badge rewards

## Calorie Calculation Details

The app uses scientifically-backed formulas:

- **BMR Calculation**: Mifflin-St Jeor Equation
  - Male: (10 × weight) + (6.25 × height) - (5 × age) + 5
  - Female: (10 × weight) + (6.25 × height) - (5 × age) - 161

- **TDEE**: BMR × Activity Level Multiplier
  - Sedentary: 1.2
  - Light: 1.375
  - Moderate: 1.55
  - Active: 1.725
  - Very Active: 1.9

- **Goal Adjustments**:
  - Weight Loss: TDEE - 500 calories
  - Muscle Gain: TDEE + 300 calories
  - Maintenance: TDEE

- **Macro Ratios**:
  - Weight Loss: 35% protein, 35% carbs, 30% fat
  - Muscle Gain: 30% protein, 45% carbs, 25% fat
  - Maintenance: 30% protein, 40% carbs, 30% fat

## Data Privacy

All data is stored locally in your browser. No information is sent to external servers. Your data remains on your device.

## Future Enhancements

Potential additions:
- More recipes
- Recipe creation feature
- Advanced progress charts
- Social sharing
- Integration with fitness trackers
- Mobile app version
- Barcode scanner for food logging

## Support

For issues or questions, refer to the app's interface which is designed to be intuitive and user-friendly.

---

Enjoy planning your meals and achieving your health goals with NutriPlan!
