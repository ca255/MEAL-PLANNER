var currentMeals = []
var favorites = JSON.parse(localStorage.getItem("favorites") || "[]")

// Inputs
var searchInput = document.getElementById("search-input")
var categoryFilter = document.getElementById("category-filter")
var dietFilter = document.getElementById("diet-filter")
var searchBtn = document.getElementById("search-btn")

// UI areas
var resultsDiv = document.getElementById("results-container")
var vegCount = document.getElementById("veg-count")
var avgCalories = document.getElementById("avg-calories")
var recommendationDiv = document.getElementById("recommendation")

// Modal (still used when clicking Recommendation)
var mealModal = document.getElementById("meal-modal")
var modalBody = document.getElementById("modal-body")
var closeModal = document.querySelector(".modal-close")

// NAV 
document.getElementById("nav-home").addEventListener("click", function (e) {
  e.preventDefault();
  window.location.href = "index.html"
})
document.getElementById("nav-favorites").addEventListener("click", function (e) {
  e.preventDefault();
  window.location.href = "favorites.html"
})
document.getElementById("nav-planner").addEventListener("click", function (e) {
  e.preventDefault()
  window.location.href = "planner.html";
})
document.getElementById("nav-preferences").addEventListener("click", function (e) {
  e.preventDefault()
  window.location.href = "preferences.html"
})

// MODAL 
closeModal.addEventListener("click", function () {
  mealModal.style.display = "none"
})

window.addEventListener("click", function (e) {
  if (e.target === mealModal) {
    mealModal.style.display = "none"
  }
})

// LOAD 
// LOAD
document.addEventListener("DOMContentLoaded", function () {
  loadCategories()

  // search only on click/enter
  searchBtn.addEventListener("click", function () {
    runSearch()
  })

  searchInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") runSearch()
  })

  // click recommendation -> open recipe
  recommendationDiv.addEventListener("click", function () {
    if (currentMeals.length > 0) {
      var best = pickMostSuitableMeal(currentMeals)
      if (best) openRecipe(best.idMeal)
    }
  })

  // restore state when returning from recipe
  if (sessionStorage.getItem("returnToDiscover") === "yes") {
    sessionStorage.removeItem("returnToDiscover")
    
    searchInput.value = sessionStorage.getItem("lastQuery") || ""
    dietFilter.value = sessionStorage.getItem("lastDiet") || ""

    // category options loaded async, so delay a bit
    var lastCat = sessionStorage.getItem("lastCategory") || ""
    setTimeout(function () {
      categoryFilter.value = lastCat
      runSearch()

      var y = parseInt(sessionStorage.getItem("discoverScrollY") || "0", 10)
      setTimeout(function () {
        window.scrollTo(0, isNaN(y) ? 0 : y)
      }, 50)
    }, 250)

    return
  }

  // load random meals
  getRandomMeals(dietFilter.value)
})

  // random meals on start (but NOT when returning from Recipe page)
var skipRandom = sessionStorage.getItem("skipRandomOnce")
if (skipRandom === "yes") {
  sessionStorage.removeItem("skipRandomOnce")
} 
else {
  getRandomMeals(dietFilter.value)
}

// search only on click/enter
searchBtn.addEventListener("click", function () {
  runSearch()
})

searchInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter") runSearch()
})

// click recommendation -> open recipe
recommendationDiv.addEventListener("click", function () {
  if (currentMeals.length > 0) {
    var best = pickMostSuitableMeal(currentMeals)
    if (best) openRecipe(best.idMeal)
    }
  })


// FETCH (with retry) 
function fetchJson(url, retry) {
  return fetch(url)
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status)
      return res.json()
    })
    .catch(function (err) {
      if (retry) {
        // retry once
        return fetch(url).then(function (res2) {
          if (!res2.ok) throw new Error("HTTP " + res2.status)
          return res2.json()
        })
      }
      throw err
    })
}

// SEARCH 
function runSearch() {
  var query = searchInput.value.trim()
  var category = categoryFilter.value
  var diet = dietFilter.value

  if (query !== "") {
    searchMeals(query, category, diet)
    return
  }

  if (category !== "") {
    filterByCategory(category, diet)
    return
  }


  getRandomMeals(diet)
}

// CATEGORIES 
function loadCategories() {
  fetchJson("https://www.themealdb.com/api/json/v1/1/categories.php", true)
    .then(function (data) {
      if (!data || !data.categories) return

      categoryFilter.innerHTML = ""

      var first = document.createElement("option")
      first.value = ""
      first.textContent = "All Categories"
      categoryFilter.appendChild(first)

      for (var i = 0; i < data.categories.length; i++) {
        var name = data.categories[i].strCategory

        // exclude Vegetarian category (as you requested)
        if (name.toLowerCase() === "vegetarian") continue

        var opt = document.createElement("option")
        opt.value = name
        opt.textContent = name
        categoryFilter.appendChild(opt)
      }
    })
    .catch(function () {})
}

// RANDOM 
function getRandomMeals(diet) {
  resultsDiv.innerHTML = ""
  showMessage("Loading meals...")

  var meals = []
  var need = 6
  var done = 0

  for (var i = 0; i < need; i++) {
    fetchJson("https://www.themealdb.com/api/json/v1/1/random.php", true)
      .then(function (data) {
        done++
        if (data && data.meals && data.meals[0]) meals.push(data.meals[0])

        if (done === need) {
          meals = applyDietFilter(meals, diet)
          currentMeals = meals

          displayMeals(currentMeals)
          updateStats()
          showRecommendation(currentMeals)
        }
      })
      .catch(function () {
        done++
        if (done === need) showMessage("Error loading meals. Check your internet.")
      })
  }
}

// SEARCH BY NAME 
function searchMeals(query, category, diet) {
  resultsDiv.innerHTML = ""
  showMessage("Searching...")

  // 1) Try normal search by name
  fetchJson("https://www.themealdb.com/api/json/v1/1/search.php?s=" + encodeURIComponent(query), true)
    .then(function (data) {
      var meals = (data && data.meals) ? data.meals : []

      // 2) Fallback: if nothing found, try first-letter search 
      if (meals.length === 0 && query.length > 0) {
        return fetchJson("https://www.themealdb.com/api/json/v1/1/search.php?f=" + encodeURIComponent(query[0]), true)
          .then(function (dataF) {
            meals = (dataF && dataF.meals) ? dataF.meals : []
            return meals
          })
      }
      return meals
    })
    .then(function (meals) {
      // category filter with fallback
      if (category !== "") {
        var filtered = []
        for (var i = 0; i < meals.length; i++) {
          if (meals[i].strCategory === category) filtered.push(meals[i])
        }
        if (filtered.length > 0) meals = filtered
      }

      // diet filter (no return if no match)
      meals = applyDietFilter(meals, diet)

      // if empty, reset UI cleanly and STOP
      if (!meals || meals.length === 0) {
        currentMeals = []
        displayMeals([])
        updateStats()
        showRecommendation([])

        // if meal/diet/category tak selari or tak jumpa. like cat non-vege, but diet letak vege
        showMessage("No meals found. Try another keyword or change diet/category.")
        return
      }

      // success
      currentMeals = meals
      displayMeals(currentMeals)
      updateStats()
      showRecommendation(currentMeals)
    })
    // if no network connection
    .catch(function () {
      showMessage("Error loading meal. Try again (network issue).")
    })
}

// FILTER BY CATEGORY 
function filterByCategory(category, diet) {
  resultsDiv.innerHTML = ""
  showMessage("Loading category...")

  fetchJson("https://www.themealdb.com/api/json/v1/1/filter.php?c=" + encodeURIComponent(category), true)
    .then(function (data) {
      var list = (data && data.meals) ? data.meals : []

      if (list.length === 0) {
        currentMeals = []
        showMessage("No meals found in this category.")
        updateStats()
        showRecommendation([])
        return
      }

      var max = Math.min(list.length, 9)
      var fullMeals = []
      var done = 0

      for (var i = 0; i < max; i++) {
        (function (idMeal) {
          fetchJson("https://www.themealdb.com/api/json/v1/1/lookup.php?i=" + encodeURIComponent(idMeal), true)
            .then(function (data2) {
              done++
              if (data2 && data2.meals && data2.meals[0]) fullMeals.push(data2.meals[0])

              if (done === max) {
                fullMeals = applyDietFilter(fullMeals, diet)

                currentMeals = fullMeals
                displayMeals(currentMeals)
                updateStats()
                showRecommendation(currentMeals)

                if (currentMeals.length === 0) {
                  showMessage("No meals match this diet in this category.")
                }
              }
            })
            .catch(function () {
              done++
              if (done === max) {
                currentMeals = applyDietFilter(fullMeals, diet)
                displayMeals(currentMeals)
                updateStats()
                showRecommendation(currentMeals)
              }
            });
        })(list[i].idMeal)
      }
    })
    .catch(function () {
      showMessage("Error loading category. Try again (network issue).");
    })
}

// MEALS MENU 
function displayMeals(meals) {
  resultsDiv.innerHTML = ""

  if (!meals || meals.length === 0) {
    showMessage("No meals found.")
    return
  }

  for (var i = 0; i < meals.length; i++) {
    var meal = meals[i]

    var card = document.createElement("div")
    card.className = "meal-card"
    card.style.cursor = "pointer"

    // open recipe page
    card.addEventListener("click", (function (idMeal) {
      return function () {
        openRecipe(idMeal)
      }
    })(meal.idMeal))

    var img = document.createElement("img")
    img.src = meal.strMealThumb
    img.alt = meal.strMeal

    img.style.width = "100%"
    img.style.height = "220px"
    img.style.objectFit = "cover"
    img.style.borderRadius = "12px 12px 0 0"

    var info = document.createElement("div")
    info.className = "meal-info"

    var title = document.createElement("h3")
    title.textContent = meal.strMeal

    var meta = document.createElement("p")
    meta.textContent = (meal.strCategory || "—") + " | " + (meal.strArea || "—")
    meta.style.opacity = "0.85"

    info.appendChild(title)
    info.appendChild(meta)

    // vegetarian
    if (checkVegetarian(meal)) {
      var pill = document.createElement("div")
      pill.style.display = "inline-flex"
      pill.style.alignItems = "center"
      pill.style.gap = "8px"
      pill.style.marginTop = "10px"
      pill.style.padding = "7px 14px"
      pill.style.background = "linear-gradient(180deg, #2f9e44, #1f7a34)"
      pill.style.border = "1px solid rgba(255,255,255,0.18)"
      pill.style.boxShadow = "0 6px 16px rgba(0,0,0,0.35)"
      pill.style.borderRadius = "10px"

      var icon = document.createElement("span")
      icon.textContent = "🥗"
      icon.style.fontSize = "14px"

      var txt = document.createElement("span")
      txt.textContent = "VEGETARIAN"
      txt.style.color = "#ffffff"
      txt.style.fontSize = "12px"
      txt.style.fontWeight = "900"
      txt.style.letterSpacing = "0.9px"

      pill.appendChild(icon)
      pill.appendChild(txt)
      info.appendChild(pill)
    }

    var hint = document.createElement("div")
    hint.textContent = "Click to view recipe"
    hint.style.marginTop = "10px"
    hint.style.fontSize = "12px"
    hint.style.opacity = "0.65"
    info.appendChild(hint)

    card.appendChild(img)
    card.appendChild(info)

    resultsDiv.appendChild(card)
  }
}

// MESSAGES 
function showMessage(text) {
    resultsDiv = document.getElementById("results-container")
  if (!resultsDiv) {
    alert("Missing #results-container in HTML")
    return
  }

  resultsDiv.innerHTML = ""
  var p = document.createElement("p")
  p.className = "no-results"
  p.textContent = text
  resultsDiv.appendChild(p)
}

//  OPEN RECIPE PAGE 
function openRecipe(idMeal) {
  // Save current search state
  sessionStorage.setItem("returnToDiscover", "yes")
  sessionStorage.setItem("lastQuery", (searchInput.value || "").trim())
  sessionStorage.setItem("lastCategory", categoryFilter.value || "")
  sessionStorage.setItem("lastDiet", dietFilter.value || "")

  sessionStorage.setItem("discoverScrollY", String(window.scrollY || 0))
  window.location.href = "recipe.html?id=" + encodeURIComponent(idMeal)
}

// MODAL 
function openDetails(idMeal) {
  modalBody.innerHTML = ""
  mealModal.style.display = "block"

  var p = document.createElement("p")
  p.textContent = "Loading details..."
  modalBody.appendChild(p)

  fetchJson("https://www.themealdb.com/api/json/v1/1/lookup.php?i=" + encodeURIComponent(idMeal), true)
    .then(function (data) {
      if (data && data.meals && data.meals[0]) {
        showMealModal(data.meals[0])
      } else {
        modalBody.textContent = "Details not found."
      }
    })
    .catch(function () {
      modalBody.textContent = "Error loading details."
    })
}

function showMealModal(meal) {
  modalBody.innerHTML = ""

  var h2 = document.createElement("h2")
  h2.textContent = meal.strMeal;

  var meta = document.createElement("p")
  meta.innerHTML =
    "<b>Category:</b> " + (meal.strCategory || "—") +
    " &nbsp;&nbsp; <b>Origin:</b> " + (meal.strArea || "—") +
    " &nbsp;&nbsp; <b>Diet:</b> " + (checkVegetarian(meal) ? "Vegetarian" : "Non-Vegetarian")

  var img = document.createElement("img")
  img.src = meal.strMealThumb
  img.alt = meal.strMeal

  img.style.width = "100%"
  img.style.maxHeight = "420px"
  img.style.objectFit = "cover"
  img.style.borderRadius = "16px"
  img.style.display = "block"
  img.style.margin = "12px 0 18px 0"

  var goRecipe = document.createElement("button")
  goRecipe.className = "btn btn-primary"
  goRecipe.textContent = "Open Full Recipe Page"
  goRecipe.onclick = function () {
    openRecipe(meal.idMeal)
  }

  modalBody.appendChild(h2)
  modalBody.appendChild(meta)
  modalBody.appendChild(img)
  modalBody.appendChild(goRecipe)
}

// CALCULATION / STATS 
function checkVegetarian(meal) {
  // 1) Category-based hard rule 
  var cat = (meal.strCategory || "").toLowerCase()
  var nonVegCats = ["beef", "chicken", "lamb", "pork", "seafood", "goat"]
  for (var c = 0; c < nonVegCats.length; c++) {
    if (cat === nonVegCats[c])
        return false
  }

  // 2) Ingredient scan 
  var meatWords = [
    "beef","chicken","pork","lamb","fish","salmon","tuna","shrimp","prawn",
    "bacon","ham","sausage","turkey","duck","anchovy","meat"
  ]

  for (var i = 1; i <= 20; i++) {
    var ing = meal["strIngredient" + i]
    if (ing && ing.trim() !== "") {
      var lower = ing.toLowerCase()
      for (var j = 0; j < meatWords.length; j++) {
        if (lower.indexOf(meatWords[j]) !== -1)
            return false
      }
    }
  }
  return true
}

function estimateCalories(meal) {
  var count = 0;
  for (var i = 1; i <= 20; i++) {
    var ing = meal["strIngredient" + i]
    if (ing && ing.trim() !== "") 
        count++
  }
  return count * 60
}

function updateStats() {
  var veg = 0
  var totalCal = 0

  for (var i = 0; i < currentMeals.length; i++) {
    if (checkVegetarian(currentMeals[i])) 
        veg++
    totalCal += estimateCalories(currentMeals[i])
  }
  vegCount.textContent = veg.toString()
  var avg = 0
  if (currentMeals.length > 0)
    avg = Math.round(totalCal / currentMeals.length)
  avgCalories.textContent = avg.toString()
}

// RECOMMENDATION 
function pickMostSuitableMeal(meals) {
  var diet = dietFilter.value
  var catPref = categoryFilter.value

  var best = null
  var bestScore = -999999

  for (var i = 0; i < meals.length; i++) {
    var m = meals[i]
    var score = 0

    // diet match 
    if (diet === "vegetarian" && checkVegetarian(m)){
        score += 120
    }
    if (diet === "non-vegetarian" && !checkVegetarian(m)){ 
        score += 120
    }

    // category preference
    if (catPref && m.strCategory === catPref) 
        score += 50

    // calories (lower better)
    score += (700 - estimateCalories(m)) * 0.35

    // bonus for meals that match search keyword in title
    var q = searchInput.value.trim().toLowerCase()
    if (q && (m.strMeal || "").toLowerCase().indexOf(q) !== -1) 
        score += 30

    if (score > bestScore) {
      bestScore = score
      best = m
    }
  }
  return best
}

function showRecommendation(meals) {
  if (!meals || meals.length === 0) {
    recommendationDiv.textContent = "—"
    return
  }
  var best = pickMostSuitableMeal(meals)
  recommendationDiv.textContent = best ? best.strMeal : meals[0].strMeal
}

// DIET FILTER 
function applyDietFilter(meals, diet) {
  if (!diet) return meals
  var filtered = []
  for (var i = 0; i < meals.length; i++) {
    var isVeg = checkVegetarian(meals[i])
    if (diet === "vegetarian" && isVeg){
        filtered.push(meals[i])
    }
    if (diet === "non-vegetarian" && !isVeg){
        filtered.push(meals[i])
    }
  }
  return filtered
}