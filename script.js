let cart = JSON.parse(localStorage.getItem('cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
let selectedSize = {};

function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
        cartCount.classList.toggle('show', totalItems > 0);
    }
}

function updateWishlistCount() {
    const wishlistCount = document.querySelector('.wishlist-count');
    if (wishlistCount) {
        wishlistCount.textContent = wishlist.length;
        wishlistCount.classList.toggle('show', wishlist.length > 0);
    }
}

function showNotification(text) {
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <span class="notif-icon">&#10003;</span>
        <span class="notif-text">${text}</span>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => notification.classList.add('show'), 10);
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 2500);
}

function addToCart(productName, price, image, size) {
    if (!size) {
        showNotification('Please select a size');
        return;
    }
    
    const key = `${productName}-${size}`;
    const existingItem = cart.find(item => item.key === key);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            key: key,
            name: productName,
            price: price,
            image: image,
            size: size,
            quantity: 1
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    showNotification(`${productName} (${size}) added to bag!`);
}

function addToCartFromQV() {
    const modal = document.querySelector('.quick-view-modal.active');
    if (!modal) return;
    
    const name = modal.dataset.name;
    const price = parseInt(modal.dataset.price);
    const image = modal.dataset.image;
    const size = modal.querySelector('.quick-view-size-options button.selected');
    
    if (!size) {
        showNotification('Please select a size');
        return;
    }
    
    addToCart(name, price, image, size.textContent);
    closeQuickView();
}

function removeFromCart(key) {
    cart = cart.filter(item => item.key !== key);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    renderCartModal();
}

function updateQuantity(key, change) {
    const item = cart.find(i => i.key === key);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(key);
        } else {
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartCount();
            renderCartModal();
        }
    }
}

function toggleWishlist(productName, image, price) {
    const index = wishlist.findIndex(item => item.name === productName);
    
    if (index > -1) {
        wishlist.splice(index, 1);
        showNotification('Removed from wishlist');
    } else {
        wishlist.push({ name: productName, image, price });
        showNotification('Added to wishlist');
    }
    
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    updateWishlistCount();
    updateWishlistButtons();
}

function updateWishlistButtons() {
    document.querySelectorAll('.wishlist-btn').forEach(btn => {
        const name = btn.dataset.name;
        const isInWishlist = wishlist.some(item => item.name === name);
        btn.classList.toggle('active', isInWishlist);
    });
}

function orderViaWhatsApp(productName, price, size) {
    let msg = `Hello! I want to order:\n\n`;
    msg += `Product: ${productName}\n`;
    if (size) msg += `Size: ${size}\n`;
    msg += `Price: ₹${price.toLocaleString('en-IN')}\n\n`;
    msg += `Please confirm availability.`;
    
    window.open(`https://wa.me/917550033240?text=${encodeURIComponent(msg)}`, '_blank');
}

function orderCartViaWhatsApp() {
    if (cart.length === 0) {
        showNotification('Cart is empty!');
        return;
    }
    
    let msg = 'Hello! I want to order:\n\n';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        msg += `• ${item.name} (${item.size}) x${item.quantity} - ₹${itemTotal.toLocaleString('en-IN')}\n`;
    });
    
    msg += `\n__Total: ₹${total.toLocaleString('en-IN')}__\n\nPlease confirm availability & delivery.`;
    
    window.open(`https://wa.me/917550033240?text=${encodeURIComponent(msg)}`, '_blank');
}

function renderCartModal() {
    const cartModal = document.querySelector('.cart-modal');
    if (!cartModal) return;
    
    let total = 0;
    let html = '';
    
    if (cart.length === 0) {
        html = `
            <div class="cart-empty">
                <span class="empty-icon">&#128717;</span>
                <p>Your bag is empty</p>
                <a href="shop.html" class="btn" onclick="closeCartModal()">Start Shopping</a>
            </div>
        `;
    } else {
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            html += `
                <div class="cart-item">
                    <div class="cart-item-image">
                        <img src="${item.image}" alt="${item.name}">
                    </div>
                    <div class="cart-item-details">
                        <h4>${item.name}</h4>
                        <p class="size-info">Size: ${item.size}</p>
                        <p class="cart-item-price">₹${item.price.toLocaleString('en-IN')}</p>
                        <div class="cart-item-qty">
                            <button onclick="updateQuantity('${item.key}', -1)">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="updateQuantity('${item.key}', 1)">+</button>
                        </div>
                    </div>
                    <button class="cart-item-remove" onclick="removeFromCart('${item.key}')">&times;</button>
                </div>
            `;
        });
        
        html += `
            <div class="cart-footer">
                <div class="cart-total">
                    <span>Total:</span>
                    <span>₹${total.toLocaleString('en-IN')}</span>
                </div>
                <button class="wa-order-btn" onclick="orderCartViaWhatsApp()">
                    <span>&#128172;</span> Order via WhatsApp
                </button>
            </div>
        `;
    }
    
    cartModal.querySelector('.cart-content').innerHTML = html;
}

function openCartModal() {
    const cartModal = document.querySelector('.cart-modal');
    const overlay = document.querySelector('.cart-overlay');
    if (cartModal && overlay) {
        renderCartModal();
        cartModal.classList.add('active');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeCartModal() {
    const cartModal = document.querySelector('.cart-modal');
    const overlay = document.querySelector('.cart-overlay');
    if (cartModal && overlay) {
        cartModal.classList.remove('active');
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function openQuickView(name, price, image) {
    const modal = document.querySelector('.quick-view-modal');
    if (!modal) return;
    
    modal.dataset.name = name;
    modal.dataset.price = price;
    modal.dataset.image = image;
    
    modal.querySelector('.quick-view-image img').src = image;
    modal.querySelector('.quick-view-details h2').textContent = name;
    modal.querySelector('.quick-view-details .price').innerHTML = `₹${price.toLocaleString('en-IN')}`;
    
    modal.querySelectorAll('.quick-view-size-options button').forEach(btn => {
        btn.classList.remove('selected');
    });
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeQuickView() {
    const modal = document.querySelector('.quick-view-modal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function selectSize(button) {
    button.parentElement.querySelectorAll('button').forEach(btn => btn.classList.remove('selected'));
    button.classList.add('selected');
}

function openSizeGuide() {
    document.querySelector('.size-guide-modal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeSizeGuide() {
    document.querySelector('.size-guide-modal').classList.remove('active');
    document.body.style.overflow = '';
}

function orderFromQuickView() {
    const modal = document.querySelector('.quick-view-modal.active');
    if (!modal) return;
    
    const name = modal.dataset.name;
    const price = parseInt(modal.dataset.price);
    const size = modal.querySelector('.quick-view-size-options button.selected');
    
    orderViaWhatsApp(name, price, size ? size.textContent : null);
    closeQuickView();
}

function openWishlist() {
    // Build/show a wishlist drawer (reuse cart modal style)
    const existing = document.querySelector('.wishlist-drawer');
    if (existing) existing.remove();

    const drawer = document.createElement('div');
    drawer.className = 'wishlist-drawer cart-modal active';
    
    let html = '';
    if (wishlist.length === 0) {
        html = `<div class="cart-empty"><span class="empty-icon">&#9829;</span><p>Your wishlist is empty</p><a href="shop.html" class="btn" onclick="this.closest('.wishlist-drawer').remove(); document.querySelector('.cart-overlay').classList.remove('active'); document.body.style.overflow=''">Browse Collection</a></div>`;
    } else {
        html = wishlist.map(item => `
            <div class="cart-item">
                <div class="cart-item-image"><img src="${item.image}" alt="${item.name}"></div>
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p class="cart-item-price">₹${item.price.toLocaleString('en-IN')}</p>
                    <button class="btn" style="padding:6px 12px;font-size:10px;" onclick="viewProduct('${item.name.replace(/'/g,"\\'")}', ${item.price}, '${item.image}')">View Details</button>
                </div>
                <button class="cart-item-remove" onclick="toggleWishlist('${item.name.replace(/'/g,"\\'")}', '${item.image}', ${item.price}); this.closest('.cart-item').remove(); if(!document.querySelectorAll('.wishlist-drawer .cart-item').length) openWishlist();">&times;</button>
            </div>
        `).join('');
    }

    drawer.innerHTML = `
        <div class="cart-header">
            <h3>My Wishlist (${wishlist.length})</h3>
            <button class="cart-close" onclick="this.closest('.wishlist-drawer').remove(); document.querySelector('.cart-overlay').classList.remove('active'); document.body.style.overflow=''">&times;</button>
        </div>
        <div class="cart-content">${html}</div>
    `;
    document.body.appendChild(drawer);

    const overlay = document.querySelector('.cart-overlay');
    if (overlay) {
        overlay.classList.add('active');
        overlay.onclick = () => { drawer.remove(); overlay.classList.remove('active'); document.body.style.overflow = ''; };
    }
    document.body.style.overflow = 'hidden';
}

document.addEventListener('DOMContentLoaded', function() {
    const navbar = document.querySelector('.navbar');
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const mobileNav = document.querySelector('.mobile-nav');
    const mobileNavClose = document.querySelector('.mobile-nav-close');
    const mobileNavOverlay = document.querySelector('.mobile-nav-overlay');
    const filterTabs = document.querySelectorAll('.filter-tabs button');
    const fadeElements = document.querySelectorAll('.fade-in');
    const newsletterForm = document.querySelector('.newsletter-form');
    const contactForm = document.querySelector('.contact-form');

    updateCartCount();
    updateWishlistCount();
    updateWishlistButtons();

    document.querySelector('.cart-icon')?.addEventListener('click', (e) => {
        e.preventDefault();
        openCartModal();
    });

    document.querySelector('.cart-overlay')?.addEventListener('click', closeCartModal);
    document.querySelector('.cart-close')?.addEventListener('click', closeCartModal);

    const qvModal = document.querySelector('.quick-view-modal');
    if (qvModal) {
        qvModal.addEventListener('click', (e) => {
            if (e.target === qvModal) closeQuickView();
        });
    }

    const sgModal = document.querySelector('.size-guide-modal');
    if (sgModal) {
        sgModal.addEventListener('click', (e) => {
            if (e.target === sgModal) closeSizeGuide();
        });
    }

    if (navbar) {
        window.addEventListener('scroll', () => {
            navbar.classList.toggle('scrolled', window.scrollY > 50);
        });
    }

    if (mobileMenuBtn && mobileNav) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileNav.classList.add('active');
            mobileNavOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        });

        const closeMobileNav = () => {
            mobileNav.classList.remove('active');
            mobileNavOverlay.classList.remove('active');
            document.body.style.overflow = '';
        };

        mobileNavClose.addEventListener('click', closeMobileNav);
        mobileNavOverlay.addEventListener('click', closeMobileNav);
        document.querySelectorAll('.mobile-nav-links a').forEach(link => {
            link.addEventListener('click', closeMobileNav);
        });
    }

    if (filterTabs.length > 0) {
        filterTabs.forEach(tab => {
            tab.addEventListener('click', function() {
                filterTabs.forEach(t => t.classList.remove('active'));
                this.classList.add('active');
                
                const filter = this.dataset.filter;
                document.querySelectorAll('.shop-grid .product-card').forEach(product => {
                    const show = filter === 'all' || product.dataset.category === filter;
                    product.style.display = show ? 'block' : 'none';
                });
            });
        });
    }

    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                fadeObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    fadeElements.forEach(el => fadeObserver.observe(el));

    document.querySelector('.hero-text')?.classList.add('animate-fadeInUp');
    document.querySelector('.hero-image')?.classList.add('animate-fadeIn');

    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const btn = this.querySelector('button');
            btn.textContent = 'Subscribed!';
            this.querySelector('input').value = '';
            setTimeout(() => btn.textContent = 'Subscribe', 3000);
        });
    }

    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const btn = this.querySelector('button');
            const original = btn.textContent;
            btn.textContent = 'Sending...';
            btn.disabled = true;
            setTimeout(() => {
                btn.textContent = 'Sent!';
                this.reset();
                setTimeout(() => {
                    btn.textContent = original;
                    btn.disabled = false;
                }, 3000);
            }, 1500);
        });
    }

    const productsScroll = document.querySelector('.products-scroll');
    if (productsScroll) {
        let isDown = false, startX, scrollLeft;

        productsScroll.addEventListener('mousedown', (e) => {
            isDown = true;
            startX = e.pageX - productsScroll.offsetLeft;
            scrollLeft = productsScroll.scrollLeft;
        });

        productsScroll.addEventListener('mouseleave', () => isDown = false);
        productsScroll.addEventListener('mouseup', () => isDown = false);

        productsScroll.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - productsScroll.offsetLeft;
            productsScroll.scrollLeft = scrollLeft - (x - startX) * 2;
        });
    }

    document.querySelectorAll('.filter-sort select').forEach(select => {
        select.addEventListener('change', function() {
            const grid = document.querySelector('.shop-grid');
            const products = Array.from(grid.querySelectorAll('.product-card'));
            
            products.sort((a, b) => {
                const priceA = parseFloat(a.querySelector('.price').textContent.replace(/[^0-9]/g, ''));
                const priceB = parseFloat(b.querySelector('.price').textContent.replace(/[^0-9]/g, ''));
                
                switch(this.value) {
                    case 'price-low': return priceA - priceB;
                    case 'price-high': return priceB - priceA;
                    case 'name':
                        return a.querySelector('h3').textContent.localeCompare(b.querySelector('h3').textContent);
                    default: return 0;
                }
            });
            
            products.forEach(p => grid.appendChild(p));
        });
    });

});
// JavaScript-il intha function-ai sethukonga
function viewProduct(name, price, image) {
    const productData = { name, price, image };
    localStorage.setItem('selectedProduct', JSON.stringify(productData));
    window.location.href = 'product-detail.html';
}
// Product detail page loading is handled in product-detail.html