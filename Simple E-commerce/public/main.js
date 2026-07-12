// Local Storage Management
let cart = JSON.parse(localStorage.getItem('cart') || '[]');
let user = JSON.parse(localStorage.getItem('user') || 'null');

function formatINR(amount) {
    return amount.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
}

function updateCartUI() {
    const cartCountEl = document.getElementById('cart-count');
    if (cartCountEl) {
        cartCountEl.textContent = cart.reduce((sum, item) => sum + (item?.quantity || 0), 0);
    }
}

function updateAuthUI() {
    const loginLink = document.getElementById('nav-login');
    const registerLink = document.getElementById('nav-register');
    const logoutLink = document.getElementById('nav-logout');
    const userNameDisplay = document.getElementById('nav-username');

    if (user && user.token) {
        if (loginLink) loginLink.classList.add('hidden');
        if (registerLink) registerLink.classList.add('hidden');
        if (logoutLink) logoutLink.classList.remove('hidden');
        if (userNameDisplay) {
            userNameDisplay.classList.remove('hidden');
            userNameDisplay.textContent = `Hi, ${user?.name}`;
        }
    } else {
        if (loginLink) loginLink.classList.remove('hidden');
        if (registerLink) registerLink.classList.remove('hidden');
        if (logoutLink) logoutLink.classList.add('hidden');
        if (userNameDisplay) userNameDisplay.classList.add('hidden');
    }
}

function logout() {
    localStorage.removeItem('user');
    user = null;
    window.location.href = '/login.html';
}

const logoutBtn = document.getElementById('nav-logout');
if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        logout();
    });
}

function addToCart(product) {
    const existingItem = cart.find(item => item?._id === product?._id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    saveCart();
    alert('Item added to cart successfully!');
}

// ---------------------------
// Route Handlers (Page Logic)
// ---------------------------

async function renderProducts() {
    const productList = document.getElementById('product-list');
    if (!productList) return;

    try {
        const response = await fetch('/api/products');
        if (!response.ok) throw new Error(`Server status: ${response.status}`);
        
        const products = await response.json();

        productList.innerHTML = products.map(product => `
            <div class="card">
                <div class="card-image-wrapper">
                    <img src="${product?.image ?? ''}" alt="${product?.name ?? 'Product'}" class="card-image">
                </div>
                <h3>${product?.name ?? 'Unknown Product'}</h3>
                <div class="price">₹${formatINR(product?.price ?? 0)}</div>
                <p>${product?.description ?? ''}</p>
                <a href="/product.html?id=${product?._id}" class="btn btn-outline">View Details</a>
            </div>
        `).join('');
    } catch (error) {
        console.error(error);
        productList.innerHTML = `<p style="color: red;">Error loading products.</p>`;
    }
}

async function renderProductDetails() {
    const detailsContainer = document.getElementById('product-details');
    if (!detailsContainer) return;

    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (!productId) return detailsContainer.innerHTML = '<p>Product not found.</p>';

    try {
        const response = await fetch(`/api/products/${productId}`);
        if (!response.ok) throw new Error(`Server status: ${response.status}`);
        
        const product = await response.json();

        detailsContainer.innerHTML = `
            <div class="card product-detail-card">
                <div class="detail-image-wrapper">
                    <img src="${product?.image ?? ''}" alt="${product?.name ?? 'Product'}" class="detail-image">
                </div>
                <h2>${product?.name ?? 'Unknown Product'}</h2>
                <div class="price">₹${formatINR(product?.price ?? 0)}</div>
                <p style="margin-bottom: 2rem;">${product?.description ?? ''}</p>
                <button id="add-to-cart-btn" class="btn">Add to Cart</button>
            </div>
        `;

        document.getElementById('add-to-cart-btn')?.addEventListener('click', () => addToCart(product));
    } catch (error) {
        console.error(error);
        detailsContainer.innerHTML = `<p style="color: red;">Error loading product details.</p>`;
    }
}

function renderCart() {
    const cartContainer = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total');
    if (!cartContainer || !totalEl) return;

    if (cart.length === 0) {
        cartContainer.innerHTML = `
            <div class="card" style="text-align: center; padding: 3rem;">
                <h3>Your cart is empty</h3>
                <a href="/" class="btn btn-outline" style="max-width: 200px; margin: auto;">Continue Shopping</a>
            </div>
        `;
        totalEl.textContent = '0';
        document.getElementById('checkout-btn').style.display = 'none';
        return;
    }

    cartContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-left">
                <img src="${item?.image ?? ''}" alt="Product" class="cart-item-image">
                <div class="item-info">
                    <h4>${item?.name ?? 'Product'}</h4>
                    <div class="item-qty">Qty: ${item?.quantity ?? 1} × ₹${formatINR(item?.price || 0)}</div>
                </div>
            </div>
            <div class="item-total">₹${formatINR((item?.price || 0) * (item?.quantity || 1))}</div>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + ((item?.price || 0) * (item?.quantity || 0)), 0);
    totalEl.textContent = formatINR(total);
}

async function handleCheckout() {
    if (cart.length === 0) return alert('Your cart is empty!');
    
    if (!user || !user.token) {
        alert('Please log in to place an order.');
        window.location.href = '/login.html';
        return;
    }

    const total = cart.reduce((sum, item) => sum + ((item?.price || 0) * (item?.quantity || 0)), 0);
    const btn = document.getElementById('checkout-btn');
    btn.textContent = 'Processing...';
    btn.disabled = true;

    try {
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${user.token}` 
            },
            body: JSON.stringify({ items: cart, total })
        });
        
        const data = await response.json();

        if (response.ok) {
            alert(`Success! Order ID: ${data?.order?._id ?? 'N/A'}`);
            cart = []; 
            saveCart();
            window.location.href = '/'; 
        } else {
            alert(`Checkout failed: ${data?.error ?? 'Unknown error'}`);
            btn.textContent = 'Secure Checkout';
            btn.disabled = false;
        }
    } catch (error) {
        console.error(error);
        alert('Something went wrong during checkout.');
        btn.textContent = 'Secure Checkout';
        btn.disabled = false;
    }
}

// Auth Forms logic
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            if (res.ok) {
                localStorage.setItem('user', JSON.stringify(data));
                window.location.href = '/';
            } else {
                alert(data?.error || 'Login failed');
            }
        } catch (err) {
            alert('Server error');
        }
    });
}

const registerForm = document.getElementById('register-form');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });
            const data = await res.json();
            if (res.ok) {
                localStorage.setItem('user', JSON.stringify(data));
                window.location.href = '/';
            } else {
                alert(data?.error || 'Registration failed');
            }
        } catch (err) {
            alert('Server error');
        }
    });
}

// Initialize UI
updateCartUI();
updateAuthUI();
renderProducts();
renderProductDetails();
renderCart();

const checkoutBtn = document.getElementById('checkout-btn');
if (checkoutBtn) checkoutBtn.addEventListener('click', handleCheckout);

// Mobile Navigation Menu Toggle
document.addEventListener('DOMContentLoaded', () => {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.getElementById('nav-links');

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }
});