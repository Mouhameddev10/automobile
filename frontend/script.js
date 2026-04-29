// ===== VARIABLES =====
let cars = [];
let cart = [];
let currentFilter = 'all';
let searchQuery = '';

// ===== DOM ELEMENTS =====
const loader = document.getElementById('loader');
const carsGrid = document.getElementById('cars-grid');
const cartItems = document.getElementById('cart-items');
const cartCount = document.getElementById('cart-count');
const cartTotal = document.getElementById('total-price');
const filterBtns = document.querySelectorAll('.filter-btn');
const carSearchInput = document.getElementById('car-search');
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    // Ultra-fast loader - immediately hide when DOM is ready
    requestAnimationFrame(() => {
        loader.style.opacity = '0';
        setTimeout(() => {
            loader.style.display = 'none';
        }, 200);
    });
    
    // Load main content first
    loadCars();
    setupEventListeners();
    setupScrollAnimations();
    refreshClientNav();
    setupFeaturesModal();
    setupDetailsModal();
});

function setupFeaturesModal() {
    const featuresBtn = document.getElementById('features-btn');
    const featuresModal = document.getElementById('features-modal');
    const closeBtn = document.querySelector('.close-features');

    if (featuresBtn && featuresModal) {
        featuresBtn.addEventListener('click', () => {
            renderSettingsModal();
            featuresModal.classList.add('active');
            document.body.style.overflow = 'hidden'; // Empêche le défilement
        });

        const closeModal = () => {
            featuresModal.classList.remove('active');
            document.body.style.overflow = '';
        };

        closeBtn.addEventListener('click', closeModal);

        // Fermer en cliquant à l'extérieur
        featuresModal.addEventListener('click', (e) => {
            if (e.target === featuresModal) {
                closeModal();
            }
        });

        // Fermer avec la touche Echap
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && featuresModal.classList.contains('active')) {
                closeModal();
            }
        });
    }
}

function renderSettingsModal() {
    const container = document.getElementById('settings-modal-body');
    if (!container) return;

    const wishlistIds = JSON.parse(localStorage.getItem('wishlist') || '[]');
    const favoriteCars = cars.filter(car => wishlistIds.includes(car.id));
    const clientName = localStorage.getItem('clientName');

    let html = '';

    // Section Sécurité & Compte
    html += `
        <div class="settings-section">
            <h3 class="settings-title"><i class="fas fa-shield-halved"></i> Sécurité du Compte</h3>
            <div class="security-card">
                ${clientName ? `
                    <div class="security-info">
                        <i class="fas fa-user-check"></i>
                        <div>
                            <p>Connecté en tant que <strong>${clientName}</strong></p>
                            <span>Session active sécurisée</span>
                        </div>
                    </div>
                    <div class="security-actions">
                        <button class="btn btn-small btn-secondary" onclick="changePasswordPlaceholder()">
                            <i class="fas fa-key"></i> Changer le mot de passe
                        </button>
                        <button class="btn btn-small btn-danger" onclick="logoutClient()">
                            <i class="fas fa-right-from-bracket"></i> Se déconnecter
                        </button>
                    </div>
                ` : `
                    <div class="security-info">
                        <i class="fas fa-user-slash"></i>
                        <div>
                            <p>Vous n'êtes pas encore connecté</p>
                            <span>Connectez-vous pour plus de sécurité</span>
                        </div>
                    </div>
                    <div class="security-actions">
                        <a href="signin.html" class="btn btn-small btn-primary">
                            <i class="fas fa-right-to-bracket"></i> S'identifier maintenant
                        </a>
                    </div>
                `}
                
                <div class="security-features-list">
                    <div class="sec-feature-item disabled">
                        <i class="fas fa-mobile-screen-button"></i>
                        <span>Double Authentification (2FA)</span>
                        <small>Bientôt disponible</small>
                    </div>
                    <div class="sec-feature-item disabled">
                        <i class="fas fa-history"></i>
                        <span>Historique de connexion</span>
                        <small>Bientôt disponible</small>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Section Favoris
    html += `
        <div class="settings-section" style="margin-top: 2.5rem;">
            <h3 class="settings-title"><i class="fas fa-heart"></i> Mes Véhicules Favoris</h3>
    `;

    if (favoriteCars.length === 0) {
        html += `
            <div class="wishlist-empty">
                <i class="fas fa-heart-crack"></i>
                <p>Vous n'avez pas encore de véhicules favoris.</p>
                <p style="font-size: 0.8rem; margin-top: 0.5rem;">Cliquez sur le bouton "Favori" d'une voiture pour l'ajouter ici.</p>
            </div>
        `;
    } else {
        html += `
            <div class="wishlist-modal-list">
                ${favoriteCars.map(car => `
                    <div class="wishlist-item">
                        <img src="${car.image}" alt="${car.name}" onclick="openCarDetails(${car.id})">
                        <div class="wishlist-item-info">
                            <h4>${car.name}</h4>
                            <p>${formatPrice(car.price)}</p>
                        </div>
                        <div class="wishlist-item-actions">
                            <button class="btn btn-small btn-primary" onclick="openCarDetails(${car.id})" title="Détails">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn btn-small btn-danger" onclick="removeFromWishlistInModal(${car.id})" title="Supprimer">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    html += `</div>`;
    container.innerHTML = html;
}

function changePasswordPlaceholder() {
    showNotification('La modification du mot de passe sera disponible prochainement.', 'info');
}

function logoutClient() {
    if (confirm('Voulez-vous vous déconnecter de votre compte ?')) {
        localStorage.removeItem('clientToken');
        localStorage.removeItem('clientName');
        window.location.reload();
    }
}

function removeFromWishlistInModal(carId) {
    let wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    wishlist = wishlist.filter(id => Number(id) !== Number(carId));
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    renderSettingsModal();
    displayCars(); // Mettre à jour les cœurs sur la grille principale
}

function refreshClientNav() {
    const link = document.querySelector('a.nav-signin');
    if (!link) return;
    const name = localStorage.getItem('clientName');
    if (name) {
        const safe = name.replace(/</g, '').replace(/>/g, '');
        link.innerHTML = '<i class="fas fa-user-check"></i><span> ' + safe + '</span>';
        link.title = 'Cliquer pour se déconnecter';
        link.href = '#';
        link.onclick = function (e) {
            e.preventDefault();
            if (confirm('Voulez-vous vous déconnecter ?')) {
                localStorage.removeItem('clientToken');
                localStorage.removeItem('clientName');
                window.location.reload();
            }
        };
    }
}

// ===== EVENT LISTENERS =====
function setupEventListeners() {
    // Mobile menu toggle
    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        hamburger.classList.toggle('active');
    });

    // Filter buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            displayCars();
        });
    });

    // Search input
    if (carSearchInput) {
        carSearchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase();
            displayCars();
        });
    }

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                // Close mobile menu if open
                navMenu.classList.remove('active');
            }
        });
    });
}

// ===== LOAD CARS =====
async function loadCars() {
    try {
        const response = await fetch('/api/cars');
        cars = await response.json();
        console.log('Voitures chargées:', cars.length);
        displayCars();
    } catch (error) {
        console.error('Erreur lors du chargement:', error);
        showNotification('Erreur de chargement des voitures', 'error');
    }
}

// ===== DISPLAY CARS =====
function displayCars() {
    let filteredCars = currentFilter === 'all' 
        ? cars 
        : cars.filter(car => car.category === currentFilter);

    // Apply search filter
    if (searchQuery) {
        filteredCars = filteredCars.filter(car => 
            car.name.toLowerCase().includes(searchQuery) || 
            car.description.toLowerCase().includes(searchQuery) ||
            car.category.toLowerCase().includes(searchQuery)
        );
    }

    if (filteredCars.length === 0) {
        carsGrid.innerHTML = '<p class="no-cars">Aucune voiture trouvée.</p>';
        return;
    }

    carsGrid.innerHTML = filteredCars.map(car => `
        <div class="car-card fade-in">
            <img src="${car.image}" alt="${car.name}" class="car-image" onclick="openCarDetails(${car.id})" onerror="this.src='https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80'">
            <div class="car-info">
                <h3 class="car-name" onclick="openCarDetails(${car.id})">${car.name}</h3>
                <p class="car-price">${formatPrice(car.price)}</p>
                <p class="car-description">${car.description.substring(0, 100)}...</p>
                <div class="car-actions" style="display: flex; gap: 0.5rem;">
                    <button class="btn btn-small btn-primary" style="flex: 2; font-weight: bold; letter-spacing: 1px;" onclick="openCarDetails(${car.id})">
                        <i class="fas fa-eye"></i>
                        <span>DÉTAILS</span>
                    </button>
                    <button class="btn btn-small ${isInWishlist(car.id) ? 'btn-wishlist-active' : 'btn-wishlist'}" style="flex: 1; font-weight: bold;" onclick="toggleWishlist(event, ${car.id})">
                        <i class="fas fa-heart"></i>
                        <span>FAVORI</span>
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    // Trigger fade-in animation with performance optimization
    requestAnimationFrame(() => {
        document.querySelectorAll('.fade-in').forEach(el => {
            el.classList.add('visible');
        });
    });
}

// ===== DETAILS MODAL FUNCTIONS =====
function setupDetailsModal() {
    const modal = document.getElementById('car-details-modal');
    const closeBtn = document.querySelector('.close-details');
    
    if (closeBtn) {
        closeBtn.onclick = () => modal.classList.remove('active');
    }
    
    window.onclick = (event) => {
        if (event.target === modal) {
            modal.classList.remove('active');
        }
    };
}

function openCarDetails(carId) {
    const car = cars.find(c => Number(c.id) === Number(carId));
    if (!car) return;

    const modal = document.getElementById('car-details-modal');
    const detailsBody = document.getElementById('details-body');
    
    // Extraire quelques caractéristiques de la description si possible
    const specs = getSpecsByCategory(car.category);
    
    detailsBody.innerHTML = `
        <div class="details-grid">
            <div class="details-image-side">
                <img src="${car.image}" alt="${car.name}">
            </div>
            <div class="details-info-side">
                <span class="details-tag">${car.category}</span>
                <h2 class="details-title">${car.name}</h2>
                <p class="details-price">${formatPrice(car.price)}</p>
                <p class="details-desc">${car.description}</p>
                
                <div class="tech-specs">
                    <h4><i class="fas fa-clipboard-list"></i> Fiche Technique</h4>
                    <div class="specs-grid">
                        <div class="spec-item">
                            <i class="fas fa-microchip"></i>
                            <div>
                                <span>Moteur</span>
                                <strong>${specs.engine}</strong>
                            </div>
                        </div>
                        <div class="spec-item">
                            <i class="fas fa-bolt"></i>
                            <div>
                                <span>Puissance</span>
                                <strong>${specs.power}</strong>
                            </div>
                        </div>
                        <div class="spec-item">
                            <i class="fas fa-gauge-high"></i>
                            <div>
                                <span>0-100 km/h</span>
                                <strong>${specs.acceleration}</strong>
                            </div>
                        </div>
                        <div class="spec-item">
                            <i class="fas fa-gears"></i>
                            <div>
                                <span>Transmission</span>
                                <strong>${specs.transmission}</strong>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="appointment-section">
                    <h4><i class="fas fa-calendar-alt"></i> Réserver un Essai</h4>
                    <div class="appointment-inputs">
                        <input type="date" id="appointment-date" min="${new Date().toISOString().split('T')[0]}">
                        <select id="appointment-time">
                            <option value="09:00">09:00</option>
                            <option value="11:00">11:00</option>
                            <option value="14:00">14:00</option>
                            <option value="16:00">16:00</option>
                        </select>
                    </div>
                    <button class="btn btn-secondary btn-full" onclick="bookAppointment('${car.name}')">
                        CONFIRMER LE RENDEZ-VOUS
                    </button>
                </div>

                <div class="car-actions" style="margin-top: 1.5rem;">
                    <a href="https://wa.me/221771234567?text=Bonjour, je suis intéressé par la voiture ${encodeURIComponent(car.name)}" 
                       class="btn btn-whatsapp" target="_blank" style="flex:1; text-align:center; text-decoration:none;">
                        <i class="fab fa-whatsapp"></i> CONTACTER UN CONSEILLER
                    </a>
                </div>
            </div>
        </div>
    `;

    modal.classList.add('active');
}

function bookAppointment(carName) {
    const date = document.getElementById('appointment-date').value;
    const time = document.getElementById('appointment-time').value;
    
    if (!date) {
        showNotification('Veuillez choisir une date', 'error');
        return;
    }

    const message = `Bonjour LUXE AUTO, je souhaite prendre rendez-vous pour voir la voiture *${carName}* le *${date}* à *${time}*.`;
    const whatsappUrl = `https://wa.me/221771234567?text=${encodeURIComponent(message)}`;
    
    window.open(whatsappUrl, '_blank');
}

function getSpecsByCategory(category) {
    const defaults = {
        "Sport": { engine: "V8 Biturbo", power: "630 ch", acceleration: "3.2s", transmission: "Auto 8 rapports" },
        "SUV": { engine: "V8 4.0L", power: "585 ch", acceleration: "4.5s", transmission: "Intégrale 4WD" },
        "GT": { engine: "W12 6.0L", power: "650 ch", acceleration: "3.7s", transmission: "Double embrayage" },
        "Électrique": { engine: "Tri-moteur", power: "1020 ch", acceleration: "2.1s", transmission: "Direct Drive" }
    };
    return defaults[category] || defaults["Sport"];
}

// ===== WISHLIST FUNCTIONS =====
function toggleWishlist(event, carId) {
    event.stopPropagation();
    let wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    const index = wishlist.indexOf(carId);
    
    if (index === -1) {
        wishlist.push(carId);
        showNotification('Ajouté aux favoris', 'success');
    } else {
        wishlist.splice(index, 1);
        showNotification('Retiré des favoris', 'info');
    }
    
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    displayCars();
}

function isInWishlist(carId) {
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    return wishlist.includes(carId);
}

// ===== CART FUNCTIONS =====
function addToCart(carId) {
    console.log('Ajout au panier voiture ID:', carId);
    
    const car = cars.find(c => Number(c.id) === Number(carId));
    if (!car) {
        console.error('Voiture non trouvée:', carId);
        return;
    }

    console.log('Voiture trouvée:', car);

    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    console.log('Panier actuel:', cart);
    
    // Check if car already in cart
    const existingItem = cart.find(item => Number(item.id) === Number(carId));
    if (existingItem) {
        console.log('Voiture déjà dans le panier:', existingItem);
        showNotification('Cette voiture est déjà dans votre panier', 'warning');
        return;
    }

    // Add car to cart
    const cartItem = {
        id: car.id,
        name: car.name,
        price: car.price,
        image: car.image,
        quantity: 1
    };
    
    cart.push(cartItem);
    console.log('Panier après ajout:', cart);

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    
    // Save cart to server immediately
    saveCartToServer(cart);
    
    showNotification(`${car.name} ajoutée au panier`, 'success');
}

function getCartSessionId() {
    let id = localStorage.getItem('cartSessionId');
    if (!id) {
        id = 'sess-' + Date.now() + '-' + Math.random().toString(36).slice(2, 11);
        localStorage.setItem('cartSessionId', id);
    }
    return id;
}

function saveCartToServer(cart) {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const sessionId = getCartSessionId();

    console.log('Envoi panier au serveur:', { sessionId, items: cart.length, total });

    fetch('/api/carts', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            sessionId,
            items: cart,
            total,
            customerName: 'Client site web',
            customerPhone: '',
            customerEmail: ''
        })
    })
        .then(response => {
            console.log('Réponse serveur panier:', response.status);
            if (!response.ok) {
                throw new Error('Erreur lors de la sauvegarde du panier');
            }
            return response.json();
        })
        .then(data => {
            console.log('Panier synchronisé (admin):', data.id);
        })
        .catch(error => {
            console.error('Error saving cart:', error);
            showNotification('Erreur lors de la sauvegarde du panier', 'error');
        });
}

function removeFromCart(carId) {
    console.log('Suppression du panier voiture ID:', carId);
    
    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    console.log('Panier avant suppression:', cart);
    
    cart = cart.filter(item => Number(item.id) !== Number(carId));
    console.log('Panier après suppression:', cart);
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCart();
    updateCartCount();
    
    // Save updated cart to server
    saveCartToServer(cart);
    
    showNotification('Voiture retirée du panier', 'info');
}

function clearCart() {
    console.log('Vidage du panier');

    const stored = JSON.parse(localStorage.getItem('cart') || '[]');
    if (stored.length === 0) {
        showNotification('Votre panier est déjà vide', 'info');
        return;
    }

    localStorage.setItem('cart', JSON.stringify([]));
    updateCart();
    updateCartCount();
    saveCartToServer([]);

    showNotification('Panier vidé avec succès', 'success');
}

function updateQuantity(carId, newQty) {
    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const idx = cart.findIndex(item => Number(item.id) === Number(carId));
    if (idx === -1) return;

    if (newQty < 1) {
        removeFromCart(carId);
        return;
    }

    cart[idx].quantity = newQty;
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCart();
    updateCartCount();
    saveCartToServer(cart);
}

window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.clearCart = clearCart;
window.contactWhatsApp = contactWhatsApp;

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = count;
    console.log('Compteur panier mis à jour:', count);
}

function updateCart() {
    // Get cart from localStorage
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    console.log('Mise à jour affichage panier:', cart);
    
    // Update cart count
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = count;
    cartCount.style.display = count > 0 ? 'flex' : 'none';

    // Update cart items
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Votre panier est vide</p>';
        cartTotal.textContent = '0 FCFA';
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image" onerror="this.src='https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&q=80'">
                <div class="cart-item-info">
                    <h4 class="cart-item-name">${item.name}</h4>
                    <p class="cart-item-price">${formatPrice(item.price)}</p>
                </div>
                <div class="cart-item-quantity">
                    <button type="button" class="qty-btn" onclick="updateQuantity(${item.id}, ${item.quantity - 1})" aria-label="Diminuer">−</button>
                    <span>${item.quantity}</span>
                    <button type="button" class="qty-btn" onclick="updateQuantity(${item.id}, ${item.quantity + 1})" aria-label="Augmenter">+</button>
                </div>
                <button type="button" class="btn btn-small btn-danger remove-btn" onclick="removeFromCart(${item.id})" title="Retirer du panier">
                    <i class="fas fa-times"></i> Retirer
                </button>
            </div>
        `).join('');

        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotal.textContent = formatPrice(total);
    }
}

// ===== WHATSAPP INTEGRATION =====
async function contactWhatsApp() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    console.log('Contact WhatsApp avec panier:', cart);
    
    if (cart.length === 0) {
        showNotification('Votre panier est vide', 'warning');
        return;
    }

    const total = cart.reduce((sum, car) => sum + car.price, 0);
    const order = {
        items: cart.map(car => ({ id: car.id, name: car.name, price: car.price, qty: 1 })),
        total,
        createdAt: new Date().toISOString(),
        customerName: 'Client Web'
    };

    try {
        await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order)
        });
    } catch (error) {
        console.error('Erreur en envoyant la commande:', error);
    }

    const carList = cart.map(car => `- ${car.name}: ${formatPrice(car.price)}`).join('\n');
    const message = `Bonjour, je suis intéressé par les voitures suivantes:\n\n${carList}\n\nTotal: ${formatPrice(total)}\n\nPouvez-vous me donner plus d'informations ?`;
    const whatsappUrl = `https://wa.me/221771234567?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
}

// ===== VIEW CAR DETAILS =====
function viewCar(carId) {
    const car = cars.find(c => Number(c.id) === Number(carId));
    if (!car) return;

    // Scroll to cars section and highlight the car
    document.getElementById('cars').scrollIntoView({ behavior: 'smooth' });
    
    setTimeout(() => {
        const carCard = document.querySelector(`.car-card:nth-child(${cars.findIndex(c => c.id === carId) + 1})`);
        if (carCard) {
            carCard.style.border = '2px solid var(--primary-color)';
            carCard.style.boxShadow = '0 0 30px var(--primary-color)';
            
            setTimeout(() => {
                carCard.style.border = '';
                carCard.style.boxShadow = '';
            }, 3000);
        }
    }, 500);
}

// ===== NOTIFICATIONS =====
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Add styles if not already in the document
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 100px;
                right: 20px;
                background: var(--card-bg);
                border: 1px solid var(--border-color);
                border-radius: 10px;
                padding: 1rem 1.5rem;
                display: flex;
                align-items: center;
                gap: 10px;
                z-index: 10000;
                animation: slideInRight 0.3s ease;
                max-width: 300px;
            }
            .notification-success { border-color: #4CAF50; color: #4CAF50; }
            .notification-warning { border-color: #FF9800; color: #FF9800; }
            .notification-info { border-color: var(--accent-color); color: var(--accent-color); }
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// ===== SCROLL ANIMATIONS =====
function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    // Observe all fade-in elements
    document.querySelectorAll('.fade-in').forEach(el => {
        observer.observe(el);
    });
}

// ===== UTILITY FUNCTIONS =====
function formatPrice(price) {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'XOF',
        minimumFractionDigits: 0
    }).format(price);
}

function displayError(message) {
    carsGrid.innerHTML = `
        <div class="error-message">
            <i class="fas fa-exclamation-triangle"></i>
            <p>${message}</p>
        </div>
    `;
}

// ===== IMAGE PREVIEW =====
let uploadedImageData = null;

function previewImage(event) {
    const file = event.target.files[0];
    const preview = document.getElementById('image-preview');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            uploadedImageData = e.target.result;
            preview.innerHTML = `<img src="${uploadedImageData}" alt="Preview">`;
            preview.classList.add('show');
        };
        reader.readAsDataURL(file);
    } else {
        preview.classList.remove('show');
        uploadedImageData = null;
    }
}

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K to focus search (if search is implemented)
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        // Focus search input if exists
    }
    
    // Escape to close mobile menu
    if (e.key === 'Escape') {
        navMenu.classList.remove('active');
    }
});

// ===== LAZY LOADING =====
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src || img.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// ===== PERFORMANCE OPTIMIZATION =====
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        // Recalculate layout if needed
        displayCars();
    }, 250);
});

// ===== ERROR HANDLING =====
window.addEventListener('error', (e) => {
    console.error('JavaScript error:', e.error);
    showNotification('Une erreur est survenue', 'error');
});

// ===== ANALYTICS (placeholder) =====
function trackEvent(eventName, properties = {}) {
    // Placeholder for analytics tracking
    console.log('Track event:', eventName, properties);
}

// Track page view
trackEvent('page_view', {
    page: window.location.pathname,
    title: document.title
});
