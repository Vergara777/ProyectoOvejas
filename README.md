# 🍅 Cebolludos - Sistema de Pedidos en Línea

Sistema de pedidos en línea para la tienda local "Cebolludos" en Ovejas, Sucre. Permite a los residentes realizar pedidos de productos frescos de manera intuitiva y eficiente, con comunicación directa a través de WhatsApp.

## 🚀 Características Principales

### Frontend (Módulo 1)
- ✅ **Página de inicio atractiva** con eslogan y navegación intuitiva
- ✅ **Catálogo de productos** organizado por categorías
- ✅ **Barra de búsqueda** para encontrar productos rápidamente
- ✅ **Página de detalle del producto** con información completa
- ✅ **Campo de instrucciones especiales** para especificaciones del cliente
- ✅ **Carrito de compras** con gestión de cantidades
- ✅ **Formulario de finalización** con datos del cliente y métodos de pago
- ✅ **Diseño responsive** para dispositivos móviles y desktop

### Backend (Módulo 2)
- ✅ **Generación automática de mensajes de WhatsApp** con toda la información del pedido
- ✅ **Integración con WhatsApp** usando enlaces wa.me
- ✅ **Formato estructurado** de mensajes para fácil lectura

### Funcionalidades Adicionales
- ✅ **Notificaciones en tiempo real** para el usuario
- ✅ **Gestión de carrito** con persistencia durante la sesión
- ✅ **Filtrado por categorías** y búsqueda por texto
- ✅ **Interfaz moderna** con animaciones y transiciones suaves

## 🛠️ Tecnologías Utilizadas

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: PHP (APIs REST), MySQL
- **Diseño**: CSS Grid, Flexbox, Responsive Design
- **Generación de PDF**: Dompdf
- **Iconos**: Font Awesome 6.0
- **Fuentes**: Google Fonts (Poppins)
- **Comunicación**: WhatsApp Web API (wa.me)

## 📁 Estructura del Proyecto

```
ProyectoOvejas/
├── index.html                 # Página principal del cliente
├── admin/                     # Panel administrativo (login, dashboard)
├── api/                       # Endpoints de la API (productos, categorías, pedidos, facturas, config)
│   ├── categories.php
│   ├── config.php
│   ├── invoices.php
│   ├── orders.php
│   └── products.php
├── assets/
│   ├── css/
│   │   └── style.css         # Estilos principales
│   ├── js/
│   │   └── app.js           # Lógica de la aplicación del cliente
│   └── images/              # Imágenes de productos y UI
├── config/                    # Archivos de configuración (ej. database.php)
├── database/                  # Scripts SQL y de base de datos
├── invoices/                  # Facturas PDF generadas
├── vendor/                    # Dependencias de Composer (ej. dompdf)
├── composer.json              # Gestión de dependencias PHP
├── package-lock.json          # Bloqueo de dependencias npm (si aplica)
├── README.md                  # Documentación del proyecto
└── .git/                      # Control de versiones
```

## 🚀 Instalación y Uso

### Requisitos Previos
- Servidor web (Apache, Nginx, o servidor local como WAMP/XAMPP)
- Navegador web moderno

### Pasos de Instalación

1. **Clonar o descargar el proyecto**
   ```bash
   git clone [URL_DEL_REPOSITORIO]
   cd ProyectoOvejas
   ```

2. **Configurar el servidor web**
   - Colocar el proyecto en la carpeta `www` de WAMP/XAMPP
   - O configurar un servidor web apuntando al directorio del proyecto

3. **Acceder a la aplicación**
   - Abrir el navegador
   - Navegar a `http://localhost/ProyectoOvejas`

### Configuración de WhatsApp

Para personalizar el número de WhatsApp del negocio:

1. Abrir el archivo `assets/js/app.js`
2. Buscar la línea que contiene `wa.me/573001234567`
3. Reemplazar `573001234567` con el número real del negocio (formato internacional)

```javascript
// Línea 365 en app.js
const whatsappURL = `https://wa.me/TU_NUMERO_AQUI?text=${encodeURIComponent(whatsappMessage)}`;
```

## 📱 Funcionalidades del Sistema

### 1. Navegación y Búsqueda
- **Categorías**: Filtrado por tipo de producto (Frutas, Verduras, Lácteos, etc.)
- **Búsqueda**: Encuentra productos por nombre o descripción
- **Navegación fluida**: Scroll suave entre secciones

### 2. Gestión de Productos
- **Vista de catálogo**: Productos con imagen, nombre, precio y descripción
- **Modal de detalle**: Información completa del producto
- **Instrucciones especiales**: Campo para especificaciones del cliente
- **Control de cantidades**: Aumentar/disminuir cantidad de productos

### 3. Carrito de Compras
- **Agregar productos**: Desde el catálogo o modal de detalle
- **Gestión de cantidades**: Modificar cantidades en tiempo real
- **Eliminar productos**: Remover productos del carrito
- **Cálculo automático**: Total actualizado automáticamente

### 4. Proceso de Checkout
- **Formulario de datos**: Nombre, teléfono, dirección
- **Métodos de pago**: Efectivo, transferencia, Nequi, Daviplata
- **Resumen del pedido**: Lista completa con precios
- **Validación**: Campos obligatorios verificados

### 5. Integración con WhatsApp
- **Mensaje estructurado**: Formato claro y organizado
- **Información completa**: Datos del cliente, productos, total
- **Instrucciones especiales**: Incluidas en el mensaje
- **ID único**: Identificador del pedido para seguimiento

## 🎨 Diseño y UX

### Características de Diseño
- **Paleta de colores**: Verde (#28a745) y turquesa (#20c997)
- **Tipografía**: Poppins para mejor legibilidad
- **Iconografía**: Font Awesome para consistencia visual
- **Animaciones**: Transiciones suaves y efectos hover

### Responsive Design
- **Mobile First**: Optimizado para dispositivos móviles
- **Breakpoints**: Adaptación a tablets y desktop
- **Navegación móvil**: Menú hamburguesa para pantallas pequeñas
- **Carrito móvil**: Sidebar adaptado para pantallas táctiles

## 🔧 Personalización

### Agregar Nuevos Productos
Editar el array `products` en `assets/js/app.js`:

```javascript
const products = [
    {
        id: 9,
        name: 'Nuevo Producto',
        description: 'Descripción del producto',
        price: 5000,
        category: 1, // ID de la categoría
        image: 'assets/images/nuevo-producto.jpg',
        stock: 25
    }
    // ... más productos
];
```

### Agregar Nuevas Categorías
Editar el array `categories` en `assets/js/app.js`:

```javascript
const categories = [
    // ... categorías existentes
    { id: 7, name: 'Nueva Categoría', icon: 'fas fa-icon-name' }
];
```

### Modificar Estilos
- **Colores**: Editar variables CSS en `assets/css/style.css`
- **Layout**: Modificar Grid y Flexbox según necesidades
- **Animaciones**: Ajustar transiciones y efectos

## 📊 Base de Datos (Futuro)

Para implementar el Módulo 3, se recomienda la siguiente estructura:

### Tablas Principales
```sql
-- Tabla de productos
CREATE TABLE productos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10,2) NOT NULL,
    imagen VARCHAR(255),
    stock INT DEFAULT 0,
    categoria_id INT,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de categorías
CREATE TABLE categorias (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(50) NOT NULL,
    icono VARCHAR(50),
    activo BOOLEAN DEFAULT TRUE
);

-- Tabla de usuarios/clientes
CREATE TABLE usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    telefono VARCHAR(20) NOT NULL,
    direccion TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de pedidos
CREATE TABLE pedidos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    usuario_id INT,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado ENUM('pendiente', 'confirmado', 'en_preparacion', 'enviado', 'entregado') DEFAULT 'pendiente',
    total DECIMAL(10,2) NOT NULL,
    metodo_pago VARCHAR(50),
    instrucciones_especiales TEXT,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- Tabla de detalle de pedidos
CREATE TABLE detalle_pedido (
    id INT PRIMARY KEY AUTO_INCREMENT,
    pedido_id INT,
    producto_id INT,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    instrucciones_especiales TEXT,
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);
```

## 🔮 Próximas Funcionalidades (Módulo 3)

### Funcionalidades Planificadas
- [ ] **Panel de administración** para gestión de productos
- [ ] **Sistema de usuarios** con registro y login
- [ ] **Historial de pedidos** para clientes
- [ ] **Sistema de reseñas** y calificaciones
- [ ] **Notificaciones automáticas** de estado del pedido
- [ ] **Integración con mapas** para ubicación de entrega
- [ ] **Aplicación móvil** o PWA
- [ ] **Sistema de inventario** en tiempo real
- [ ] **Reportes y estadísticas** de ventas

### Mejoras Técnicas
- [x] **Backend en PHP** con API REST
- [x] **Base de datos MySQL** para persistencia
- [ ] **Autenticación JWT** para seguridad
- [ ] **Caché y optimización** de rendimiento
- [ ] **Logs y monitoreo** del sistema

## 🤝 Contribución

Para contribuir al proyecto:

1. Fork el repositorio
2. Crear una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 📞 Contacto

- **Desarrollador**: [Tu Nombre]
- **Email**: [tu-email@ejemplo.com]
- **WhatsApp**: [Tu número de WhatsApp]

## 🙏 Agradecimientos

- **Cebolludos**: Por confiar en este proyecto
- **Comunidad de Ovejas**: Por el apoyo y feedback
- **Font Awesome**: Por los iconos utilizados
- **Google Fonts**: Por la tipografía Poppins

---

**¡Gracias por usar Cebolludos! 🍅✨**
