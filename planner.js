console.log("PLANNER.JS LOADED")

// Meal Planner CRUD Operations
let mealPlans = JSON.parse(localStorage.getItem('mealPlans') || '[]')
let favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
let editingId = null

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const meals = ['Breakfast', 'Lunch', 'Dinner', 'Snack']

document.addEventListener('DOMContentLoaded', () => {
    displayMealGrid()
    displayFavoritesQuick()
    
    document.getElementById('save-meal').addEventListener('click', saveMeal)
    document.getElementById('cancel-edit').addEventListener('click', cancelEdit)
    document.getElementById('week-select').addEventListener('change', displayMealGrid)

    document.getElementById("meal-name").addEventListener("focus", function () {
      console.log("meal-name focused")
    })
    document.getElementById("meal-name").addEventListener("keydown", function (e) {
      console.log("keydown:", e.key)
    })
})

// CREATE / UPDATE meal
function saveMeal() {
    const day = document.getElementById('meal-day').value
    const time = document.getElementById('meal-time').value
    const name = document.getElementById('meal-name').value.trim()
    const notes = document.getElementById('meal-notes').value.trim()
    
    if (!name) {
        alert('Please enter a meal name')
        return
    }
    
    const mealData = {
        id: editingId || Date.now().toString(),
        day,
        time,
        name,
        notes,
        week: document.getElementById('week-select').value
    }
    
    if (editingId) {
        // UPDATE: Find and replace existing meal in planner
        const index = mealPlans.findIndex(m => m.id === editingId)
        if (index !== -1) {
            mealPlans[index] = mealData
        }
    } else {
        // CREATE: Add new meal in planner 
        mealPlans.push(mealData)
    }
    
    // Save to localStorage
    localStorage.setItem('mealPlans', JSON.stringify(mealPlans))
    
    // Reset form
    resetForm()
    
    // Refresh display
    displayMealGrid()
}

// READ: Display meal grid in planner
function displayMealGrid() {
    const week = document.getElementById('week-select').value
    const filteredPlans = mealPlans.filter(p => p.week === week)
    
    let html = '<div class="grid-header"></div>'
    
    // Day headers
    days.forEach(day => {
        html += `<div class="grid-header">${day}</div>`
    })
    
    // Meal rows
    meals.forEach(mealTime => {
        html += `<div class="time-slot">${mealTime}</div>`
        
        days.forEach(day => {
            const meal = filteredPlans.find(p => p.day === day && p.time === mealTime)
            
            if (meal) {
                html += `
                    <div class="meal-cell has-meal" data-id="${meal.id}">
                        <div class="meal-name">${meal.name}</div>
                        ${meal.notes ? `<div class="meal-notes">${meal.notes.substring(0, 30)}${meal.notes.length > 30 ? '...' : ''}</div>` : ''}
                        <div class="cell-actions">
                            <button class="cell-btn" onclick="editMeal('${meal.id}')" title="Edit">✎</button>
                            <button class="cell-btn" onclick="deleteMeal('${meal.id}')" title="Delete">✕</button>
                        </div>
                    </div>
                `
            } else {
                html += `
                    <div class="meal-cell" onclick="quickAdd('${day}', '${mealTime}')">
                        <div style="color: #666; font-size: 12px; text-align: center;">Click to add</div>
                    </div>
                `
            }
        })
    })
    
    document.getElementById('meal-grid').innerHTML = html
}

// UPDATE: Edit meal in planner
window.editMeal = function(id) {
    const meal = mealPlans.find(m => m.id === id)
    if (meal) {
        editingId = id
        document.getElementById('meal-day').value = meal.day
        document.getElementById('meal-time').value = meal.time
        document.getElementById('meal-name').value = meal.name
        document.getElementById('meal-notes').value = meal.notes || ''
        document.getElementById('form-title').textContent = 'Edit Meal'
        document.getElementById('cancel-edit').style.display = 'inline-block'
    }
}

// DELETE: Remove meal in planner
window.deleteMeal = function(id) {
    if (confirm('Are you sure you want to delete this meal?')) {
        mealPlans = mealPlans.filter(m => m.id !== id)
        localStorage.setItem('mealPlans', JSON.stringify(mealPlans))
        displayMealGrid()
        
        if (editingId === id) {
            resetForm()
        }
    }
}

// Quick add from clicked cell
window.quickAdd = function(day, time) {
    document.getElementById('meal-day').value = day
    document.getElementById('meal-time').value = time
    document.getElementById('meal-name').focus()
}

// Quick add from favorites
window.quickAddFromFavorites = function(mealName) {
    document.getElementById('meal-name').value = mealName
}

// Display favorites for quick add
function displayFavoritesQuick() {
    if (favorites.length === 0) {
        document.getElementById('favorites-quick').innerHTML = '<p>No favorites yet. Save meals from Discover page.</p>'
        return
    }
    
    let html = ''
    favorites.slice(0, 8).forEach(meal => {
        html += `<span class="favorite-item" onclick="quickAddFromFavorites('${meal.strMeal}')">${meal.strMeal}</span>`
    })
    
    document.getElementById('favorites-quick').innerHTML = html
}

// Reset form
function resetForm() {
    editingId = null
    document.getElementById('meal-day').value = 'Monday'
    document.getElementById('meal-time').value = 'Breakfast'
    document.getElementById('meal-name').value = ''
    document.getElementById('meal-notes').value = ''
    document.getElementById('form-title').textContent = 'Add New Meal Plan'
    document.getElementById('cancel-edit').style.display = 'none'
}

// Cancel edit
function cancelEdit() {
    resetForm()
}

// Clear all plans for current week
window.clearWeek = function() {
    if (confirm('Clear all meals for this week?')) {
        const week = document.getElementById('week-select').value
        mealPlans = mealPlans.filter(p => p.week !== week)
        localStorage.setItem('mealPlans', JSON.stringify(mealPlans))
        displayMealGrid()
    }
}