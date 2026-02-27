var preferences = {
  dietary: [],
  allergies: [],
  calorieGoals: {
    breakfast: 400,
    lunch: 600,
    dinner: 700,
    snack: 200
  },
  defaultView: 'grid',
  defaultCuisine: ''
}

document.addEventListener('DOMContentLoaded', function () {
  loadPreferences()

  document.getElementById('save-preferences').addEventListener('click', savePreferences)
  document.getElementById('reset-preferences').addEventListener('click', resetPreferences)
})

// READ
function loadPreferences() {
  var saved = localStorage.getItem('preferences')
  if (saved) {
    preferences = JSON.parse(saved)
  }

  // dietary checkboxes
  var dietaryChecks = document.querySelectorAll('#dietary-group input')
  for (var i = 0; i < dietaryChecks.length; i++) {
    var cb = dietaryChecks[i]
    cb.checked = preferences.dietary.indexOf(cb.value) !== -1
  }

  // allergy checkboxes
  var allergyChecks = document.querySelectorAll('#allergies-group input')
  for (var j = 0; j < allergyChecks.length; j++) {
    var cb2 = allergyChecks[j]
    cb2.checked = preferences.allergies.indexOf(cb2.value) !== -1
  }

  // goals
  document.getElementById('breakfast-cal').value = preferences.calorieGoals.breakfast
  document.getElementById('lunch-cal').value = preferences.calorieGoals.lunch
  document.getElementById('dinner-cal').value = preferences.calorieGoals.dinner
  document.getElementById('snack-cal').value = preferences.calorieGoals.snack

  // default view / cuisine
  document.getElementById('default-view').value = preferences.defaultView
  document.getElementById('default-cuisine').value = preferences.defaultCuisine
}

// CREATE/UPDATE
function savePreferences() {
  var dietary = []
  var checkedDiet = document.querySelectorAll('#dietary-group input:checked')
  for (var i = 0; i < checkedDiet.length; i++) {
    dietary.push(checkedDiet[i].value)
  }

  var allergies = []
  var checkedAll = document.querySelectorAll('#allergies-group input:checked')
  for (var j = 0; j < checkedAll.length; j++) {
    allergies.push(checkedAll[j].value)
  }

  var calorieGoals = {
    breakfast: parseInt(document.getElementById('breakfast-cal').value, 10),
    lunch: parseInt(document.getElementById('lunch-cal').value, 10),
    dinner: parseInt(document.getElementById('dinner-cal').value, 10),
    snack: parseInt(document.getElementById('snack-cal').value, 10)
  }

  if (isNaN(calorieGoals.breakfast)) calorieGoals.breakfast = 400
  if (isNaN(calorieGoals.lunch)) calorieGoals.lunch = 600
  if (isNaN(calorieGoals.dinner)) calorieGoals.dinner = 700
  if (isNaN(calorieGoals.snack)) calorieGoals.snack = 200

  var defaultView = document.getElementById('default-view').value
  var defaultCuisine = document.getElementById('default-cuisine').value

  preferences = {
    dietary: dietary,
    allergies: allergies,
    calorieGoals: calorieGoals,
    defaultView: defaultView,
    defaultCuisine: defaultCuisine
  }

  localStorage.setItem('preferences', JSON.stringify(preferences))

  var message = document.getElementById('save-message')
  message.textContent = 'Preferences saved successfully!'
  message.style.color = '#4CAF50'

  setTimeout(function () {
    message.textContent = ''
  }, 3000)
}

// DELETE (reset)
function resetPreferences() {
  if (!confirm('Reset all preferences to default?')) return

  preferences = {
    dietary: [],
    allergies: [],
    calorieGoals: {
      breakfast: 400,
      lunch: 600,
      dinner: 700,
      snack: 200
    },
    defaultView: 'grid',
    defaultCuisine: ''
  }

  localStorage.setItem('preferences', JSON.stringify(preferences))
  loadPreferences()

  var message = document.getElementById('save-message')
  message.textContent = 'Preferences reset to default'
  message.style.color = '#ffd700'

  setTimeout(function () {
    message.textContent = ''
  }, 3000)
}

// Export for other pages
window.getPreferences = function () {
  return JSON.parse(localStorage.getItem('preferences') || '{}')
}