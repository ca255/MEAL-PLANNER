let favorites = []

document.addEventListener('DOMContentLoaded', () => {
    loadFavorites()
})

function loadFavorites() {
    const saved = localStorage.getItem('favorites')
    favorites = saved ? JSON.parse(saved) : []
    displayFavorites()
}

function displayFavorites() {
    const container = document.getElementById('favorites-container')
    const empty = document.getElementById('empty-favorites')
    
    if (favorites.length === 0) {
        container.innerHTML = ''
        empty.style.display = 'block'
        return
    }
    
    empty.style.display = 'none'
    
    let html = ''
    favorites.forEach(meal => {
        html += `
            <div class="meal-card" onclick="showMealDetails('${meal.idMeal}')">
                <img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="meal-image">
                <div class="meal-info">
                    <h3>${meal.strMeal}</h3>
                    <p>${meal.strCategory || 'Various'} | ${meal.strArea || 'International'}</p>
                    <button onclick="removeFavorite('${meal.idMeal}', event)" class="btn-remove">Remove</button>
                </div>
            </div>
        `
    })
    
    container.innerHTML = html
}

window.showMealDetails = function(id) {
    window.location.href = `recipe.html?id=${id}`
}

window.removeFavorite = function(id, event) {
    event.stopPropagation()
    favorites = favorites.filter(f => f.idMeal !== id)
    localStorage.setItem('favorites', JSON.stringify(favorites))
    displayFavorites()
}