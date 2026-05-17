// Add your own high-quality images here (replace these URLs)
const images = [  
  "../images/house4.jpg",
  "../images/INTERIOR10.jpg",  
  "../images/interior2.jpg",
  "../images/interior7.jpg",
  "../images/interior5.jpg", 
  "../images/interior7.jpg",  
  "../images/interior8.jpg",  
  "../images/interior9.jpg" 

];

let currentIndex = 0;
const hero = document.querySelector('.hero');


function createBackground() { 
  const bg = document.createElement('div');
  bg.className = 'hero-background';
  bg.style.backgroundImage = `url(${images[currentIndex]})`;
  bg.style.animation = 'zoomInOut 12s ease-in-out infinite';
  hero.appendChild(bg);
  
  // After 12 seconds, change to next image
  setTimeout(() => {
    bg.style.opacity = '0';
    
    setTimeout(() => {
      currentIndex = (currentIndex + 1) % images.length;
      bg.style.backgroundImage = `url(${images[currentIndex]})`;
      bg.style.opacity = '1';
    }, 600); // fade out duration
  }, 1000);
}

// Initialize first background
createBackground();

// Keep creating new layers so we always have smooth transition
setInterval(() => {
  createBackground();
}, 12000);