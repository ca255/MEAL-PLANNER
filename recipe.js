var currentMeal = null

document.addEventListener("DOMContentLoaded", function () {
  var params = new URLSearchParams(window.location.search)
  var id = params.get("id")

  if (!id) {
    window.location.href = "index.html"
    return
  }

  loadRecipe(id)
})

function loadRecipe(id) {
  var container = document.getElementById("recipe-content")
  if (container) container.textContent = "Loading recipe..."

  fetch("https://www.themealdb.com/api/json/v1/1/lookup.php?i=" + encodeURIComponent(id))
    .then(function (res) { return res.json(); })
    .then(function (data) {
      if (data && data.meals && data.meals[0]) {
        currentMeal = data.meals[0]
        displayRecipe(currentMeal)
      } else {
        if (container) container.textContent = "Recipe not found."
      }
    })
    .catch(function () {
      if (container) container.textContent = "Error loading recipe."
    })
}

function displayRecipe(meal) {
  var container = document.getElementById("recipe-content")
  if (!container) return

  container.innerHTML = ""

  // Main wrapper 
  var wrap = document.createElement("div")
  wrap.style.maxWidth = "920px"
  wrap.style.margin = "0 auto"
  wrap.style.padding = "20px 22px"

  // CLOSE X button
var closeTop = document.createElement("div")
closeTop.textContent = "✕"
closeTop.style.position = "absolute"
closeTop.style.top = "20px"
closeTop.style.right = "30px"
closeTop.style.fontSize = "20px"
closeTop.style.color = "#ffd700"
closeTop.style.cursor = "pointer"
closeTop.style.fontWeight = "700"

closeTop.onclick = function () {
  // Not auto load from "back" from recipe page
   sessionStorage.setItem("returnToDiscover", "yes")
   sessionStorage.setItem("skipRandomOnce", "yes")

  // Go back to Discover directly 
  window.location.href = "index.html"

}

wrap.style.position = "relative"
wrap.appendChild(closeTop)

  // TITLE
  var title = document.createElement("h1")
  title.textContent = (meal.strMeal || "").toUpperCase()
  title.style.color = "#ffd700"
  title.style.margin = "0 0 6px 0"
  title.style.fontWeight = "800"
  title.style.letterSpacing = "0.5px"

  // META LINE
  var meta = document.createElement("div")
  meta.style.color = "#e6e6e6"
  meta.style.opacity = "0.95"
  meta.style.fontSize = "14px"
  meta.style.fontWeight = "600"
  meta.style.marginBottom = "14px"

  var dietText = isVegetarianMeal(meal) ? "VEGETARIAN" : "NON-VEGETARIAN"
  var cal = estimateCalories(meal)

  meta.innerHTML =
    "<strong>CATEGORY:</strong> " + (meal.strCategory || "—") +
    " | <strong>ORIGIN:</strong> " + (meal.strArea || "—") +
    " | <strong>DIET:</strong> " + dietText +
    " | <strong>CALORIES:</strong> ~" + cal + " KCAL"

  // Divider
  var hrTop = dividerLine()

  // IMAGE
  var img = document.createElement("img")
  img.src = meal.strMealThumb
  img.alt = meal.strMeal
  img.style.width = "100%"
  img.style.maxHeight = "440px"
  img.style.objectFit = "cover"
  img.style.borderRadius = "14px"
  img.style.margin = "14px 0 18px 0"

  // CATEGORY DESCRIPTION
  var catHeader = sectionHeader("CATEGORY DESCRIPTION")
  var catDesc = document.createElement("p")
  catDesc.style.margin = "0 0 18px 0"
  catDesc.style.color = "#e8e8e8"
  catDesc.style.opacity = "0.95"
  catDesc.style.lineHeight = "1.55"

  catDesc.textContent = "Loading category description..."
  fetch("https://www.themealdb.com/api/json/v1/1/categories.php")
  .then(function (res) { return res.json(); })
  .then(function (catData) {
    var found = ""
    if (catData && catData.categories) {
      for (var x = 0; x < catData.categories.length; x++) {
        if (catData.categories[x].strCategory === meal.strCategory) {
          found = catData.categories[x].strCategoryDescription || ""
          break
        }
      }
    }

    if (found && found.trim() !== "") {
      catDesc.textContent = found.trim()
    } else {
      catDesc.textContent = "No category description available."
    }
  })
  .catch(function () {
    catDesc.textContent = "Unable to load category description."
  })

  // INGREDIENTS
  var ingHeader = sectionHeader("INGREDIENTS")

  var ingWrap = document.createElement("div")
  ingWrap.style.marginBottom = "18px"

  for (var i = 1; i <= 20; i++) {
    var ing = meal["strIngredient" + i]
    var meas = meal["strMeasure" + i]

    if (ing && ing.trim() !== "") {
      var row = document.createElement("div")
      row.style.display = "flex"
      row.style.alignItems = "center"
      row.style.justifyContent = "space-between"
      row.style.padding = "10px 0"
      row.style.borderBottom = "1px solid rgba(255,255,255,0.10)"

      var left = document.createElement("div")
      left.style.color = "#f0f0f0"
      left.style.fontSize = "16px"
      left.style.fontWeight = "500"

// measurement 
var measSpan = document.createElement("span")
measSpan.textContent = ((meas || "").trim() || "")
measSpan.style.fontWeight = "800"

// ingredient
var ingSpan = document.createElement("span")
ingSpan.textContent = " " + ing.trim()

left.appendChild(measSpan)
left.appendChild(ingSpan)

      row.appendChild(left)
      ingWrap.appendChild(row)
    }
  }

  // INSTRUCTIONS
  var insHeader = sectionHeader("INSTRUCTIONS")

  var ins = document.createElement("div")
  ins.style.whiteSpace = "pre-line"
  ins.style.color = "#f0f0f0"
  ins.style.lineHeight = "1.6"
  ins.style.padding = "0 0 8px 0"
  ins.textContent = meal.strInstructions || "No instructions available."

  // VIDEO
  var videoHeader = sectionHeader("VIDEO TUTORIAL")

  var videoBtn = document.createElement("button")
  videoBtn.textContent = "CLICK TO WATCH ON YOUTUBE"
  videoBtn.style.width = "320px"
  videoBtn.style.maxWidth = "100%"
  videoBtn.style.padding = "12px 14px"
  videoBtn.style.border = "1px solid rgba(255,255,255,0.25)"
  videoBtn.style.background = "transparent"
  videoBtn.style.color = "#ffd700"
  videoBtn.style.fontWeight = "700"
  videoBtn.style.cursor = "pointer"
  videoBtn.style.marginTop = "8px"

  videoBtn.onclick = function () {
    if (meal.strYoutube && meal.strYoutube.trim() !== "") {
      // open external link (go to yt terus)
      require("electron").shell.openExternal(meal.strYoutube)
    } else {
      alert("No YouTube link available for this meal.")
    }
  }

  // ACTION BUTTONS 
  var actions = document.createElement("div")
  actions.style.display = "flex"
  actions.style.gap = "18px"
  actions.style.justifyContent = "flex-end"
  actions.style.marginTop = "28px"
  actions.style.paddingBottom = "10px"

  var saveBtn = document.createElement("button")
  saveBtn.textContent = "SAVE TO FAVORITES"
  saveBtn.style.padding = "12px 16px"
  saveBtn.style.border = "1px solid rgba(255,255,255,0.25)"
  saveBtn.style.background = "transparent"
  saveBtn.style.color = "#eaeaea"
  saveBtn.style.fontWeight = "700"
  saveBtn.style.cursor = "pointer"

  saveBtn.onclick = function () {
    saveRecipeToFavorites(meal.idMeal)
  }

  var closeBtn = document.createElement("button")
  closeBtn.textContent = "CLOSE"
  closeBtn.style.padding = "12px 16px"
  closeBtn.style.border = "1px solid rgba(255,255,255,0.25)"
  closeBtn.style.background = "transparent"
  closeBtn.style.color = "#eaeaea"
  closeBtn.style.fontWeight = "700"
  closeBtn.style.cursor = "pointer"

  closeBtn.onclick = function () {
    window.history.back()
  }

  actions.appendChild(saveBtn)
  actions.appendChild(closeBtn)

  // Build final
  wrap.appendChild(title)
  wrap.appendChild(meta)
  wrap.appendChild(hrTop)
  wrap.appendChild(img)

  wrap.appendChild(catHeader)
  wrap.appendChild(catDesc)

  wrap.appendChild(ingHeader)
  wrap.appendChild(ingWrap)

  wrap.appendChild(insHeader)
  wrap.appendChild(ins)

  wrap.appendChild(videoHeader)
  wrap.appendChild(videoBtn)

  wrap.appendChild(actions)

  container.appendChild(wrap)
}

// Helpers  

function dividerLine() {
  var hr = document.createElement("div")
  hr.style.height = "1px"
  hr.style.background = "rgba(255,255,255,0.15)"
  hr.style.margin = "10px 0 12px 0"
  return hr
}

function sectionHeader(text) {
  var h = document.createElement("h2")
  h.textContent = text
  h.style.color = "#ffd700"
  h.style.margin = "18px 0 10px 0"
  h.style.fontSize = "20px"
  h.style.fontWeight = "800"
  return h
}

// Vegetarian detection (keyword list)
function isVegetarianMeal(meal) {
  var meatWords = [
    "beef", "chicken", "pork", "lamb", "fish", "salmon", "tuna", "shrimp",
    "bacon", "ham", "sausage", "turkey", "duck", "anchovy"
  ]

  for (var i = 1; i <= 20; i++) {
    var ing = meal["strIngredient" + i]
    if (ing && ing.trim() !== "") {
      var lower = ing.toLowerCase()
      for (var j = 0; j < meatWords.length; j++) {
        if (lower.indexOf(meatWords[j]) !== -1) return false
      }
    }
  }
  return true
}

// Calories estimation (simple)
function estimateCalories(meal) {
  var count = 0
  for (var i = 1; i <= 20; i++) {
    var ing = meal["strIngredient" + i]
    if (ing && ing.trim() !== "") 
        count++
  }
  return count * 30 + 150
}

function saveRecipeToFavorites(idMeal) {
  var favorites = JSON.parse(localStorage.getItem("favorites") || "[]")

  for (var i = 0; i < favorites.length; i++) {
    if (favorites[i].idMeal === idMeal) {
      alert("Already in favorites!")
      return
    }
  }

  fetch("https://www.themealdb.com/api/json/v1/1/lookup.php?i=" + encodeURIComponent(idMeal))
    .then(function (res) { return res.json(); })
    .then(function (data) {
      if (data && data.meals && data.meals[0]) {
        var meal = data.meals[0]

        // add editable fields for favorites CRUD
        meal.userRating = 0
        meal.userNote = ""

        favorites.push(meal)
        localStorage.setItem("favorites", JSON.stringify(favorites))
        alert("Saved to Favorites!")
      }
    })
    .catch(function () {
      alert("Error saving favorite.")
    })
}