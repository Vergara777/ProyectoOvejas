// Panel de Administración - Cebolludos

// Verificar autenticación
document.addEventListener('DOMContentLoaded', function() {
    initAdmin();
});

const API_URL = '../api/products.php';
const CATEGORIES_API = '../api/categories.php';
const ORDERS_API = '../api/orders.php';
const INVOICES_API = '../api/invoices.php';
let adminProducts = [];
let adminCategories = [];
let adminOrders = [];

async function initAdmin() {
    checkAuth();
    await Promise.all([fetchProducts(), fetchCategories(), fetchOrders()]);
    bindTableControls();
    loadDashboardData();
    loadProductsTable();
    loadCategoriesTable();
    loadOrdersTable();
}

// Utilidad: renderizar badge de estado
function renderStatusBadge(status) {
    const s = String(status || '').trim().toLowerCase() || 'pendiente';
    return `<span class="status-badge status-${s}"><span class="status-dot"></span>${s}</span>`;
}

// =====================
// PEDIDOS - Actualizar estado (pendiente/cancelado)
// =====================
async function updateOrderStatus(orderId) {
    try {
        const sel = document.getElementById(`orderStatusSelect_${orderId}`);
        if (!sel) return notify('No se encontró el selector de estado', 'error');
        const nuevo = sel.value;
        const res = await fetch(ORDERS_API, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: orderId, estado: nuevo })
        });
        const json = await res.json();
        if (!json.success) throw new Error(json.message || 'No se pudo actualizar');
        // Actualizar en memoria y UI
        const idx = adminOrders.findIndex(o => o.id === orderId);
        if (idx >= 0) adminOrders[idx].estado = nuevo;
        // Refrescar tabla y badge del modal
        loadOrdersTable();
        const badge = document.getElementById(`orderStatusBadge_${orderId}`);
        if (badge) badge.innerHTML = renderStatusBadge(nuevo);
        notify('Estado actualizado', 'success');
    } catch (e) {
        notify('Error: ' + e.message, 'error');
    }
}

// Previsualizar el badge al cambiar el select en el modal
function previewOrderStatus(orderId, value) {
    const badge = document.getElementById(`orderStatusBadge_${orderId}`);
    if (badge) badge.innerHTML = renderStatusBadge(value);
}

// Verificar si el usuario está autenticado
function checkAuth() {
    if (localStorage.getItem('adminLoggedIn') !== 'true') {
        window.location.href = 'login.html';
        return;
    }
    
    const username = localStorage.getItem('adminUsername') || 'Admin';
    document.getElementById('adminUsername').textContent = username;
}

// Cerrar sesión
function logout() {
    localStorage.removeItem('adminLoggedIn');
    localStorage.removeItem('adminUsername');
    window.location.href = 'login.html';
}

// Mostrar sección específica
function showSection(sectionId, ev) {
    if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();

    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => section.classList.remove('active'));

    const targetSection = document.getElementById(sectionId);
    if (targetSection) targetSection.classList.add('active');

    const menuItems = document.querySelectorAll('.sidebar-menu a');
    menuItems.forEach(item => item.classList.remove('active'));

    const link = ev && ev.currentTarget ? ev.currentTarget : null;
    if (link) {
        link.classList.add('active');
    }
}

// Cargar datos del dashboard
function loadDashboardData() {
    const totalProducts = Array.isArray(adminProducts) ? adminProducts.length : 0;

    // Pedidos realizados: todos excepto cancelados
    const validOrders = (adminOrders || []).filter(o => String(o.estado || '').toLowerCase() !== 'cancelado');
    const ordersCount = validOrders.length;
    const salesSum = validOrders.reduce((acc, o) => acc + Number(o.total || 0), 0);

    // Calcular alertas de stock con nuevos umbrales
    const low = adminProducts.filter(p => Number(p.stock || 0) <= 20);
    const medium = adminProducts.filter(p => Number(p.stock || 0) > 20 && Number(p.stock || 0) <= 40);
    const good = adminProducts.filter(p => Number(p.stock || 0) >= 41);

    // Stats
    document.getElementById('totalProducts').textContent = totalProducts;
    const ordersCountEl = document.getElementById('ordersCount');
    if (ordersCountEl) ordersCountEl.textContent = ordersCount;
    document.getElementById('lowStock').textContent = low.length;
    const salesEl = document.getElementById('salesTotal');
    if (salesEl) salesEl.textContent = `$${salesSum.toLocaleString()}`;

    // Render panel de alertas
    renderStockAlerts(low, medium, good);

    // Chips de conteo en encabezado del panel
    const lowChip = document.getElementById('lowCountChip');
    const mediumChip = document.getElementById('mediumCountChip');
    const goodChip = document.getElementById('goodCountChip');
    if (lowChip) lowChip.textContent = low.length;
    if (mediumChip) mediumChip.textContent = medium.length;
    if (goodChip) goodChip.textContent = good.length;

    // Notificaciones
    if (low.length > 0) {
        adminShowToast(`Tienes ${low.length} producto(s) con stock bajo (≤ 20).`, 'warning', { title: 'Alerta de Stock' });
    } else {
        adminShowToast('No hay productos con stock bajo.', 'success', { title: 'Inventario' });
    }
}

function renderStockAlerts(lowStockItems = [], mediumStockItems = [], goodStockItems = []) {
    const lowList = document.getElementById('lowStockList');
    const mediumList = document.getElementById('mediumStockList');
    const goodList = document.getElementById('goodStockList');
    if (lowList) lowList.innerHTML = '';
    if (mediumList) mediumList.innerHTML = '';
    if (goodList) goodList.innerHTML = '';

    // Helper para item de lista
    const liTemplate = (name, stock, type) => {
        const li = document.createElement('li');
        li.className = 'alert-item';
        const badgeClass = type === 'low' ? 'badge badge-low' : (type === 'medium' ? 'badge badge-medium' : 'badge badge-good');
        li.innerHTML = `<span>${name}</span><span class="${badgeClass}">${stock}</span>`;
        return li;
    };

    // Poblar listas
    if (lowList) {
        if (lowStockItems.length === 0) {
            const empty = document.createElement('li');
            empty.className = 'alert-item';
            empty.innerHTML = '<span>Sin alertas</span><span class="badge">—</span>';
            lowList.appendChild(empty);
        } else {
            lowStockItems
                .sort((a,b) => Number(a.stock||0) - Number(b.stock||0))
                .forEach(p => lowList.appendChild(liTemplate(p.name, p.stock, 'low')));
        }
    }
    if (mediumList) {
        if (mediumStockItems.length === 0) {
            const empty = document.createElement('li');
            empty.className = 'alert-item';
            empty.innerHTML = '<span>Sin alertas</span><span class="badge">—</span>';
            mediumList.appendChild(empty);
        } else {
            mediumStockItems
                .sort((a,b) => Number(a.stock||0) - Number(b.stock||0))
                .forEach(p => mediumList.appendChild(liTemplate(p.name, p.stock, 'medium')));
        }
    }
    if (goodList) {
        if (goodStockItems.length === 0) {
            const empty = document.createElement('li');
            empty.className = 'alert-item';
            empty.innerHTML = '<span>Sin destacados</span><span class="badge">—</span>';
            goodList.appendChild(empty);
        } else {
            goodStockItems
                .sort((a,b) => Number(b.stock||0) - Number(a.stock||0))
                .forEach(p => goodList.appendChild(liTemplate(p.name, p.stock, 'good')));
        }
    }
}

// Cargar tabla de productos
function loadProductsTable() {
    const tableBody = document.getElementById('productsTableBody');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    const search = (document.getElementById('productsSearch')?.value || '').toLowerCase().trim();
    const sort = (document.getElementById('productsSort')?.value || 'id_asc');

    let list = Array.isArray(adminProducts) ? [...adminProducts] : [];
    if (search) {
        list = list.filter(p => `${p.name} ${p.description}`.toLowerCase().includes(search));
    }
    list.sort((a,b) => sort === 'id_desc' ? (b.id - a.id) : (a.id - b.id));

    list.forEach(product => {
        const category = adminCategories.find(cat => cat.id === product.category);
        const categoryName = category ? category.name : 'Sin categoría';
        const s = Number(product.stock || 0);
        const stockClass = (s <= 20) ? 'stock-low' : (s <= 40 ? 'stock-medium' : 'stock-ok');
        
        const row = document.createElement('div');
        row.className = 'table-row';
        row.innerHTML = `
            <div>
                <img src="${product.image}" alt="${product.name}" class="product-image" onerror="this.src='../assets/images/placeholder.svg'">
            </div>
            <div>${product.name}</div>
            <div>${categoryName}</div>
            <div>$${product.price.toLocaleString()}</div>
            <div class="${stockClass}">${product.stock}</div>
            <div class="action-buttons-small">
                <button class="btn-edit" onclick="editProduct(${product.id})" title="Editar producto">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-delete" onclick="deleteProduct(${product.id})" title="Eliminar producto">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        tableBody.appendChild(row);
    });
}

// Obtener productos desde la API
async function fetchProducts() {
    try {
        const res = await fetch(API_URL, { method: 'GET' });
        const json = await res.json();
        if (!json.success) throw new Error(json.message || 'Error al obtener productos');
        // Mapear a la estructura usada en el admin
        adminProducts = (json.data || []).map(p => ({
            id: Number(p.id),
            name: p.name,
            description: p.description || '',
            price: Number(p.price),
            category: Number(p.category),
            stock: Number(p.stock ?? 0),
            image: p.image || ''
        }));
    } catch (err) {
        notify('No se pudieron cargar los productos: ' + err.message, 'error');
        adminProducts = [];
    }
}

// Funciones para productos
function openProductModal(productId = null) {
    const isEdit = productId !== null;
    const product = isEdit ? adminProducts.find(p => p.id === productId) : null;
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
    `;
    
    modal.innerHTML = `
        <div style="background: white; padding: 2rem; border-radius: 10px; width: 90%; max-width: 500px;">
            <h3>${isEdit ? 'Editar' : 'Agregar'} Producto</h3>
            <form id="productForm">
                <div style="margin-bottom: 1rem;">
                    <label>Nombre:</label>
                    <input type="text" id="productName" value="${product ? product.name : ''}" required style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                <div style="margin-bottom: 1rem;">
                    <label>Descripción:</label>
                    <textarea id="productDescription" required style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; height: 80px;">${product ? product.description : ''}</textarea>
                </div>
                <div style="margin-bottom: 1rem;">
                    <label>Precio:</label>
                    <input type="number" id="productPrice" value="${product ? product.price : ''}" required style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                <div style="margin-bottom: 1rem;">
                    <label>Categoría:</label>
                    <select id="productCategory" required style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                        ${adminCategories.map(cat => `<option value="${cat.id}" ${product && product.category === cat.id ? 'selected' : ''}>${cat.name}</option>`).join('')}
                    </select>
                </div>
                <div style="margin-bottom: 1rem;">
                    <label>Stock:</label>
                    <input type="number" id="productStock" value="${product ? product.stock : ''}" required style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                <div style="margin-bottom: 1rem;">
                    <label>Imagen (URL):</label>
                    <input type="text" id="productImage" value="${product ? product.image : ''}" required style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                <div style="display: flex; gap: 1rem; justify-content: flex-end;">
                    <button type="button" onclick="closeAllModals()" style="padding: 8px 16px; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: pointer;">Cancelar</button>
                    <button type="submit" style="padding: 8px 16px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer;">${isEdit ? 'Actualizar' : 'Agregar'}</button>
                </div>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Manejar envío del formulario
    document.getElementById('productForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const payload = {
            name: document.getElementById('productName').value,
            description: document.getElementById('productDescription').value,
            price: parseInt(document.getElementById('productPrice').value, 10),
            category: parseInt(document.getElementById('productCategory').value, 10),
            stock: parseInt(document.getElementById('productStock').value, 10),
            image: document.getElementById('productImage').value
        };

        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn ? submitBtn.textContent : '';
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = isEdit ? 'Actualizando…' : 'Agregando…'; }
        try {
            let res;
            if (isEdit) {
                res = await fetch(`${API_URL}?id=${product.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            } else {
                res = await fetch(API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            }
            const json = await res.json();
            if (!json.success) throw new Error(json.message || 'Error en la operación');
            // Notificar a frontend y cerrar modal inmediatamente
            try { localStorage.setItem('products_last_updated', String(Date.now())); } catch {}
            closeAllModals();
            // Refrescar datos del panel
            await fetchProducts();
            loadProductsTable();
            loadDashboardData();
            notify(`Producto ${isEdit ? 'actualizado' : 'agregado'} exitosamente`, 'success');
        } catch (err) {
            notify('Error guardando el producto: ' + err.message, 'error');
        } finally {
            if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = originalText; }
        }
    });
}

function editProduct(productId) {
    openProductModal(productId);
}

async function deleteProduct(productId) {
    if (!confirm('¿Estás seguro de que quieres eliminar este producto?')) return;
    try {
        const res = await fetch(`${API_URL}?id=${productId}`, { method: 'DELETE' });
        const json = await res.json();
        if (!json.success) throw new Error(json.message || 'No se pudo eliminar');
        await fetchProducts();
        loadProductsTable();
        loadDashboardData();
        try { localStorage.setItem('products_last_updated', String(Date.now())); } catch {}
        notify('Producto eliminado exitosamente', 'success');
    } catch (err) {
        notify('Error eliminando el producto: ' + err.message, 'error');
    }
}

// =====================
// Toaster Admin (moderno)
// =====================
function ensureAdminToastStyles() {
    if (document.getElementById('adminToastStyles')) return;
    const style = document.createElement('style');
    style.id = 'adminToastStyles';
    style.textContent = `
    .admin-toasts { position: fixed; top: 16px; right: 16px; display: flex; flex-direction: column; gap: 10px; z-index: 10050; pointer-events: none; }
    .admin-toast { display: grid; grid-template-columns: 28px 1fr 18px; align-items: start; gap: 10px; min-width: 260px; max-width: 360px; background: #fff; color: #1f2937; border: 1px solid #eef2f7; border-left: 4px solid #9ca3af; box-shadow: 0 10px 25px rgba(0,0,0,0.08); border-radius: 10px; padding: 12px 12px 8px 12px; animation: toast-in 220ms ease-out; pointer-events: auto; }
    .admin-toast .icon { font-size: 18px; margin-top: 2px; }
    .admin-toast .close { border: none; background: transparent; color: #6b7280; cursor: pointer; padding: 0; font-size: 16px; }
    .admin-toast .title { font-weight: 600; font-size: 14px; margin-bottom: 2px; }
    .admin-toast .msg { font-size: 13px; color: #4b5563; }
    .admin-toast .progress { height: 3px; background: rgba(0,0,0,0.06); border-radius: 2px; overflow: hidden; grid-column: 1 / -1; margin-top: 8px; }
    .admin-toast .bar { height: 100%; width: 100%; transform: translateX(0); transition: transform linear; }
    @keyframes toast-in { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
    .admin-toast.info  { border-left-color: #3b82f6; }
    .admin-toast.success{ border-left-color: #10b981; }
    .admin-toast.warning{ border-left-color: #f59e0b; }
    .admin-toast.error  { border-left-color: #ef4444; }
    `;
    document.head.appendChild(style);
}

function getAdminToastContainer() {
    let c = document.getElementById('adminToasts');
    if (!c) {
        c = document.createElement('div');
        c.id = 'adminToasts';
        c.className = 'admin-toasts';
        document.body.appendChild(c);
    }
    return c;
}

function adminShowToast(message, type = 'info', options = {}) {
    ensureAdminToastStyles();
    const container = getAdminToastContainer();
    const iconMap = { info: 'ℹ️', success: '✅', warning: '⚠️', error: '⛔' };
    const colorMap = { info: '#3b82f6', success: '#10b981', warning: '#f59e0b', error: '#ef4444' };
    const title = options.title || ({ info: 'Info', success: 'Éxito', warning: 'Atención', error: 'Error' }[type] || 'Aviso');
    const duration = Math.max(1200, options.duration || 3000);

    const toast = document.createElement('div');
    toast.className = `admin-toast ${type}`;
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.innerHTML = `
        <div class="icon" aria-hidden="true">${iconMap[type] || 'ℹ️'}</div>
        <div class="content">
            <div class="title">${title}</div>
            <div class="msg">${message}</div>
        </div>
        <button class="close" title="Cerrar" aria-label="Cerrar">×</button>
        <div class="progress"><div class="bar"></div></div>
    `;
    const bar = toast.querySelector('.bar');
    bar.style.background = colorMap[type] || '#3b82f6';
    // Animar barra de progreso
    requestAnimationFrame(() => {
        bar.style.transitionDuration = duration + 'ms';
        bar.style.transform = 'translateX(-100%)';
    });

    const remove = () => {
        if (!toast.isConnected) return;
        toast.style.transition = 'opacity 180ms ease';
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 200);
    };
    const closeBtn = toast.querySelector('.close');
    closeBtn.addEventListener('click', remove);

    container.appendChild(toast);
    setTimeout(remove, duration + 80);
}

// API de notificación usada en este archivo
function notify(message, type = 'info') {
    adminShowToast(message, type);
}

// Función para cerrar modales
function closeModal() {
    const modal = document.querySelector('.modal');
    if (modal) {
        modal.remove();
    }
}

// Cierre robusto de todos los modales abiertos
function closeAllModals() {
    try { document.activeElement && document.activeElement.blur && document.activeElement.blur(); } catch {}
    document.querySelectorAll('.modal').forEach(m => m.remove());
    // Desbloquear scroll si estuviera bloqueado
    document.body.style.overflow = '';
}

// Cerrar modal al hacer clic fuera
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        closeModal();
    }
});

// Cerrar modal con ESC
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeModal();
    }
});

// =====================
// CATEGORÍAS - Fetch y UI
// =====================
async function fetchCategories() {
    try {
        const res = await fetch(CATEGORIES_API, { method: 'GET' });
        const json = await res.json();
        if (!json.success) throw new Error(json.message || 'Error al obtener categorías');
        adminCategories = (json.data || []).map(c => ({
            id: Number(c.id),
            name: c.nombre,
            description: c.descripcion || '',
            icon: c.icono || '',
            color: c.color || '#28a745',
            order: Number(c.orden || 0),
            active: Boolean(c.activo)
        }));
    } catch (err) {
        notify('No se pudieron cargar las categorías: ' + err.message, 'error');
        adminCategories = [];
    }
}

function loadCategoriesTable() {
    const body = document.getElementById('categoriesTableBody');
    if (!body) return;
    body.innerHTML = '';

    const search = (document.getElementById('categoriesSearch')?.value || '').toLowerCase().trim();
    const sort = (document.getElementById('categoriesSort')?.value || 'id_asc');

    let list = Array.isArray(adminCategories) ? [...adminCategories] : [];
    if (search) {
        list = list.filter(c => `${c.name} ${c.description}`.toLowerCase().includes(search));
    }
    list.sort((a,b) => sort === 'id_desc' ? (b.id - a.id) : (a.id - b.id));

    list.forEach(cat => {
        const count = adminProducts.filter(p => p.category === cat.id).length;
        const row = document.createElement('div');
        row.className = 'table-row';
        row.innerHTML = `
            <div>#${cat.id}</div>
            <div>${cat.name}</div>
            <div><i class="${cat.icon}"></i></div>
            <div>${count}</div>
            <div class="action-buttons-small">
                <button class="btn-edit" onclick="openCategoryModal(${cat.id})" title="Editar categoría"><i class="fas fa-edit"></i></button>
                <button class="btn-delete" onclick="deleteCategory(${cat.id})" title="Eliminar categoría"><i class="fas fa-trash"></i></button>
            </div>`;
        body.appendChild(row);
    });
}

function openCategoryModal(categoryId = null) {
    const isEdit = categoryId !== null;
    const cat = isEdit ? adminCategories.find(c => c.id === categoryId) : null;
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;z-index:1000;';
    modal.innerHTML = `
        <div style="background:#fff;padding:1.5rem;border-radius:10px;width:90%;max-width:480px;">
            <h3>${isEdit ? 'Editar' : 'Agregar'} Categoría</h3>
            <form id="categoryForm">
                <div style="margin-bottom:.75rem;">
                    <label>Nombre:</label>
                    <input id="catName" value="${cat ? cat.name : ''}" required style="width:100%;padding:8px;border:1px solid #ddd;border-radius:4px;" />
                </div>
                <div style="margin-bottom:.75rem;">
                    <label>Descripción:</label>
                    <textarea id="catDesc" style="width:100%;padding:8px;border:1px solid #ddd;border-radius:4px;height:70px;">${cat ? cat.description : ''}</textarea>
                </div>
                <div style="margin-bottom:.75rem;display:grid;grid-template-columns:1fr 1fr;gap:.75rem;">
                    <div>
                        <label>Icono (clase FA):</label>
                        <input id="catIcon" value="${cat ? cat.icon : ''}" style="width:100%;padding:8px;border:1px solid #ddd;border-radius:4px;" />
                    </div>
                    <div>
                        <label>Color:</label>
                        <input id="catColor" type="color" value="${cat ? cat.color : '#28a745'}" style="width:100%;padding:6px;border:1px solid #ddd;border-radius:4px;" />
                    </div>
                </div>
                <div style="margin-bottom:.75rem;display:grid;grid-template-columns:1fr 1fr;gap:.75rem;">
                    <div>
                        <label>Orden:</label>
                        <input id="catOrder" type="number" value="${cat ? cat.order : 0}" style="width:100%;padding:8px;border:1px solid #ddd;border-radius:4px;" />
                    </div>
                    <div style="display:flex;align-items:flex-end;gap:.5rem;">
                        <input id="catActive" type="checkbox" ${!cat || cat.active ? 'checked' : ''} />
                        <label for="catActive">Activo</label>
                    </div>
                </div>
                <div style="display:flex;gap:1rem;justify-content:flex-end;">
                    <button type="button" onclick="closeAllModals()" style="padding:8px 16px;border:1px solid #ddd;background:#fff;border-radius:4px;cursor:pointer;">Cancelar</button>
                    <button type="submit" style="padding:8px 16px;background:#28a745;color:#fff;border:none;border-radius:4px;cursor:pointer;">${isEdit ? 'Actualizar' : 'Agregar'}</button>
                </div>
            </form>
        </div>`;
    document.body.appendChild(modal);

    document.getElementById('categoryForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            nombre: document.getElementById('catName').value.trim(),
            descripcion: document.getElementById('catDesc').value.trim(),
            icono: document.getElementById('catIcon').value.trim(),
            color: document.getElementById('catColor').value,
            orden: parseInt(document.getElementById('catOrder').value || '0', 10),
            activo: document.getElementById('catActive').checked
        };
        try {
            let res;
            if (isEdit) {
                res = await fetch(`${CATEGORIES_API}?id=${categoryId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
            } else {
                res = await fetch(CATEGORIES_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
            }
            const json = await res.json();
            if (!json.success) throw new Error(json.message || 'No se pudo guardar la categoría');
            await fetchCategories();
            loadCategoriesTable();
            notify(`Categoría ${isEdit ? 'actualizada' : 'creada'} correctamente`, 'success');
            closeAllModals();
        } catch (err) {
            notify('Error guardando la categoría: ' + err.message, 'error');
        }
    });
}

async function deleteCategory(categoryId) {
    if (!confirm('¿Eliminar esta categoría? Esta acción no se puede deshacer.')) return;
    try {
        const res = await fetch(`${CATEGORIES_API}?id=${categoryId}`, { method: 'DELETE' });
        const json = await res.json();
        if (!json.success) throw new Error(json.message || 'No se pudo eliminar');
        await fetchCategories();
        loadCategoriesTable();
        notify('Categoría eliminada', 'success');
    } catch (err) {
        notify('Error eliminando la categoría: ' + err.message, 'error');
    }
}

// =====================
// PEDIDOS - Fetch y UI
// =====================
async function fetchOrders() {
    try {
        const res = await fetch(ORDERS_API, { method: 'GET' });
        const json = await res.json();
        if (!json.success) throw new Error(json.message || 'Error al obtener pedidos');
        adminOrders = json.data || [];
    } catch (err) {
        notify('No se pudieron cargar los pedidos: ' + err.message, 'error');
        adminOrders = [];
    }
}

function loadOrdersTable() {
    const body = document.getElementById('ordersTableBody');
    if (!body) return;
    body.innerHTML = '';

    // Popular filtro de estados (siempre incluir 'pendiente', 'preparacion', 'entregado' y 'cancelado')
    const statusSelect = document.getElementById('ordersStatusFilter');
    if (statusSelect && statusSelect.options.length <= 1) {
        const base = new Set(['pendiente', 'preparacion', 'entregado', 'cancelado']);
        (adminOrders || []).forEach(o => { const s = String(o.estado || '').trim(); if (s) base.add(s); });
        const statuses = Array.from(base).sort();
        statuses.forEach(st => {
            const opt = document.createElement('option');
            opt.value = st; opt.textContent = st;
            statusSelect.appendChild(opt);
        });
    }

    const search = (document.getElementById('ordersSearch')?.value || '').toLowerCase().trim();
    const status = (document.getElementById('ordersStatusFilter')?.value || '');
    const sort = (document.getElementById('ordersSort')?.value || 'id_asc');

    let list = Array.isArray(adminOrders) ? [...adminOrders] : [];
    if (search) {
        list = list.filter(o => {
            const cliente = (o.cliente || o.cliente_nombre || '').toLowerCase();
            const numero = String(o.numero_pedido || o.id || '').toLowerCase();
            return cliente.includes(search) || numero.includes(search);
        });
    }
    if (status) {
        list = list.filter(o => String(o.estado || '').trim() === status);
    }
    list.sort((a,b) => sort === 'id_desc' ? (b.id - a.id) : (a.id - b.id));

    list.forEach(o => {
        const row = document.createElement('div');
        row.className = 'table-row';
        row.innerHTML = `
            <div>${o.id}</div>
            <div>${o.cliente || o.cliente_nombre || '—'}</div>
            <div>$${Number(o.total || 0).toLocaleString()}</div>
            <div>${renderStatusBadge(o.estado)}</div>
            <div>${o.created_at ? new Date(o.created_at).toLocaleString() : (o.fecha_pedido ? new Date(o.fecha_pedido).toLocaleString() : '')}</div>
            <div class="action-buttons-small">
                <button class="btn-edit" onclick="viewOrder(${o.id})" title="Ver pedido"><i class="fas fa-eye"></i></button>
                <button class="btn-edit" onclick="viewInvoice(${o.id})" title="Ver factura"><i class="fas fa-file-pdf"></i></button>
                <button class="btn-edit" onclick="printInvoice(${o.id})" title="Imprimir factura"><i class="fas fa-print"></i></button>
            </div>`;
        body.appendChild(row);
    });
}

// Enlazar controles de búsqueda/orden/filtro
function bindTableControls() {
    // Productos
    const pSearch = document.getElementById('productsSearch');
    const pSort = document.getElementById('productsSort');
    pSearch && pSearch.addEventListener('input', debounce(loadProductsTable, 150));
    pSort && pSort.addEventListener('change', loadProductsTable);

    // Categorías
    const cSearch = document.getElementById('categoriesSearch');
    const cSort = document.getElementById('categoriesSort');
    cSearch && cSearch.addEventListener('input', debounce(loadCategoriesTable, 150));
    cSort && cSort.addEventListener('change', loadCategoriesTable);

    // Pedidos
    const oSearch = document.getElementById('ordersSearch');
    const oSort = document.getElementById('ordersSort');
    const oStatus = document.getElementById('ordersStatusFilter');
    oSearch && oSearch.addEventListener('input', debounce(loadOrdersTable, 150));
    oSort && oSort.addEventListener('change', loadOrdersTable);
    oStatus && oStatus.addEventListener('change', loadOrdersTable);
}

// Utilidad: debounce
function debounce(fn, wait = 200) {
    let t;
    return function(...args) {
        clearTimeout(t);
        t = setTimeout(() => fn.apply(this, args), wait);
    };
}

async function viewOrder(orderId) {
    try {
        const res = await fetch(`${ORDERS_API}?id=${orderId}`);
        const json = await res.json();
        if (!json.success) throw new Error(json.message || 'No se pudo cargar el pedido');
        const p = json.data;
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;z-index:1000;';
        const itemsHtml = (p.items || []).map(i => {
            const prod = adminProducts.find(pp => pp.id === i.producto_id);
            const img = prod?.image || '../assets/images/placeholder.svg';
            const name = i.nombre_producto || i.producto_nombre || prod?.name || '';
            const desc = i.descripcion_producto || prod?.description || '';
            const instr = i.instrucciones_especiales || '';
            const qty = Number(i.cantidad || 0);
            const price = Number(i.precio_unitario || 0);
            const line = Number(i.subtotal || (qty * price) || 0);
            return `
                <li style="display:flex;gap:.75rem;align-items:flex-start;margin:.5rem 0;">
                    <img src="${img}" alt="${name}" style="width:48px;height:48px;object-fit:cover;border-radius:6px;flex:0 0 48px;" onerror="this.src='../assets/images/placeholder.svg'">
                    <div style="flex:1;min-width:0;">
                        <div style="font-weight:600;">${qty}× ${name}</div>
                        ${desc ? `<div style=\"color:#666;font-size:.9rem;\">${desc}</div>` : ''}
                        ${instr ? `<div style=\"color:#444;font-size:.9rem;\"><em>${instr}</em></div>` : ''}
                        <div style="margin-top:.15rem;">$${line.toLocaleString()}</div>
                    </div>
                </li>`;
        }).join('');
        modal.innerHTML = `
            <div style="background:#fff;padding:1.25rem;border-radius:10px;width:92%;max-width:560px;max-height:85vh;overflow:auto;">
                <h3>Pedido ${p.numero_pedido || ('#' + p.id)}</h3>
                <p style="margin:.25rem 0;color:#666;">${p.created_at ? new Date(p.created_at).toLocaleString() : ''}</p>
                <p><strong>Cliente:</strong> ${p.cliente_nombre || p.cliente || '—'} ${p.cliente_telefono ? '— ' + p.cliente_telefono : ''}</p>
                <p><strong>Dirección:</strong> ${p.cliente_direccion || '—'}</p>
                <p><strong>Método:</strong> ${p.metodo_pago || ''}</p>
                <div style="display:flex;gap:.5rem;align-items:center;margin:.25rem 0 0.5rem;">
                    <strong>Estado:</strong>
                    <span id="orderStatusBadge_${p.id}">${renderStatusBadge(p.estado)}</span>
                    <select id="orderStatusSelect_${p.id}" onchange="previewOrderStatus(${p.id}, this.value)" style="padding:6px 10px;border:1px solid #ddd;border-radius:6px;">
                        <option value="pendiente" ${String(p.estado||'')==='pendiente'?'selected':''}>pendiente</option>
                        <option value="preparacion" ${String(p.estado||'')==='preparacion'?'selected':''}>preparacion</option>
                        <option value="entregado" ${String(p.estado||'')==='entregado'?'selected':''}>entregado</option>
                        <option value="cancelado" ${String(p.estado||'')==='cancelado'?'selected':''}>cancelado</option>
                    </select>
                    <button type="button" onclick="updateOrderStatus(${p.id})" style="padding:6px 12px;border:1px solid #0aa15c;background:#0aa15c;color:#fff;border-radius:6px;cursor:pointer;">Guardar</button>
                </div>
                <ul style="margin:.5rem 0 1rem 1rem;">${itemsHtml}</ul>
                <p><strong>Total:</strong> $${Number(p.total || 0).toLocaleString()}</p>
                <div style="display:flex;gap:1rem;justify-content:flex-end;margin-top:1rem;">
                    <button type="button" onclick="viewInvoice(${p.id})" style="padding:8px 16px;border:1px solid #ddd;background:#fff;border-radius:4px;cursor:pointer;">
                        <i class="fas fa-file-pdf"></i> Ver factura
                    </button>
                    <button type="button" onclick="printInvoice(${p.id})" style="padding:8px 16px;border:1px solid #ddd;background:#fff;border-radius:4px;cursor:pointer;">
                        <i class="fas fa-print"></i> Imprimir
                    </button>
                    <button type="button" onclick="closeAllModals()" style="padding:8px 16px;border:1px solid #ddd;background:#fff;border-radius:4px;cursor:pointer;">Cerrar</button>
                </div>
            </div>`;
        document.body.appendChild(modal);
    } catch (err) {
        notify('Error abriendo el pedido: ' + err.message, 'error');
    }
}

// =====================
// FACTURAS - Ver e Imprimir
// =====================
function viewInvoice(orderId) {
    try {
        const url = `${INVOICES_API}?order_id=${orderId}&generate=1`;
        window.open(url, '_blank');
    } catch (e) {
        notify('No se pudo abrir la factura.', 'error');
    }
}

function printInvoice(orderId) {
    try {
        const url = `${INVOICES_API}?order_id=${orderId}&generate=1`;
        const w = window.open(url, '_blank');
        if (w) {
            setTimeout(() => {
                try { w.focus(); w.print(); } catch {}
            }, 1200);
        }
    } catch (e) {
        notify('No se pudo imprimir la factura.', 'error');
    }
}
