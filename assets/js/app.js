    // Config remota (whatsapp number)
    let runtimeConfig = { whatsapp_number: '573016083034' };
    const fetchConfig = async () => {
        try {
            const res = await fetch(CONFIG_API_URL);
            const json = await res.json();
            if (json?.success && json?.data?.whatsapp_number) {
                runtimeConfig.whatsapp_number = String(json.data.whatsapp_number);
            }
        } catch (e) {
            console.warn('No se pudo obtener config remota, usando fallback.', e);
        }
    };
document.addEventListener('DOMContentLoaded', () => {
    // --- STATE MANAGEMENT ---
    const state = {
        products: [],
        cart: [],
        categories: [], // Se cargarán desde la API
        defaultProducts: [
            // Hamburguesas (cat 1)
            { id: 1, name: 'Hamburguesa Clásica', description: 'Carne 120g, queso, lechuga, tomate y salsas', price: 18000, category: 1, image: 'assets/images/placeholder.svg', stock: 25 },
            { id: 2, name: 'Hamburguesa Doble Queso', description: 'Doble carne, doble queso cheddar, pepinillos', price: 24000, category: 1, image: 'assets/images/placeholder.svg', stock: 20 },
            // Pizzas (cat 2)
            { id: 3, name: 'Pizza Pepperoni (Mediana)', description: 'Masa delgada, salsa de tomate, queso y pepperoni', price: 32000, category: 2, image: 'assets/images/placeholder.svg', stock: 15 },
            { id: 4, name: 'Pizza Hawaiana (Mediana)', description: 'Jamón, piña, queso y salsa de tomate', price: 32000, category: 2, image: 'assets/images/placeholder.svg', stock: 12 },
            // Perros (cat 3)
            { id: 5, name: 'Perro Clásico', description: 'Salchicha, pan, cebolla, salsa tártara, piña y papitas', price: 12000, category: 3, image: 'assets/images/placeholder.svg', stock: 30 },
            { id: 6, name: 'Perro Americano', description: 'Salchicha americana, tocineta, queso y mostaza', price: 15000, category: 3, image: 'assets/images/placeholder.svg', stock: 18 },
            // Pollo (cat 4)
            { id: 7, name: 'Alitas BBQ (8 uds)', description: 'Alitas bañadas en salsa BBQ casera', price: 26000, category: 4, image: 'assets/images/chicken.svg', stock: 16 },
            { id: 8, name: 'Combo Crispy', description: '2 piezas de pollo crispy + papas + gaseosa 400ml', price: 22000, category: 4, image: 'assets/images/chicken.svg', stock: 20 },
            // Snacks (cat 5)
            { id: 9, name: 'Papas a la Francesa', description: 'Papas crujientes con sal y salsa de la casa', price: 9000, category: 5, image: 'assets/images/placeholder.svg', stock: 40 },
            { id: 10, name: 'Aros de Cebolla', description: 'Aros empanizados, crocantes por fuera y suaves por dentro', price: 10000, category: 5, image: 'assets/images/onions.svg', stock: 22 },
            // Bebidas (cat 6)
            { id: 11, name: 'Gaseosa 400ml', description: 'Sabor a elección (Coca-Cola, Sprite, Fanta)', price: 5000, category: 6, image: 'assets/images/orange-juice.svg', stock: 60 },
            { id: 12, name: 'Limonada Natural 12oz', description: 'Refrescante, hecha al momento', price: 7000, category: 6, image: 'assets/images/orange-juice.svg', stock: 35 }
        ],
        currentProduct: null,
        filteredProducts: []
    };

    // Exponer categorías globalmente para admin.js
    window.categories = state.categories;

    // --- DOM ELEMENTS ---
    const DOMElements = {
        categoriesGrid: document.getElementById('categoriesGrid'),
        productsGrid: document.getElementById('productsGrid'),
        cartCount: document.getElementById('cartCount'),
        cartItems: document.getElementById('cartItems'),
        cartTotal: document.getElementById('cartTotal'),
        cartSidebar: document.getElementById('cartSidebar'),
        searchInput: document.getElementById('searchInput'),
        productModal: document.getElementById('productModal'),
        checkoutModal: document.getElementById('checkoutModal'),
        checkoutForm: document.getElementById('checkoutForm'),
        // Add other frequently accessed elements here
    };

    // --- INITIALIZATION ---
    const API_URL = 'api/products.php';
    const CATEGORIES_API_URL = 'api/categories.php';
    const ORDERS_API_URL = 'api/orders.php';
    const INVOICES_API_URL = 'api/invoices.php';
    const CONFIG_API_URL = 'api/config.php';

    const fetchAndRenderCategories = async () => {
        try {
            const res = await fetch(CATEGORIES_API_URL);
            const json = await res.json();
            if (json.success && Array.isArray(json.data)) {
                state.categories = json.data
                    .filter(cat => cat.activo) // Solo mostrar categorías activas
                    .map(cat => ({
                        id: Number(cat.id),
                        name: cat.nombre,
                        icon: cat.icono || 'fas fa-tag' // Icono por defecto
                    }));
                window.categories = state.categories; // Exponer para admin.js
            }
        } catch (e) {
            console.warn('No se pudieron cargar las categorías desde la API.', e);
        } finally {
            renderCategories();
        }
    };

    const init = async () => {
        console.log('Inicializando aplicación Cebolludos...');
        
        loadCartFromStorage();

        // 1. Cargar datos de configuración y categorías en paralelo
        await Promise.all([
            fetchAndRenderCategories(),
            fetchConfig()
        ]);

        // 2. Cargar productos desde localStorage para una renderización inicial rápida
        loadProductsFromStorage();
        
        // 3. Sincronizar con la API (sin renderizar aún) para tener la lista definitiva
        await fetchAndSyncProductsFromAPI(false);

        // 4. Aplicar filtro de URL ahora que tenemos la lista de productos definitiva
        handleURLFilter(); 

        // 5. Renderizar todo una sola vez con el estado correcto
        renderProducts();
        updateCartCount();
        updateCartDisplay();
        
        // 6. Configurar todos los listeners de eventos
        setupEventListeners();
        registerProductsSyncListeners();
        
        console.log('Aplicación inicializada correctamente');
    };

    const loadProductsFromStorage = () => {
        try {
            const storedProducts = localStorage.getItem('products');
            state.products = storedProducts ? JSON.parse(storedProducts) : state.defaultProducts;
            // Migración de imágenes inexistentes para evitar 404
            state.products = sanitizeProductImages(state.products);
            if (!storedProducts) {
                localStorage.setItem('products', JSON.stringify(state.products));
            }
        } catch (e) {
            console.warn('Error leyendo productos desde localStorage, usando por defecto:', e);
            state.products = sanitizeProductImages(state.defaultProducts);
        }
        state.filteredProducts = [...state.products];
    };

    const loadCartFromStorage = () => {
        try {
            const storedCart = localStorage.getItem('shoppingCart');
            if (storedCart) {
                state.cart = JSON.parse(storedCart);
            }
        } catch (e) {
            console.warn('Error cargando el carrito desde localStorage', e);
            state.cart = [];
        }
    };

    const saveCartToStorage = () => {
        try {
            localStorage.setItem('shoppingCart', JSON.stringify(state.cart));
        } catch (e) {
            console.error('Error guardando el carrito en localStorage', e);
        }
    };

    const sanitizeProductImages = (products) => {
        return products.map(p => {
            if (!p?.image) return { ...p, image: 'assets/images/placeholder.svg' };
            // Si la imagen apunta a la carpeta inexistente de food, usamos un fallback por categoría
            if (p.image.startsWith('assets/images/food/')) {
                return { ...p, image: getFallbackImage(p) };
            }
            return p;
        });
    };

    // Cargar productos desde API y sincronizar con storage/render
    const fetchAndSyncProductsFromAPI = async (shouldRender = true) => {
        try {
            const res = await fetch(API_URL, { method: 'GET' });
            const json = await res.json();
            if (!json?.success) throw new Error(json?.message || 'Error al obtener productos');
            const serverProducts = Array.isArray(json.data) ? json.data.map(p => ({
                id: Number(p.id),
                name: p.name,
                description: p.description || '',
                price: Number(p.price),
                category: Number(p.category),
                stock: Number(p.stock ?? 0),
                image: p.image || 'assets/images/placeholder.svg'
            })) : [];
            
            // Sanitizar rutas de imagen y actualizar el estado
            state.products = sanitizeProductImages(serverProducts);
            state.filteredProducts = [...state.products]; // Base para filtrar
            localStorage.setItem('products', JSON.stringify(state.products));
            
            if (shouldRender) {
                renderProducts();
            }
            console.log('Productos sincronizados desde API. Total:', state.products.length);
        } catch (err) {
            console.warn('No se pudo cargar productos desde API, se mantienen los locales:', err.message);
        }
    };

    const registerProductsSyncListeners = () => {
        const syncAndRefilter = async () => {
            await fetchAndSyncProductsFromAPI(false); // Obtener datos sin renderizar
            handleURLFilter(); // Re-aplicar el filtro de la URL, que a su vez renderiza
        };

        // Desde otra pestaña (admin) al cambiar localStorage
        window.addEventListener('storage', (e) => {
            if (e.key === 'products_last_updated') {
                syncAndRefilter();
            }
        });
        // Al volver a la pestaña
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                syncAndRefilter();
            }
        });
    };

    const getFallbackImage = (product) => {
        switch (product.category) {
            case 4: // Pollo
                return 'assets/images/chicken.svg';
            case 5: // Snacks
                return /cebolla|onion/i.test(product.name) ? 'assets/images/onions.svg' : 'assets/images/placeholder.svg';
            case 6: // Bebidas
                return 'assets/images/orange-juice.svg';
            default:
                return 'assets/images/placeholder.svg';
        }
    };

    // --- RENDERING ---
    const renderCategories = () => {
        if (!DOMElements.categoriesGrid) return;
        DOMElements.categoriesGrid.innerHTML = '';
        state.categories.forEach(category => {
            const categoryLink = document.createElement('a');
            categoryLink.href = `?category=${category.id}`;
            categoryLink.className = 'category-card';
            categoryLink.dataset.categoryId = category.id;
            categoryLink.innerHTML = `
                <i class="${category.icon}"></i>
                <h3>${category.name}</h3>
            `;
            DOMElements.categoriesGrid.appendChild(categoryLink);
        });
    };

    const debounce = (func, delay) => {
        let timeoutId;
        return (...args) => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                func.apply(this, args);
            }, delay);
        };
    };

    const renderProducts = (searchTerm = '') => {
        if (!DOMElements.productsGrid) return;
        DOMElements.productsGrid.innerHTML = '';

        if (state.filteredProducts.length === 0 && searchTerm) {
            DOMElements.productsGrid.innerHTML = `
                <div class="no-results-message">
                    <i class="fas fa-search"></i>
                    <h3>No se encontraron resultados</h3>
                    <p>No hay productos que coincidan con "${searchTerm}".</p>
                </div>
            `;
            return;
        }

        const highlightMatch = (text, term) => {
            if (!term || !text) return text;
            const regex = new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
            return text.replace(regex, '<mark class="search-highlight">$1</mark>');
        };

        state.filteredProducts.forEach(product => {
            const productName = highlightMatch(product.name, searchTerm);
            const productDescription = highlightMatch(product.description, searchTerm);

            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            productCard.dataset.productId = product.id;
            productCard.innerHTML = `
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}" onerror="this.src='assets/images/placeholder.svg'">
                </div>
                <div class="product-info">
                    <h3 class="product-name" title="${product.name}">${productName}</h3>
                    <p class="product-description">${productDescription}</p>
                    <div class="product-price">${formatCurrency(product.price)}</div>
                    ${Number(product.stock || 0) <= 0 ? '<div class="product-badge" style="color:#dc3545;font-weight:600;margin:4px 0;">Agotado</div>' : ''}
                    <button class="add-to-cart-btn" data-product-id="${product.id}" ${Number(product.stock || 0) <= 0 ? 'disabled style="opacity:0.6;cursor:not-allowed;"' : ''}>
                        <i class="fas fa-cart-plus"></i> ${Number(product.stock || 0) <= 0 ? 'No disponible' : 'Agregar al Pedido'}
                    </button>
                </div>
            `;
            DOMElements.productsGrid.appendChild(productCard);
        });
    };

    const updateCartDisplay = () => {
        if (!DOMElements.cartItems || !DOMElements.cartTotal) return;

        DOMElements.cartItems.innerHTML = '';
        if (state.cart.length === 0) {
            DOMElements.cartItems.innerHTML = '<p style="text-align: center; color: #6c757d; padding: 2rem;">Tu pedido está vacío</p>';
            DOMElements.cartTotal.textContent = formatCurrency(0);
            return;
        }

        let total = 0;
        state.cart.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.dataset.index = index;
            cartItem.innerHTML = `
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${item.name}" onerror="this.src='assets/images/placeholder.svg'">
                </div>
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">${formatCurrency(item.price)} x ${item.quantity}</div>
                    ${item.specialInstructions ? `<small style="color: #6c757d;">${item.specialInstructions}</small>` : ''}
                    <div class="cart-item-quantity">
                        <button class="quantity-btn" data-action="decrease">-</button>
                        <span>${item.quantity}</span>
                        <button class="quantity-btn" data-action="increase">+</button>
                        <button class="remove-item">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
            DOMElements.cartItems.appendChild(cartItem);
        });
        DOMElements.cartTotal.textContent = `${formatCurrency(total)}`;
    };

    // --- EVENT LISTENERS ---
    const setupEventListeners = () => {
        // Búsqueda en tiempo real con debounce
        const debouncedSearch = debounce(searchProducts, 300);
        DOMElements.searchInput?.addEventListener('input', debouncedSearch);

        // Lógica para mostrar/ocultar la búsqueda en la barra de navegación
        const searchContainer = document.querySelector('.nav-search-container');
        const searchIcon = document.getElementById('searchIcon');
        
        searchIcon?.addEventListener('click', (e) => {
            e.stopPropagation();
            searchContainer?.classList.toggle('active');
            if (searchContainer?.classList.contains('active')) {
                DOMElements.searchInput?.focus();
            }
        });

        document.addEventListener('click', (e) => {
            if (searchContainer && !searchContainer.contains(e.target) && searchContainer.classList.contains('active')) {
                searchContainer.classList.remove('active');
            }
        });

        // Category filtering
        DOMElements.categoriesGrid?.addEventListener('click', e => {
            const card = e.target.closest('.category-card');
            if (card) {
                e.preventDefault(); // Prevenir recarga de página
                const categoryId = Number(card.dataset.categoryId);
                filterByCategory(categoryId);
                scrollToProducts(); // <-- DESPLAZAMIENTO AUTOMÁTICO
            }
        });

        // Listener para el botón de cancelar selección
        document.getElementById('allCategoriesLink')?.addEventListener('click', () => {
            filterByCategory(null); // Resetea el filtro
            document.querySelector('.categories-section')?.scrollIntoView({ behavior: 'smooth' }); // Sube a las categorías
        });

        // Listener para botones atrás/adelante del navegador
        window.addEventListener('popstate', e => {
            const categoryId = e.state?.categoryId || null;
            filterByCategory(categoryId, true); // true para no modificar el historial
        });

        // Product actions (Modal and Add to Cart)
        DOMElements.productsGrid?.addEventListener('click', e => {
            const target = e.target;
            if (target.closest('.add-to-cart-btn')) {
                const productId = Number(target.closest('.add-to-cart-btn').dataset.productId);
                addToCart(productId);
            } else if (target.closest('.product-card')) {
                const productId = Number(target.closest('.product-card').dataset.productId);
                openProductModal(productId);
            }
        });

        // Cart actions
        DOMElements.cartItems?.addEventListener('click', e => {
            const target = e.target;
            const itemElement = target.closest('.cart-item');
            if (!itemElement) return;
            const index = Number(itemElement.dataset.index);

            if (target.closest('.quantity-btn')) {
                const action = target.closest('.quantity-btn').dataset.action;
                const change = action === 'increase' ? 1 : -1;
                updateCartItemQuantity(index, change);
            } else if (target.closest('.remove-item')) {
                removeFromCart(index);
            }
        });
        // Importante: No agregar listeners a .cart-icon ni .close-cart aquí
        // porque en index.html ya se usa onclick="toggleCart()" y se duplicaría el toggle.

        // Modal actions
        DOMElements.productModal?.addEventListener('click', e => {
            if (e.target === DOMElements.productModal || e.target.closest('.close-modal')) {
                closeModal();
            }
        });
        document.getElementById('addToCartModalBtn')?.addEventListener('click', addToCartFromModal);
        document.getElementById('increaseQuantityBtn')?.addEventListener('click', () => updateModalQuantity(1));
        document.getElementById('decreaseQuantityBtn')?.addEventListener('click', () => updateModalQuantity(-1));


        // Checkout
        DOMElements.checkoutModal?.addEventListener('click', e => {
            if (e.target === DOMElements.checkoutModal || e.target.closest('.close-checkout-modal')) {
                closeCheckoutModal();
            }
        });
        DOMElements.checkoutForm?.addEventListener('submit', e => {
            e.preventDefault();
            processCheckout();
        });
        document.getElementById('proceedToCheckoutBtn')?.addEventListener('click', proceedToCheckout);


        // General UI
        document.querySelector('.hamburger')?.addEventListener('click', toggleMenu);
        document.querySelector('.nav-link[href="#productos"]')?.addEventListener('click', e => {
            e.preventDefault();
            scrollToProducts();
        });
        
        // Close modals with ESC key
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') {
                closeModal();
                closeCheckoutModal();
            }
        });
    };

    // --- FUNCTIONS ---
    // Formateo de moneda (COP por defecto)
    const formatCurrency = (value, locale = 'es-CO', currency = 'COP') => {
        try {
            return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number(value || 0));
        } catch (_) {
            // Fallback si Intl no soporta la moneda
            return `$${Number(value || 0).toLocaleString(locale)}`;
        }
    };

    // Product and Category Logic
    const handleURLFilter = () => {
        const params = new URLSearchParams(window.location.search);
        const categoryId = params.get('category');
        if (categoryId) {
            filterByCategory(Number(categoryId), true); // true para no modificar el historial
        }
    };

    const filterByCategory = (categoryId, fromHistory = false) => {
        const categoryIdNum = categoryId ? Number(categoryId) : 0;

        // Actualizar URL solo si la acción es del usuario (no del historial)
        if (!fromHistory) {
            const url = categoryIdNum ? `?category=${categoryIdNum}` : window.location.pathname;
            history.pushState({ categoryId: categoryIdNum }, '', url);
        }

        state.filteredProducts = categoryIdNum
            ? state.products.filter(p => p.category === categoryIdNum)
            : [...state.products];
        
        renderProducts();

        // Resaltar categoría activa
        document.querySelectorAll('.category-card').forEach(card => {
            card.classList.toggle('active', Number(card.dataset.categoryId) === categoryIdNum);
        });
        
        // Controlar visibilidad del botón "Ver Todas"
        const allCategoriesLink = document.getElementById('allCategoriesLink');
        if (allCategoriesLink) {
            allCategoriesLink.style.display = categoryIdNum ? 'inline-block' : 'none';
        }
    };

    const searchProducts = () => {
        const searchTerm = DOMElements.searchInput.value.trim();

        // Si se borra la búsqueda, volver al filtro de categoría actual (si existe)
        if (!searchTerm) {
            handleURLFilter();
            return; // No hacer scroll si se limpia la búsqueda
        }

        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        state.filteredProducts = state.products.filter(p => 
            p.name.toLowerCase().includes(lowerCaseSearchTerm) ||
            p.description.toLowerCase().includes(lowerCaseSearchTerm)
        );
        renderProducts(searchTerm); // Pasar término para resaltado
        scrollToProducts(); // Scroll hacia los resultados
    };

    // Exponer búsqueda globalmente (usada por onclick en index.html)
    window.searchProducts = searchProducts;

    // Cart Logic
    const addToCart = (productId, quantity = 1, specialInstructions = '') => {
        const product = state.products.find(p => p.id === productId);
        if (!product) {
            console.error('Este producto no existe:', productId);
            return;
        }

        const stock = Number(product.stock || 0);
        const existingItem = state.cart.find(item => item.id === productId);
        const currentQuantityInCart = existingItem ? Number(existingItem.quantity) : 0;
        const requestedQuantity = Number(quantity);

        if (stock <= 0) {
            showNotification('Este producto está agotado.', 'error', { title: 'No disponible' });
            return;
        }

        if (stock < requestedQuantity + currentQuantityInCart) {
            showNotification(`No puedes agregar más. Solo quedan ${stock} unidades disponibles.`, 'warning', { title: 'Stock insuficiente' });
            return;
        }

        if (existingItem) {
            existingItem.quantity += requestedQuantity;
            if (specialInstructions) existingItem.specialInstructions = specialInstructions;
        } else {
            state.cart.push({ ...product, quantity: requestedQuantity, specialInstructions });
        }

        updateCartCount();
        updateCartDisplay();
        saveCartToStorage();
        showNotification('Producto agregado al pedido exitosamente', 'success');
    };

    const updateCartItemQuantity = (index, change) => {
        const item = state.cart[index];
        if (!item) return;

        const product = state.products.find(p => p.id === item.id);
        const stock = product ? Number(product.stock || 0) : 0;
        
        const newQuantity = Number(item.quantity) + Number(change);

        if (change > 0 && newQuantity > stock) {
            showNotification(`No puedes agregar más. Solo quedan ${stock} unidades disponibles.`, 'warning', { title: 'Stock insuficiente' });
            return; // No permitir aumentar la cantidad
        }

        if (newQuantity <= 0) {
            removeFromCart(index);
        } else {
            item.quantity = newQuantity;
            updateCartCount();
            updateCartDisplay();
            saveCartToStorage();
        }
    };

    const removeFromCart = index => {
        state.cart.splice(index, 1);
        updateCartCount();
        updateCartDisplay();
        saveCartToStorage();
        showNotification('Producto removido del pedido', 'warning', { title: 'Carrito' });
    };

    const updateCartCount = () => {
        if (!DOMElements.cartCount) return;
        const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
        DOMElements.cartCount.textContent = totalItems;
    };

    // Modal Logic
    const openProductModal = productId => {
        const product = state.products.find(p => p.id === productId);
        if (!product) return;
        state.currentProduct = product;

        document.getElementById('modalProductName').textContent = product.name;
        document.getElementById('modalProductImage').src = product.image;
        document.getElementById('modalProductDescription').textContent = product.description;
        document.getElementById('modalProductPrice').textContent = `${formatCurrency(product.price)}`;
        document.getElementById('productQuantity').value = 1;
        document.getElementById('specialInstructions').value = '';
        
        // Reflejar disponibilidad en el modal
        const addBtn = document.getElementById('addToCartModalBtn');
        const stock = Number(product.stock || 0);
        if (addBtn) {
            if (stock <= 0) {
                addBtn.disabled = true;
                addBtn.style.opacity = '0.6';
                addBtn.innerHTML = '<i class="fas fa-ban"></i> No disponible';
            } else {
                addBtn.disabled = false;
                addBtn.style.opacity = '';
                addBtn.innerHTML = '<i class="fas fa-cart-plus"></i> Agregar al Pedido';
            }
        }
        
        DOMElements.productModal?.classList.add('show');
    };

    const closeModal = () => {
        DOMElements.productModal?.classList.remove('show');
        state.currentProduct = null;
    };
    
    const updateModalQuantity = change => {
        const quantityInput = document.getElementById('productQuantity');
        if (!quantityInput || !state.currentProduct) return;

        const stock = Number(state.currentProduct.stock || 0);
        const currentQuantity = parseInt(quantityInput.value);
        let newValue = currentQuantity + change;

        if (change > 0 && newValue > stock) {
            showNotification(`No puedes agregar más. Solo quedan ${stock} unidades disponibles.`, 'warning', { title: 'Stock insuficiente' });
            return; // No permitir que el valor del input exceda el stock
        }

        if (newValue < 1) newValue = 1;
        quantityInput.value = newValue;
    };

    // Wrappers globales para botones inline en index.html
    window.increaseQuantity = () => updateModalQuantity(1);
    window.decreaseQuantity = () => updateModalQuantity(-1);

    const addToCartFromModal = () => {
        if (!state.currentProduct) return;
        const quantity = parseInt(document.getElementById('productQuantity').value);
        const specialInstructions = document.getElementById('specialInstructions').value;
        addToCart(state.currentProduct.id, quantity, specialInstructions);
        closeModal();
    };

    // Checkout Logic
    const proceedToCheckout = () => {
        if (state.cart.length === 0) {
            showNotification('Agrega productos a tu pedido primero', 'error');
            return;
        }
        updateOrderSummary();
        DOMElements.checkoutModal?.classList.add('show');
        toggleCart(); // Close cart
    };

    const closeCheckoutModal = () => {
        DOMElements.checkoutModal?.classList.remove('show');
    };

    const updateOrderSummary = () => {
        const orderSummary = document.getElementById('orderSummary');
        const orderTotal = document.getElementById('orderTotal');
        if (!orderSummary || !orderTotal) return;

        let total = 0;
        let summaryHTML = '';
        state.cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            summaryHTML += `
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                    <span>${item.name} x${item.quantity}</span>
                    <span>${formatCurrency(itemTotal)}</span>
                </div>
            `;
            if (item.specialInstructions) {
                summaryHTML += `
                    <div style="font-size: 0.9rem; color: #6c757d; margin-bottom: 0.5rem; padding-left: 1rem;">
                        <i>${item.specialInstructions}</i>
                    </div>
                `;
            }
        });
        orderSummary.innerHTML = summaryHTML;
        orderTotal.textContent = `${formatCurrency(total)}`;
    };

    const processCheckout = async () => {
        const customerName = document.getElementById('customerName').value;
        const customerPhone = document.getElementById('customerPhone').value;
        const customerAddress = document.getElementById('customerAddress').value;
        const paymentMethod = document.getElementById('paymentMethod').value;

        if (!customerName || !customerPhone || !customerAddress || !paymentMethod) {
            showNotification('Por favor completa todos los campos', 'error');
            return;
        }

        const total = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        // Enviar pedido al backend
        try {
            const payload = {
                customerName,
                customerPhone,
                customerAddress,
                paymentMethod,
                items: state.cart.map(it => ({
                    id: it.id,
                    name: it.name,
                    description: it.description || '',
                    price: Number(it.price),
                    quantity: Number(it.quantity),
                    specialInstructions: it.specialInstructions || ''
                }))
            };
            const res = await fetch(ORDERS_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const json = await res.json();
            if (!json?.success) {
                throw new Error(json?.message || 'No se pudo registrar el pedido');
            }
            const orderId = json?.data?.id;
            const orderNumber = json?.data?.numero_pedido || '';

            // 1) Abrir un handle de WhatsApp primero para asegurar el popup permitido
            const waHandle = window.open('about:blank', '_blank');

            // 2) Disparar la descarga de la factura en segundo plano con un iframe oculto (no es popup)
            const pdfDownloadUrl = `${INVOICES_API_URL}?order_id=${orderId}&generate=1&download=1`;
            try {
                const iframe = document.createElement('iframe');
                iframe.style.display = 'none';
                iframe.src = pdfDownloadUrl;
                document.body.appendChild(iframe);
                // limpiar después de un rato
                setTimeout(() => iframe.remove(), 15000);
            } catch (_) { /* noop */ }

            // 3) Construir mensaje y redirigir el handle a WhatsApp
            const whatsappMessage = generateWhatsAppMessage({
                customerName, customerPhone, customerAddress, paymentMethod, total, orderId, orderNumber
            });
            const whatsappURL = `https://wa.me/${runtimeConfig.whatsapp_number}?text=${encodeURIComponent(whatsappMessage)}`;
            if (waHandle) {
                waHandle.location = whatsappURL;
            } else {
                window.open(whatsappURL, '_blank');
            }

            state.cart = [];
            updateCartCount();
            updateCartDisplay();
            saveCartToStorage(); // Guardar el carrito vacío
            closeCheckoutModal();
            showNotification('¡Pedido registrado y enviado por WhatsApp!', 'success');
            // Avisar al admin para refrescar (si está abierto)
            localStorage.setItem('products_last_updated', Date.now());
        } catch (err) {
            console.error('Error enviando pedido:', err);
            showNotification('No se pudo registrar el pedido. Intenta de nuevo.', 'error');
        }
    };

    const generateWhatsAppMessage = orderData => {
        const { customerName, customerPhone, customerAddress, paymentMethod, total, orderId, invoiceUrl } = orderData;
        let message = `🍅 *NUEVO PEDIDO - Cebolludos Goutmet* 🍅

`;
        message += `👤 *Cliente:* ${customerName}
`;
        message += `📱 *Teléfono:* ${customerPhone}
`;
        message += `📍 *Dirección:* ${customerAddress}

`;
        message += `🛒 *Productos:*
`;
        state.cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            message += `• ${item.name} x${item.quantity} - ${formatCurrency(itemTotal)}\n`;
            if (item.specialInstructions) {
                message += `  _(${item.specialInstructions})_\n`;
            }
        });
        message += `\n💰 *Total:* ${formatCurrency(total)}\n`;
        message += `💳 *Método de pago:* ${getPaymentMethodText(paymentMethod)}

`;
        message += `📅 *Fecha:* ${new Date().toLocaleString('es-CO')}
`;
        message += `🆔 *ID Pedido:* #${orderId || Date.now()}`;
        if (invoiceUrl) {
            message += `\n🧾 *Factura PDF:* ${invoiceUrl}`;
        }
        return message;
    };

    const getPaymentMethodText = method => {
        const methods = {
            'efectivo': 'Pago en efectivo',
            'transferencia': 'Transferencia bancaria',
            'nequi': 'Nequi',
            'daviplata': 'Daviplata'
        };
        return methods[method] || method;
    };

    // UI Toggles
    const toggleCart = () => {
        console.log('[toggleCart] clic recibido');
        let el = DOMElements.cartSidebar;
        if (!el) {
            el = document.getElementById('cartSidebar');
            if (el) DOMElements.cartSidebar = el;
        }
        if (!el) {
            console.error('No se encontró el elemento con id "cartSidebar"');
            return;
        }
        const willOpen = !el.classList.contains('open');
        el.classList.toggle('open');
        // Marcar estado en el body para ajustar UI (notificaciones, etc.)
        document.body.classList.toggle('cart-open', willOpen);
        // Fallback visual si el CSS no refrescó
        if (willOpen) {
            // Asegurar que sea visible por sí mismo
            el.style.position = 'fixed';
            el.style.top = '0';
            el.style.height = '100vh';
            el.style.width = (window.innerWidth <= 768) ? '100%' : '400px';
            el.style.display = 'flex';
            el.style.flexDirection = 'column';
            el.style.background = '#fff';
            el.style.boxShadow = '-5px 0 15px rgba(0,0,0,0.1)';
            el.style.transition = 'right 0.3s ease';
            el.style.right = '0';
            // Borde temporal para depuración visual (se puede remover luego)
            el.style.borderLeft = '2px solid rgba(0,0,0,0.05)';
        } else {
            el.style.right = (window.innerWidth <= 768) ? '-100%' : '-400px';
        }
        el.style.zIndex = '10010';
        console.log(`[toggleCart] estado => ${willOpen ? 'abierto' : 'cerrado'}`);
        showNotification(willOpen ? 'Abierto' : 'Cerrado', 'info', { title: 'Carrito', duration: 2500 });
    };
    const toggleMenu = () => document.querySelector('.nav-menu')?.classList.toggle('show');
    const scrollToProducts = () => document.getElementById('productos')?.scrollIntoView({ behavior: 'smooth' });

    // Exponer funciones necesarias globalmente para atributos onclick en HTML
    window.toggleCart = toggleCart;
    window.toggleMenu = toggleMenu;
    window.scrollToProducts = scrollToProducts;
    window.addToCartFromModal = addToCartFromModal;
    window.closeModal = closeModal;
    window.closeCheckoutModal = closeCheckoutModal;
    window.proceedToCheckout = proceedToCheckout;

    // Notifications
    const showNotification = (message, type = 'info', options = {}) => {
        const { title = null, duration = 3000 } = options;
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.setAttribute('role', 'alert');
        notification.setAttribute('aria-live', 'polite');
        
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };
        const titles = {
            success: '¡Éxito!',
            error: 'Error',
            warning: 'Advertencia',
            info: 'Información'
        };

        notification.innerHTML = `
            <div class="notification-content">
                <div class="notification-icon"><i class="${icons[type] || icons.info}"></i></div>
                <div class="notification-message">
                    <div class="notification-title">${title || titles[type] || titles.info}</div>
                    <div class="notification-text">${message}</div>
                </div>
                <button class="notification-close"><i class="fas fa-times"></i></button>
            </div>
            <div class="notification-progress"></div>
        `;

        document.body.appendChild(notification);

        const progress = notification.querySelector('.notification-progress');
        
        // Trigger animations
        setTimeout(() => {
            notification.classList.add('show');
            progress.style.transform = 'scaleX(0)';
        }, 100);

        const autoCloseTimeout = setTimeout(() => closeNotification(notification), duration);

        notification.querySelector('.notification-close').onclick = () => {
            clearTimeout(autoCloseTimeout);
            closeNotification(notification);
        };
    };

    const closeNotification = notification => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 400);
    };

    // --- START THE APP ---
    init();
});


