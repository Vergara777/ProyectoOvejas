# 🚀 Guía de Instalación Rápida - Cebolludos

## ⚡ Instalación en 5 minutos

### 1. Requisitos Previos
- ✅ WAMP/XAMPP instalado y funcionando
- ✅ Navegador web moderno
- ✅ Conexión a internet (para fuentes e iconos)

### 2. Pasos de Instalación

#### Paso 1: Clonar/Descargar el Proyecto
```bash
# Si tienes Git:
git clone [URL_DEL_REPOSITORIO]
cd ProyectoOvejas

# O descargar el ZIP y extraer en la carpeta www de WAMP
```

#### Paso 2: Configurar el Servidor
1. Abrir WAMP/XAMPP
2. Colocar el proyecto en: `C:\wamp64\www\ProyectoOvejas\`
3. Iniciar Apache en WAMP

#### Paso 3: Acceder a la Aplicación
1. Abrir el navegador
2. Ir a: `http://localhost/ProyectoOvejas`
3. ¡Listo! La aplicación debería estar funcionando

### 3. Configuración Personalizada

#### Cambiar Número de WhatsApp
1. Abrir: `assets/js/app.js`
2. Buscar línea 365: `wa.me/573001234567`
3. Reemplazar con el número real del negocio

#### Agregar Productos
1. Abrir: `assets/js/app.js`
2. Buscar el array `products`
3. Agregar nuevos productos siguiendo el formato:

```javascript
{
    id: 9,
    name: 'Nuevo Producto',
    description: 'Descripción del producto',
    price: 5000,
    category: 1, // ID de la categoría
    image: 'assets/images/nuevo-producto.jpg',
    stock: 25
}
```

#### Agregar Categorías
1. Abrir: `assets/js/app.js`
2. Buscar el array `categories`
3. Agregar nuevas categorías:

```javascript
{
    id: 7,
    name: 'Nueva Categoría',
    icon: 'fas fa-icon-name'
}
```

### 4. Estructura de Archivos
```
ProyectoOvejas/
├── index.html              # Página principal
├── assets/
│   ├── css/style.css      # Estilos
│   ├── js/app.js         # Lógica JavaScript
│   └── images/           # Imágenes
├── config/database.php    # Configuración backend (futuro)
├── database/             # Base de datos (futuro)
├── README.md             # Documentación completa
└── INSTALACION.md        # Esta guía
```

### 5. Funcionalidades Disponibles

#### ✅ Funcionando Ahora
- Página de inicio atractiva
- Catálogo de productos por categorías
- Búsqueda de productos
- Carrito de compras
- Formulario de checkout
- Integración con WhatsApp
- Diseño responsive

#### 🔮 Para el Futuro (Módulo 3)
- Panel de administración
- Base de datos MySQL
- Sistema de usuarios
- Historial de pedidos
- Notificaciones automáticas

### 6. Solución de Problemas

#### La página no carga
- Verificar que Apache esté iniciado en WAMP
- Verificar la ruta: `http://localhost/ProyectoOvejas`
- Revisar la consola del navegador (F12)

#### Las imágenes no se muestran
- Agregar imágenes reales en `assets/images/`
- O el sistema usará imágenes placeholder

#### WhatsApp no funciona
- Verificar que el número esté en formato internacional
- Ejemplo: `573001234567` (Colombia)

#### Diseño no se ve bien en móvil
- Verificar que el viewport esté configurado
- Probar en diferentes dispositivos

### 7. Personalización Avanzada

#### Cambiar Colores
Editar en `assets/css/style.css`:
```css
:root {
    --primary-color: #28a745;
    --secondary-color: #20c997;
    --accent-color: #dc3545;
}
```

#### Cambiar Fuentes
En `index.html`, cambiar:
```html
<link href="https://fonts.googleapis.com/css2?family=TU_FUENTE:wght@300;400;500;600;700&display=swap" rel="stylesheet">
```

#### Agregar Animaciones
En `assets/css/style.css`, agregar:
```css
.tu-elemento {
    animation: tuAnimacion 0.5s ease;
}

@keyframes tuAnimacion {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
}
```

### 8. Próximos Pasos

1. **Personalizar contenido**: Cambiar productos, categorías, información del negocio
2. **Agregar imágenes reales**: Reemplazar placeholders con fotos de productos
3. **Configurar WhatsApp**: Usar el número real del negocio
4. **Probar en dispositivos**: Verificar que funcione bien en móviles
5. **Implementar backend**: Cuando esté listo para el Módulo 3

### 9. Soporte

Si tienes problemas:
1. Revisar la consola del navegador (F12)
2. Verificar que todos los archivos estén en su lugar
3. Comprobar que WAMP esté funcionando correctamente
4. Revisar la documentación completa en `README.md`

---

## 🎉 ¡Listo para Usar!

Tu sistema de pedidos Cebolludos está funcionando. Los clientes pueden:
- Ver el catálogo de productos
- Agregar productos al carrito
- Completar pedidos con sus datos
- Enviar pedidos directamente a WhatsApp

**¡Felicitaciones! 🍅✨**
