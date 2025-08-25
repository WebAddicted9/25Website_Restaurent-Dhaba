// main.js

const menuBtn = document.getElementById("menu-btn");
const navLinks = document.getElementById("nav-links");
const menuBtnIcon = menuBtn.querySelector("i");
const menuContainer = document.getElementById("menu-container");
const serviceContainer = document.getElementById("service-container");
const clientContainer = document.getElementById("client-container");

// Load data from Firebase
document.addEventListener("DOMContentLoaded", () => {
  loadServices();
  loadMenu();
  loadClientReview();
});

// Function to fetch services from Firestore and display them
function loadServices() {
  db.collection("services")
    .get()
    .then((querySnapshot) => {
      serviceContainer.innerHTML = ""; // Clear existing content
      querySnapshot.forEach((doc) => {
        const service = doc.data();
        const serviceCard = `
          <div class="service__card">
            <img src="${service.image}" alt="service" />
            <h4>${service.title}</h4>
            <p>${service.description}</p>
          </div>
        `;
        serviceContainer.innerHTML += serviceCard;
      });
    })
    .catch((error) => {
      console.error("Error fetching services: ", error);
    });
}

// Function to fetch menu items from Firestore and display them
function loadMenu() {
  db.collection("menuItems")
    .get()
    .then((querySnapshot) => {
      menuContainer.innerHTML = ""; // Clear existing content
      querySnapshot.forEach((doc) => {
        const menuItem = doc.data();
        const id = doc.id;
        const menuCard = `
          <div class="swiper-slide">
            <div class="menu__card">
              <img src="${menuItem.image}" alt="menu" />
              <div class="menu__card__details">
                <h4>${menuItem.name}</h4>
                <h5><span>₹</span>${menuItem.price}</h5>
                <div style="display:flex;gap:.5rem;flex-wrap:wrap">
                  <button class="btn add-to-cart" data-id="${id}" data-name="${menuItem.name}" data-price="${menuItem.price}" data-image="${menuItem.image}">Add to Cart</button>
                  <a class="btn order-now" href="#" data-id="${id}" data-name="${menuItem.name}" data-price="${menuItem.price}" data-image="${menuItem.image}">Order Now</a>
                </div>
              </div>
            </div>
          </div>
        `;
        menuContainer.innerHTML += menuCard;
      });
      // Re-initialize Swiper after loading new content
      new Swiper(".swiper", {
        slidesPerView: "auto",
        spaceBetween: 30,
      });

      // Wire add-to-cart buttons
      document.querySelectorAll('.add-to-cart').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const target = e.currentTarget;
          const item = {
            id: target.getAttribute('data-id'),
            name: target.getAttribute('data-name'),
            price: Number(target.getAttribute('data-price')),
            image: target.getAttribute('data-image')
          };
          if (window.Cart && typeof window.Cart.add === 'function') {
            window.Cart.add(item);
          }
        });
      });

      // Wire order-now: add to cart then go to checkout
      document.querySelectorAll('.order-now').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const target = e.currentTarget;
          const item = {
            id: target.getAttribute('data-id'),
            name: target.getAttribute('data-name'),
            price: Number(target.getAttribute('data-price')),
            image: target.getAttribute('data-image')
          };
          if (window.Cart && typeof window.Cart.add === 'function') {
            window.Cart.add(item);
          }
          window.location.href = 'checkout.html';
        });
      });
    })
    .catch((error) => {
      console.error("Error fetching menu items: ", error);
    });
}

// Function to fetch client review from Firestore
function loadClientReview() {
  db.collection("clientReviews")
    .doc("mainReview") // Assuming there's a single main review document
    .get()
    .then((doc) => {
      if (doc.exists) {
        const review = doc.data();
        clientContainer.querySelector(".section__description").innerText = `"${review.reviewText}"`;
        clientContainer.querySelector(".client__details h4").innerText = review.userName;
        clientContainer.querySelector(".client__details h5").innerText = review.userTitle;
        // You might need to update the rating dynamically based on the data
        clientContainer.querySelector(".client__rating span:last-child").innerText = review.rating;
      } else {
        console.log("No such document!");
      }
    })
    .catch((error) => {
      console.error("Error fetching client review: ", error);
    });
}

// Your existing JavaScript code for animations and navigation
menuBtn.addEventListener("click", (e) => {
  navLinks.classList.toggle("open");
  const isOpen = navLinks.classList.contains("open");
  menuBtnIcon.setAttribute("class", isOpen ? "ri-close-line" : "ri-menu-line");
});

navLinks.addEventListener("click", (e) => {
  navLinks.classList.remove("open");
  menuBtnIcon.setAttribute("class", "ri-menu-line");
});

const scrollRevealOption = {
  distance: "50px",
  origin: "bottom",
  duration: 1000,
};

ScrollReveal().reveal(".header__image img", {
  ...scrollRevealOption,
  origin: "right",
});
ScrollReveal().reveal(".header__tag", {
  ...scrollRevealOption,
  delay: 500,
});
ScrollReveal().reveal(".header__content h1", {
  ...scrollRevealOption,
  delay: 1000,
});
ScrollReveal().reveal(".header__content .section__description", {
  ...scrollRevealOption,
  delay: 1500,
});
ScrollReveal().reveal(".header__btns", {
  ...scrollRevealOption,
  delay: 2000,
});

ScrollReveal().reveal(".service__card", {
  ...scrollRevealOption,
  interval: 500,
});

ScrollReveal().reveal(".client__image img", {
  ...scrollRevealOption,
  origin: "left",
});
ScrollReveal().reveal(".client__content .section__subheader", {
  ...scrollRevealOption,
  delay: 500,
});
ScrollReveal().reveal(".client__content .section__header", {
  ...scrollRevealOption,
  delay: 1000,
});
ScrollReveal().reveal(".client__content .section__description", {
  ...scrollRevealOption,
  delay: 1500,
});
ScrollReveal().reveal(".client__details", {
  ...scrollRevealOption,
  delay: 2000,
});
ScrollReveal().reveal(".client__rating", {
  ...scrollRevealOption,
  delay: 2500,
});

ScrollReveal().reveal(".download__image img", {
  ...scrollRevealOption,
  origin: "right",
});
ScrollReveal().reveal(".download__content .section__subheader", {
  ...scrollRevealOption,
  delay: 500,
});
ScrollReveal().reveal(".download__content .section__header", {
  ...scrollRevealOption,
  delay: 1000,
});
ScrollReveal().reveal(".download__content .section__description", {
  ...scrollRevealOption,
  delay: 1500,
});
ScrollReveal().reveal(".download__btn", {
  ...scrollRevealOption,
  delay: 2000,
});

// Theme toggle
(function(){
  var toggle = document.getElementById('theme-toggle');
  function applyTheme(theme){ document.documentElement.setAttribute('data-theme', theme); }
  function readTheme(){ return localStorage.getItem('theme') || 'light'; }
  function writeTheme(v){ localStorage.setItem('theme', v); }
  var current = readTheme();
  applyTheme(current);
  if (toggle) toggle.addEventListener('click', function(){
    current = (current === 'light') ? 'dark' : 'light';
    writeTheme(current);
    applyTheme(current);
  });
})();