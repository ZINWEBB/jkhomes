
import { getHomepageSaleList } from "./MADEHOME.JS"
import { getHomepageRentList} from "./MADEHOME.JS"
let latestrentfeatures = document.querySelector('.feature-grid-rent-container')
let latestsalefeatures = document.querySelector('.feature-grid-sale-container')

getHomepageRentList().forEach((houses, index) => {

    let homerentlistHTML = `
    
<div class="feature-box">
    <div class="feature-image-div">
        <img src="${houses.image}" alt="" class="feature-image">
            <button class="feature-price">
          ₦${houses.totalFee.toLocaleString()}
        </button>
        
        <button class="service-type">
            ${houses.servicetype}

        </button>


    </div>     
    <div class="feature-details">

    
        <h3 class="rooms">
           ${houses.venue}
        </h3><div class="property-specs">            <span>3 Beds</span> | <span>2 Baths</span> | <span>Parking</span>        </div><h5>
            <div class="location-div">
                <img class="location-feature" src="../images/locationpin.png" alt=""></div>
            <div class="location-area">${houses.location}</div> 
        </h5>
        <button class="book-now-btn">Book Now</button>
        
    </div>
    </div>`

    latestrentfeatures.innerHTML += homerentlistHTML
}
)

// Attach click handlers to rent section book-now buttons
document.querySelectorAll('.feature-grid-rent-container .book-now-btn').forEach((btn, index) => {
    btn.addEventListener('click', () => {
        const rentList = getHomepageRentList()
        if (index < rentList.length) {
            localStorage.setItem('selectedHouse', JSON.stringify(rentList[index]))
            window.location.href = 'detailpage.html'
        }
    })
})

getHomepageSaleList().forEach((houses, index) => {

    let homesalelistHTML =
    `<div class="feature-box">
    <div class="feature-image-div">
        <img src="${houses.image}" alt="" class="feature-image">
            <button class="feature-price">
          ₦${houses.totalFee.toLocaleString()}
        </button>
        
        <button class="service-type">
            ${houses.servicetype}

        </button>


    </div>     
    <div class="feature-details">

    
        <h3 class="rooms">
           ${houses.venue}
        </h3><div class="property-specs">            <span>3 Beds</span> | <span>2 Baths</span> | <span>Parking</span>        </div><h5>
            <div class="location-div">
                <img class="location-feature" src="../images/locationpin.png" alt=""></div>
            <div class="location-area">${houses.location}</div> 
        </h5>
        <button class="book-now-btn">Book Now</button>
        
    </div>
    </div>`
    
    latestsalefeatures.innerHTML += homesalelistHTML
}
)

// Attach click handlers to sale section book-now buttons
document.querySelectorAll('.feature-grid-sale-container .book-now-btn').forEach((btn, index) => {
    btn.addEventListener('click', () => {
        const saleList = getHomepageSaleList()
        if (index < saleList.length) {
            localStorage.setItem('selectedHouse', JSON.stringify(saleList[index]))
            window.location.href = 'detailpage.html'
        }
    })
})

