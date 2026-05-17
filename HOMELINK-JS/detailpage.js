// Get house data from localStorage
let selectedHouse = JSON.parse(localStorage.getItem('selectedHouse'))

// If no data, show default message
if (!selectedHouse) {
    console.log('No house selected')
} else {
    // Update image
    let imageDetail = document.querySelector('.image-detail')
    if (imageDetail) {
        imageDetail.src = selectedHouse.image
    }

    // Update property title and location
    let propertyTitle = document.querySelector('.property-title')
    if (propertyTitle) {
        propertyTitle.textContent = selectedHouse.venue || 'Stylish property for rent'
    }

    let propertyLocation = document.querySelector('.property-location')
    if (propertyLocation) {
        propertyLocation.innerHTML = selectedHouse.location || 'Jos, Nigeria'
    }

    // Update description
    let descriptions = document.querySelector('.descriptions')
    if (descriptions) {
        descriptions.textContent = selectedHouse.description || 'A beautiful property with modern finishes and a calm, convenient location.'
    }

    // Update property meta values
    let metaId = document.querySelector('#meta-property-id')
    if (metaId) {
        metaId.textContent = selectedHouse.id || 'N/A'
    }

    let metaType = document.querySelector('#meta-property-type')
    if (metaType) {
        metaType.textContent = selectedHouse.servicetype ? selectedHouse.servicetype.charAt(0).toUpperCase() + selectedHouse.servicetype.slice(1) : 'N/A'
    }

    let metaBed = document.querySelector('#meta-property-bed')
    if (metaBed) {
        metaBed.textContent = selectedHouse.bedspace || 'N/A'
    }

    let metaBath = document.querySelector('#meta-property-bath')
    if (metaBath) {
        metaBath.textContent = selectedHouse.bathspace || 'N/A'
    }

    let metaInspection = document.querySelector('.inspection-fee')
    if (metaInspection) {
        metaInspection.textContent = '₦'+ (selectedHouse.inspection || 4000).toLocaleString()
    }

    
    let metaCaution = document.querySelector('.caution-fee')
    if (metaInspection) {
        metaCaution.textContent = '₦'+ (selectedHouse.inspection || 4000).toLocaleString()
    }

     let metaDocumentation = document.querySelector('.documentation-fee')
    if (metaInspection) {
        metaDocumentation.textContent = '₦'+ (selectedHouse.inspection || 4000).toLocaleString()
    }
    // Update fees
    let basicFee = document.querySelector('.basic-fee')
    if (basicFee) {
        basicFee.textContent = '₦'+ (selectedHouse.basicFee ? selectedHouse.basicFee.toLocaleString() : '124,500')
    }

    let agentFee = document.querySelector('.agent-fee')
    if (agentFee) {
          agentFee.textContent = '₦'+ (selectedHouse.basicFee/10).toLocaleString()
    }
      
    }

    let totalFee = document.querySelector('.total-fee')
    if (totalFee) {
        totalFee.textContent ='₦'+ (selectedHouse.basicFee+(selectedHouse.basicFee/10)).toLocaleString()
    }



// Booking functionality
document.addEventListener('DOMContentLoaded', function() {
    const bookingButton = document.querySelector('.bookings');
    const customerNameInput = document.getElementById('customer-name');
    const customerEmailInput = document.getElementById('customer-email');
    const customerPhoneInput=document.getElementById('customer-phone');
    
    if (bookingButton) {
        bookingButton.addEventListener('click', function(e) {
            e.preventDefault();

            const customerName = customerNameInput.value.trim();
            const customerEmail = customerEmailInput.value.trim();
            const customerPhone=customerPhoneInput.value.trim();
            if (!customerName || !customerEmail || !customerPhone) {
                alert('Please fill in all required fields.');
                return;
            }

            if (!selectedHouse) {
                alert('No property selected.');
                return;
            }

            // Prepare booking data
            const bookingData = {
                timestamp: new Date().toISOString(),
                customerName: customerName,
                customerEmail: customerEmail,
                customerPhone: customerPhone,
                propertyId: selectedHouse.id,
                propertyVenue: selectedHouse.venue,
                propertyType: selectedHouse.servicetype,
                bedrooms: selectedHouse.bedspace,
                bathrooms: selectedHouse.bathspace,
                compoundSpace: selectedHouse.compoundspace,
                location: selectedHouse.location,
                basicFee: selectedHouse.basicFee,
                agentFee: selectedHouse.basicFee / 10,
                inspectionFee: selectedHouse.inspection || 4000,
                totalFee: selectedHouse.basicFee + (selectedHouse.basicFee / 10) + (selectedHouse.inspection || 4000),
                
            };

            // Send to Google Sheets
            submitToGoogleSheets(bookingData);
        });
    }
});

function submitToGoogleSheets(data) {
    const scriptURL = 'https://script.google.com/macros/s/AKfycbz5LOrZuI1CdOW8jFBkL1nlaECdJRtDSasU-W2-vVD0LCWPPOPbjnKNFSI9amW1B52QLA/exec';  
    // ← Make sure this is your CURRENT deployed web app URL

    const bookingButton = document.querySelector('.bookings');
    const originalText = bookingButton ? bookingButton.textContent : 'Book Now';
    if (bookingButton) {
        bookingButton.textContent = 'Booking...';
        bookingButton.disabled = true;
    }

    // Convert to FormData - this works reliably with Apps Script
    const formData = new FormData();
    Object.keys(data).forEach(key => {
        formData.append(key, data[key] != null ? data[key] : '');
    });

    fetch(scriptURL, {
        method: 'POST',
        body: formData
        // Do NOT set Content-Type header (browser handles it)
    })
    .then(response => {
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
        return response.text();
    })
    .then(result => {
        console.log('Success response:', result);
        alert('Booking submitted successfully! We will contact you soon.');
        
        

        // Clear inputs
        const PhoneInput = document.getElementById('customer-phone');
        const nameInput = document.getElementById('customer-name');
        const emailInput = document.getElementById('customer-email');
        if (nameInput) nameInput.value = '';
        if (emailInput) emailInput.value = '';
        if (PhoneInput) PhoneInput.value = '';
    })
    .catch(error => {
        console.error('Submission error:', error);
       
        alert('Error submitting booking. Please try again or contact us directly.');
        let detailpage=document.querySelector('.detail-page')
        detailpage.innerHTML+='congratulations'
    })
    .finally(() => {
        if (bookingButton) {
            bookingButton.textContent = originalText;
            bookingButton.disabled = false;
        }
    });
}

