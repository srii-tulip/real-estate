
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import {
    getDatabase,
    ref,
    set,
    get,
    push
} from "firebase/database";

// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyChRR_ev-gpwOsuJPx5fAUoaXimH8cRbeI",
    authDomain: "smart-real-estate-5b1f1.firebaseapp.com",
    databaseURL: "https://smart-real-estate-5b1f1-default-rtdb.firebaseio.com",
    projectId: "smart-real-estate-5b1f1",
    storageBucket: "smart-real-estate-5b1f1.firebasestorage.app",
    messagingSenderId: "387897093446",
    appId: "1:387897093446:web:966b77a0071f28273a0947",
    measurementId: "G-XMH2G8MBZ2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const database = getDatabase(app);

// Current Mode
let currentMode = "Buy";

// Property Data
const properties = [
    {
        id: 1,
        name: "The Azure Residence",
        location: "ECR, Chennai",
        price: 18500000,
        type: "Buy",
        beds: 4,
        sqft: 2800,
        image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800"
    },
    {
        id: 2,
        name: "Garden View Villa",
        location: "OMR, Chennai",
        price: 12900000,
        type: "Buy",
        beds: 3,
        sqft: 2150,
        image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800"
    },
    {
        id: 3,
        name: "Minimalist Apartment",
        location: "Adyar, Chennai",
        price: 65000,
        type: "Rent",
        beds: 2,
        sqft: 1450,
        image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800"
    },
    {
        id: 4,
        name: "Palm Grove Apartment",
        location: "Velachery, Chennai",
        price: 8900000,
        type: "Buy",
        beds: 3,
        sqft: 1680,
        image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800"
    },
    {
        id: 5,
        name: "Skyline Penthouse",
        location: "Nungambakkam, Chennai",
        price: 110000,
        type: "Rent",
        beds: 3,
        sqft: 2300,
        image: "https://images.unsplash.com/photo-1600607687644-c7171b42498f?w=800"
    },
    {
        id: 6,
        name: "Courtyard House",
        location: "Anna Nagar, Chennai",
        price: 15600000,
        type: "Buy",
        beds: 4,
        sqft: 2600,
        image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800"
    }
];

// Format Price
function formatPrice(price, type) {
    if (type === "Rent") {
        return "₹" + price.toLocaleString("en-IN") + "/month";
    }

    if (price >= 10000000) {
        return "₹" + (price / 10000000).toFixed(2) + " Cr";
    }

    return "₹" + (price / 100000).toFixed(0) + " L";
}

// Display Properties
function displayProperties(list = properties.filter(p => p.type === currentMode)) {
    const grid = document.getElementById("propertyGrid");

    if (!grid) return;

    if (!list.length) {
        grid.innerHTML = "<p>No properties found. Try another search.</p>";
        return;
    }

    grid.innerHTML = list.map(p => `
        <article class="property-card">
            <img src="${p.image}" alt="${p.name}">
            <div class="property-info">
                <small>📍 ${p.location}</small>
                <h3>${p.name}</h3>
                <p>🛏 ${p.beds} Bedrooms</p>
                <p>📐 ${p.sqft.toLocaleString("en-IN")} Sq.ft</p>
                <div class="property-price">
                    <strong>${formatPrice(p.price, p.type)}</strong>
                    <button onclick="viewProperty(${p.id})">Details →</button>
                </div>
            </div>
        </article>
    `).join("");
}

// Buy / Rent Mode
function changeMode(mode, button) {
    currentMode = mode;

    document.querySelectorAll(".tabs button").forEach(btn => {
        btn.classList.remove("active");
    });

    button.classList.add("active");
    searchProperties();
}

// Search Properties
function searchProperties() {
    const location = document.getElementById("location").value.toLowerCase().trim();
    const budget = document.getElementById("budget").value;

    const filtered = properties.filter(p => {
        const locationMatch =
            p.location.toLowerCase().includes(location) ||
            p.name.toLowerCase().includes(location);

        let budgetMatch = true;

        if (budget === "low") {
            budgetMatch = p.price < 10000000;
        } else if (budget === "medium") {
            budgetMatch = p.price >= 10000000 && p.price <= 20000000;
        } else if (budget === "high") {
            budgetMatch = p.price > 20000000;
        }

        return p.type === currentMode && locationMatch && budgetMatch;
    });

    displayProperties(filtered);
}

// Reset Filters
function resetFilters() {
    document.getElementById("location").value = "";
    document.getElementById("budget").value = "all";
    displayProperties();
}

// Property Details
function viewProperty(id) {
    const p = properties.find(item => item.id === id);

    if (!p) return;

    showMessage(
        p.name + " | " + p.location + " | " + formatPrice(p.price, p.type)
    );
}

// EMI Calculator
function calculateEMI() {
    const amount = Number(document.getElementById("loan").value);
    const rate = Number(document.getElementById("interest").value) / 1200;
    const years = Number(document.getElementById("years").value);

    if (amount <= 0 || years <= 0 || rate < 0) {
        showMessage("Please enter valid loan details.");
        return;
    }

    const months = years * 12;

    const emi = rate === 0
        ? amount / months
        : amount * rate * Math.pow(1 + rate, months) /
          (Math.pow(1 + rate, months) - 1);

    document.getElementById("emi").innerText =
        "₹" + Math.round(emi).toLocaleString("en-IN");
}

// Mobile Menu
function toggleMenu() {
    document.getElementById("navLinks").classList.toggle("show");
}

// Toast Message
function showMessage(message) {
    const toast = document.getElementById("toast");

    if (!toast) return;

    toast.innerText = message;
    toast.style.display = "block";

    clearTimeout(window.toastTimer);

    window.toastTimer = setTimeout(() => {
        toast.style.display = "none";
    }, 3000);
}

// Save Property to Firebase
async function saveProperty(property) {
    try {
        const propertyRef = push(ref(database, "properties"));
        await set(propertyRef, property);
        showMessage("Property saved successfully!");
    } catch (error) {
        console.error("Firebase Error:", error);
        showMessage("Unable to save property.");
    }
}

// Read Properties from Firebase
async function getFirebaseProperties() {
    try {
        const snapshot = await get(ref(database, "properties"));

        if (snapshot.exists()) {
            return Object.values(snapshot.val());
        }

        return [];
    } catch (error) {
        console.error("Firebase Error:", error);
        return [];
    }
}

// Load Website
document.addEventListener("DOMContentLoaded", () => {
    displayProperties();

    if (
        document.getElementById("loan") &&
        document.getElementById("interest") &&
        document.getElementById("years")
    ) {
        calculateEMI();
    }
});

// Make Functions Available to HTML
window.changeMode = changeMode;
window.searchProperties = searchProperties;
window.resetFilters = resetFilters;
window.viewProperty = viewProperty;
window.calculateEMI = calculateEMI;
window.toggleMenu = toggleMenu;
window.saveProperty = saveProperty;
window.getFirebaseProperties = getFirebaseProperties;
window.showMessage = showMessage;
