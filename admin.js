
    // === REPLACE 1: YOUR FIREBASE CONFIG ===
  const firebaseConfig = {
  apiKey: "AIzaSyDbKc5xz9p5sT6_nG3EVHs8ED1HmD5_eJM",
  authDomain: "myhomelisting-8260e.firebaseapp.com",
  projectId: "myhomelisting-8260e",
  storageBucket: "myhomelisting-8260e.firebasestorage.app",
  messagingSenderId: "223110757426",
  appId: "1:223110757426:web:2d3c923132577232ef902b"
};
    
    firebase.initializeApp(firebaseConfig);
    const auth = firebase.auth();
    const db = firebase.firestore();
    import {enableIndexedDbpersistence } from "firebase/firestore"; 
    enableIndexedDbpersistence(db).catch((err) => {console.log('cache error', err)});

    let uploadedImages = [];
    let editingId = null;

    const isVideoUrl = (url) => /\.(mp4|webm|ogg)(?:[?#].*)?$/i.test(String(url));
    const videoMimeType = (url) => {
      const ext = String(url || '').split('?')[0].split('#')[0].split('.').pop().toLowerCase();
      if (ext === 'webm') return 'video/webm';
      if (ext === 'ogg' || ext === 'ogv') return 'video/ogg';
      return 'video/mp4';
    };

    // Cloudinary Widget - REPLACE 2 & 3
    const widget = cloudinary.createUploadWidget({
      cloudName: "dkwswlkni",        // ← Your Cloudinary Cloud Name
      uploadPreset: "house_upload_unsigned",     // ← Your Unsigned Upload Preset
      multiple: true,
      maxFiles: 8,
      clientAllowedFormats: ["png","jpg","jpeg","webp","mp4","webm","ogg"],
      sources: ["local", "url", "camera"]
    }, (error, result) => {
      if (!error && result.event === "success") {
        uploadedImages.push(result.info.secure_url);
        renderMediaPreview();
      }
    });

    document.getElementById("upload_widget").onclick = () => widget.open();

    function login() {
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      auth.signInWithEmailAndPassword(email, password)
        .catch(err => alert("Login failed: " + err.message));
    }

    function logout() { auth.signOut(); }

    auth.onAuthStateChanged(user => {
      document.getElementById('login').classList.toggle('hidden', !!user);
      document.getElementById('dashboard').classList.toggle('hidden', !user);
      if (user) loadListings();
    });

    function renderMediaPreview() {
      const preview = document.getElementById('imagePreview');
      preview.innerHTML = uploadedImages.map((url, index) => `
        <div style="position:relative; display:inline-block; margin: 6px;">
          ${isVideoUrl(url)
            ? `<video width="180" height="110" muted loop playsinline style="display:block; border-radius: 12px; object-fit:cover;"><source src="${url}" type="${videoMimeType(url)}"></video>`
            : `<img src="${url}" width="180" height="110" style="display:block; object-fit:cover; border-radius: 12px;">`
          }
          <button onclick="removeImage(${index})" 
                  style="position:absolute; top:-6px; right:-6px; background:red; color:white; border:none; width:22px; height:22px; border-radius:50%; cursor:pointer;">×</button>
        </div>
      `).join('');
    }

    function removeImage(index) {
      uploadedImages.splice(index, 1);
      renderMediaPreview();
    }

    function showForm(doc = null) {
      editingId = doc ? doc.id : null;
      document.getElementById('formTitle').innerText = editingId ? 'Edit Listing' : 'Add New Listing';
      
      document.getElementById('title').value = doc ? doc.data.title || '' : '';
      document.getElementById('desc').value = doc ? doc.data.description || '' : '';
      document.getElementById('basicFee').value = doc ? doc.data.basicFee || '' : '';
      document.getElementById('cautionFee').value = doc ? doc.data.cautionFee || '' : '';
      document.getElementById('compoundSpace').value = doc ? doc.data.compoundSpace || '' : '';
      document.getElementById('agentFee').value = doc ? doc.data.agentFee || '' : '';
      document.getElementById('documetationFee').value = doc ? doc.data.documetationFee || '' : '';
      document.getElementById('inspectionFee').value = doc ? doc.data.inspection || '' : '';
      document.getElementById('serviceType').value = doc ? doc.data.serviceType || '' : '';
      document.getElementById('bedSpace').value = doc ? doc.data.bedSpace || '' : '';
      document.getElementById('bathSpace').value = doc ? doc.data.bathSpace || '' : '';
      document.getElementById('locationArea').value = doc ? doc.data.locationArea || '' : '';
      document.getElementById('Totalprice').value = doc ? doc.data.Totalprice || '' : '';

      uploadedImages = doc ? (doc.data.images || []) : [];
      renderMediaPreview();
      
      document.getElementById('formCard').classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function hideForm() {
      document.getElementById('formCard').classList.add('hidden');
      uploadedImages = [];
      editingId = null;
    }

    async function saveListing() {
      const title = document.getElementById('title').value.trim();
    
      const description = document.getElementById('desc').value.trim();
      const basicFee = Number(document.getElementById('basicFee').value) || 0;
      const cautionFee = Number(document.getElementById('cautionFee').value) || 0;
      const compoundSpace = document.getElementById('compoundSpace').value.trim();
      const agentFee = Number(document.getElementById('agentFee').value) || 0;
      const documetationFee = Number(document.getElementById('documetationFee').value) || 0;
      const inspection = Number(document.getElementById('inspectionFee')?.value) || 0;
      const serviceType = document.getElementById('serviceType').value.trim();
      const bedSpace = document.getElementById('bedSpace').value.trim();
      const bathSpace = document.getElementById('bathSpace').value.trim();
      const locationArea = document.getElementById('locationArea').value.trim();
      const state = document.getElementById('state').value.trim();
      
      // Auto-calculate total price from all fees
      const Totalprice = [basicFee, cautionFee, agentFee, documetationFee, inspection]
        .reduce((sum, fee) => sum + (fee && fee > 0 ? fee : 0), 0);
      
      if (!title || uploadedImages.length === 0) {
        return alert("Title and at least one image or video are required.");
      }

      const data = {
        title,
        Totalprice,
        description,
        images: uploadedImages,
        state,
        basicFee,
        cautionFee,
        compoundSpace,
        agentFee,
        documetationFee,
        inspection,
        serviceType,
        bedSpace,
        bathSpace,
        locationArea,
        state,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };

      try {
        if (editingId) {
          await db.collection("listings").doc(editingId).update(data);
          alert("Listing updated successfully!");
        } else {
          data.createdAt = firebase.firestore.FieldValue.serverTimestamp();
          await db.collection("listings").add(data);
          alert("Listing created successfully!");
        }
        hideForm();
      } catch (err) {
        console.error(err);
        alert("Error saving listing: " + err.message);
      }
    }

    async function deleteListing(id) {
      if (confirm("Are you sure you want to delete this listing? This action cannot be undone.")) {
        try {
          await db.collection("listings").doc(id).delete();
          alert("Listing deleted.");
        } catch (err) {
          alert("Error deleting: " + err.message);
        }
      }
    }

   function loadListings() {
  const container = document.getElementById('listings');
  container.innerHTML = '<p style="grid-column:1/-1;text-align:center;">Loading listings...</p>';

  db.collection("listings")
    .orderBy("createdAt", "desc")
    .onSnapshot(snapshot => {
      container.innerHTML = '';

      if (snapshot.empty) {
        container.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:40px;">No listings yet.</p>';
        return;
      }

      snapshot.forEach(doc => {
        const d = doc.data();
        const previewUrl = d.images?.[0] || 'https://via.placeholder.com/300x160?text=No+Image';
        const previewHtml = isVideoUrl(previewUrl)
          ? `<video width="100%" height="140" muted loop playsinline style="display:block; border-radius: 12px; object-fit:cover;"><source src="${previewUrl}" type="${videoMimeType(previewUrl)}"></video>`
          : `<img src="${previewUrl}" alt="${d.title}" style="width:100%; border-radius: 12px; object-fit:cover;">`;

        const html = `
          <div class="listing">
            ${previewHtml}
            <h4>${d.title || 'Untitled'}</h4>
            <p>₦${Number(d.Totalprice).toLocaleString()}</p>
            <div class="flex">
              <button onclick="showForm({id: '${doc.id}', data: ${JSON.stringify(d).replace(/"/g, '&quot;')}})">Edit</button>
              <button onclick="deleteListing('${doc.id}')" class="btn-red">Delete</button>
            </div>
          </div>
        `;  
        container.innerHTML += html;
        console.log(firebase.auth().currentUser)
      });
    }, error => {
      console.error("Firestore Error:", error);
      if (error.code === "permission-denied") {
        container.innerHTML = `<p style="color:red; grid-column:1/-1;text-align:center;">
          Permission denied.<br>
          Please make sure you are logged in with <b>koplamajohn@gmail.com</b>
        </p>`;
      } else {
        container.innerHTML = `<p style="color:red; grid-column:1/-1;text-align:center;">Error: ${error.message}</p>`;
      }
    });

    // Auto-calculate total price when fees change
    const updateTotalPrice = () => {
      const basicFee = Number(document.getElementById('basicFee').value) || 0;
      const cautionFee = Number(document.getElementById('cautionFee').value) || 0;
      const agentFee = Number(document.getElementById('agentFee').value) || 0;
      const documetationFee = Number(document.getElementById('documetationFee').value) || 0;
      const inspectionFee = Number(document.getElementById('inspectionFee').value) || 0;
      
      const total = [basicFee, cautionFee, agentFee, documetationFee, inspectionFee]
        .reduce((sum, fee) => sum + (fee && fee > 0 ? fee : 0), 0);
      
      document.getElementById('Totalprice').value = total > 0 ? '₦' + total.toLocaleString() : '';
    };

    // Add event listeners to all fee inputs
    ['basicFee', 'cautionFee', 'agentFee', 'documetationFee', 'inspectionFee'].forEach(id => {
      const element = document.getElementById(id);
      if (element) {
        element.addEventListener('input', updateTotalPrice);
        element.addEventListener('change', updateTotalPrice);
      }
    });
}
