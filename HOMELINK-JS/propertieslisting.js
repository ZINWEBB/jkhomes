 // === YOUR FIREBASE CONFIG ===
     const firebaseConfig = {
  apiKey: "AIzaSyDbKc5xz9p5sT6_nG3EVHs8ED1HmD5_eJM",
  authDomain: "myhomelisting-8260e.firebaseapp.com",
  projectId: "myhomelisting-8260e",
  storageBucket: "myhomelisting-8260e.firebasestorage.app",
  messagingSenderId: "223110757426",
  appId: "1:223110757426:web:2d3c923132577232ef902b"
};


    
    firebase.initializeApp(firebaseConfig);
    const db = firebase.firestore();

    const listingsContainer = document.querySelector('.property-div');
    const searchInput = document.getElementById('searchbox');
    const locationSelect = document.getElementById('location-select');
    const typeSelect = document.getElementById('type-select');
    const priceSelect = document.getElementById('price-select');
    const searchButton = document.querySelector('.search-btn');

    let allListings = [];

    const normalizeValue = (value) => String(value || '').toLowerCase();

    const parsePriceRange = (range) => {
      const [min, max] = String(range).split('-').map((value) => Number(value.replace(/,/g, '').trim()));
      return {
        min: Number.isFinite(min) ? min : 0,
        max: Number.isFinite(max) ? max : Number.MAX_SAFE_INTEGER,
      };
    };

    const isVideoUrl = (url) => /\.(mp4|webm|ogg)(?:[?#].*)?$/i.test(String(url));
    const videoMimeType = (url) => {
      const ext = String(url || '').split('?')[0].split('#')[0].split('.').pop().toLowerCase();
      if (ext === 'webm') return 'video/webm';
      if (ext === 'ogg' || ext === 'ogv') return 'video/ogg';
      return 'video/mp4';
    };

    const renderListings = (listings) => {
      listingsContainer.innerHTML = '';

      if (!listings.length) {
        listingsContainer.innerHTML = '<div class="empty">No listings available yet. Check back soon!</div>';
        return;
      }

      listings.forEach(({id, data: d}) => {
        const mediaUrl = (d.images && d.images.length > 0)
          ? d.images[0]
          : 'https://via.placeholder.com/400x300?text=No+Image';

        const mediaHtml = isVideoUrl(mediaUrl)
          ? `<video width="100%" autoplay muted loop class="feature-image" playsinline><source src="${mediaUrl}" type="${videoMimeType(mediaUrl)}"></video>`
          : `<img src="${mediaUrl}" alt="${d.title || 'Listing'}" class="feature-image">`;

        const houselistingHTML = `
            <div class="feature-grid-container">
                <div class="feature-box" data-property-id="${id}">
                    <div class="feature-image-div">
                        ${mediaHtml}
                        <button class="feature-price">
                           ₦${Number(d.Totalprice || 0).toLocaleString()}
                        </button>
                        <button class="service-type">
                            ${d.serviceType || ''}
                        </button>
                    </div>     
                    <div class="feature-details">
                        <h3 class="rooms">
                            ${d.title || 'Untitled Listing'}
                        </h3>
                        <div class="property-specs">          
                            <span>🛏 ${d.bedSpace || 'N/A'}</span> | <span>🚿 ${d.bathSpace || 'N/A'}</span> | <span>🏡 ${d.compoundSpace || 'N/A'}</span>
                        </div>
                        <h5>
                            <div class="location-div">
                                <img class="location-feature" src="../images/locationpin.png" alt="">
                            </div>

                            <div>
                              <div class="location-area locations-area">${d.locationArea || ''}</div>
                              <div class="location-area locations-area">${d.state || ''}</div>
                            </div>
                        </h5>

                        <button class="book-now-btn" data-id="${id}">View Details</button>
                    </div>
                </div>
            </div>
        `;
        listingsContainer.innerHTML += houselistingHTML;
      });
    };

    const filterListings = () => {
      const query = normalizeValue(searchInput?.value);
      const locationFilter = normalizeValue(locationSelect?.value);
      const typeFilter = normalizeValue(typeSelect?.value);

      const filtered = allListings.filter(({data: d}) => {
        const title = normalizeValue(d.title);
        const locationArea = normalizeValue(d.locationArea || d.location || d.state || '');
        const state = normalizeValue(d.state || d.location || '');
        const serviceType = normalizeValue(d.serviceType);
        const description = normalizeValue(d.description || '');
        const priceValue = Number(d.Totalprice || d.fee || d.basicFee || 0);

        const matchesQuery = !query ||
          title.includes(query) ||
          locationArea.includes(query) ||
          state.includes(query) ||
          serviceType.includes(query) ||
          description.includes(query);

        const matchesLocation = !locationFilter ||
          locationFilter === 'all locations' ||
          locationArea.includes(locationFilter) ||
          state.includes(locationFilter);

        const matchesType = !typeFilter ||
          typeFilter === 'all property types' ||
          serviceType.includes(typeFilter);

        const priceRange = priceSelect?.value || '';
        const matchesPrice = !priceRange ||
          priceRange === 'all price ranges' ||
          (() => {
            const {min, max} = parsePriceRange(priceRange);
            return priceValue >= min && priceValue <= max;
          })();

        return matchesQuery && matchesLocation && matchesType && matchesPrice;
      });

      renderListings(filtered);
    };

    searchInput?.addEventListener('input', filterListings);
    locationSelect?.addEventListener('change', filterListings);
    typeSelect?.addEventListener('change', filterListings);
    priceSelect?.addEventListener('change', filterListings);
    searchButton?.addEventListener('click', filterListings);
    searchInput?.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        filterListings();
      }
    });

    db.collection("listings")
      .orderBy("createdAt", "desc")
      .onSnapshot(snapshot => {
        allListings = [];
        listingsContainer.innerHTML = '';

        if (snapshot.empty) {
          listingsContainer.innerHTML = '<div class="empty">No listings available yet. Check back soon!</div>';
          return;
        }

        snapshot.forEach(doc => {
          allListings.push({ id: doc.id, data: doc.data() });
        });

        filterListings();
      }, error => {
        console.error("Error loading listings:", error);
        listingsContainer.innerHTML = '<div class="empty" style="color:red;">Error loading listings. Please try again later.</div>';
      });

   listingsContainer.addEventListener('click', (event) => {
  const bookBtn = event.target.closest('.book-now-btn');
  if (!bookBtn) return;

  const listingId = bookBtn.dataset.id;
  if (!listingId) {
    console.warn("No listing ID found on button");
    return;
  }

  // Navigate to detail page
  window.location.href = `detailpage.html?id=${encodeURIComponent(listingId)}`;
});
       