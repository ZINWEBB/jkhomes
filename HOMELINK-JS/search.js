import { houselisting } from "./MADEHOME.JS"

let propertyDiv = document.querySelector('.property-div')
let searchBox = document.querySelector('.searchbox')
let filterSelect = document.querySelector('.filter-select')
let searchSelect = document.querySelector('.search-select')

// Initialize on page load
if (propertyDiv && searchBox && filterSelect) {
    // Show all properties initially
    displayProperties(houselisting)

    // Real-time search as user types
    searchBox.addEventListener('input', () => {
        performSearch()
    })

    // Filter by property type
    filterSelect.addEventListener('change', () => {
        performSearch()
    })
    //Filter by location type
     searchSelect.addEventListener('change', () => {
        performSearch()
    })
}

// Main search function
function performSearch() {
    let searchQuery = searchBox.value.toLowerCase().trim()
    let selectedType = filterSelect.value

    // Filter properties
    let results = houselisting.filter(house => {
        // Check property type filter
        let typeMatches = selectedType === 'All property types' || 
                         house.servicetype.toLowerCase() === selectedType.toLowerCase()

        // Search across multiple fields
        let searchMatches = !searchQuery || 
            house.venue.toLowerCase().includes(searchQuery) ||
            house.description.toLowerCase().includes(searchQuery) ||
            house.bedspace.toLowerCase().includes(searchQuery) ||
            house.bathspace.toLowerCase().includes(searchQuery) ||
            house.compoundspace.toLowerCase().includes(searchQuery) ||
            String(house.totalFee).includes(searchQuery) ||
            String(house.basicFee).includes(searchQuery)

        return typeMatches && searchMatches
    })

    // Display filtered results
    displayProperties(results)
}

// Display properties
function displayProperties(properties) {
    if (!propertyDiv) return

    // Clear previous content
    propertyDiv.innerHTML = ''

    // Show message if no results
    if (properties.length === 0) {
        propertyDiv.innerHTML = `
            <div class="no-results" style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
                <h3 style="color: #1b3a72; font-size: 1.3rem; margin-bottom: 10px;">No properties found</h3>
                <p style="color: #5a6a84; font-size: 0.95rem;">Try adjusting your search filters or browse all listings</p>
            </div>
        `
        return
    }

    // Render each property
    properties.forEach((house, index) => {
        let propertyCard = `
              

<div class="feature-box">
    <div class="feature-image-div">
       <img src="${houses.image}" alt=""
        class="feature-image">

            <button class="feature-price">
          ${houses.totalFee}
        </button>
        
        <button class="service-type">
            ${houses.servicetype}

        </button>


        
    
    </div>     
    <div class="feature-details">


        
        <h3 class="rooms">
            ${houses.venue}
        </h3><div class="property-specs">          
          <span> ${houses.bedspace}</span> | <span>${houses.bathspace}</span> | <span>${houses.compoundspace}</span>        </div><h5>
            <div class="location-div">
                <img class="location-feature" src="images/location.png" alt=""></div>
            <div class="location-area">Rayfield,Jos</div> 
        </h5>
       <a href="detailpage.html"> <button class="book-now-btn">Book Now</button></a>
        

        

    
    </div>
    </div>
        `
        propertyDiv.innerHTML += propertyCard
    })

    // Attach click handlers to buttons using event delegation
    propertyDiv.addEventListener('click', (e) => {
        if (e.target.classList.contains('detail-btn')) {
            let index = e.target.getAttribute('data-index')
            let selectedProperty = properties[index]
            
            if (selectedProperty) {
                localStorage.setItem('selectedHouse', JSON.stringify(selectedProperty))
                window.location.href = 'detailpage.html'
            }
        }
    })
}

// Optional: Debounce search for better performance on large datasets
function debounce(func, delay) {
    let timeoutId
    return function(...args) {
        clearTimeout(timeoutId)
        timeoutId = setTimeout(() => func.apply(this, args), delay)
    }
}
