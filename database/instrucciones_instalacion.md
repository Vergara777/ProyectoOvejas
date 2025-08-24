# 📊 Instrucciones para Crear la Base de Datos - Cebolludos

## 🎯 Opciones de Instalación

Tienes **3 formas** de crear la base de datos del sistema Cebolludos:

### 1. 🚀 **Opción Rápida - Script PHP (Recomendado)**

**Ventajas:**
- ✅ Automático y sin errores
- ✅ Crea todo en un solo paso
- ✅ Incluye datos de ejemplo
- ✅ Verifica si ya existe

**Pasos:**
1. Abrir el navegador
2. Ir a: `http://localhost/ProyectoOvejas/database/script_php.php`
3. ¡Listo! La base de datos se creará automáticamente

### 2. 📝 **Opción Manual - phpMyAdmin**

**Pasos:**
1. Abrir phpMyAdmin: `http://localhost/phpmyadmin`
2. Crear nueva base de datos: `cebolludos_db`
3. Seleccionar la base de datos
4. Ir a la pestaña "SQL"
5. Copiar y pegar el contenido de `database/crear_base_datos.sql`
6. Ejecutar el script

### 3. 💻 **Opción Línea de Comandos**

**Pasos:**
1. Abrir terminal/cmd
2. Conectar a MySQL:
   ```bash
   mysql -u root -p
   ```
3. Ejecutar:
   ```sql
   source C:/wamp777/www/ProyectoOvejas/database/crear_base_datos.sql
   ```

## 📋 Estructura de la Base de Datos

### Tablas Principales

| Tabla | Descripción | Campos Principales |
|-------|-------------|-------------------|
| `categorias` | Categorías de productos | id, nombre, icono, color |
| `productos` | Productos disponibles | id, nombre, precio, stock, categoria_id |
| `usuarios` | Clientes registrados | id, nombre, telefono, direccion |
| `pedidos` | Pedidos realizados | id, numero_pedido, total, estado |
| `detalle_pedido` | Detalle de productos en pedidos | id, pedido_id, producto_id, cantidad |

### Vistas Útiles

| Vista | Descripción |
|-------|-------------|
| `v_productos_completos` | Productos con información de categoría |
| `v_pedidos_completos` | Pedidos con información del cliente |

### Índices de Optimización

- **Búsquedas**: nombre, descripción, precio
- **Filtros**: categoría, estado, fecha
- **Relaciones**: usuario_id, producto_id, pedido_id

## 🔧 Configuración de Conexión

### Archivo de Configuración
Editar `config/database.php`:

```php
// Configuración de la base de datos
define('DB_HOST', 'localhost');
define('DB_NAME', 'cebolludos_db');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_CHARSET', 'utf8mb4');
```

### Verificar Conexión
Crear archivo `test_connection.php`:

```php
<?php
require_once 'config/database.php';

try {
    $pdo = getDBConnection();
    if ($pdo) {
        echo "✅ Conexión exitosa a la base de datos";
    } else {
        echo "❌ Error de conexión";
    }
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage();
}
?>
```

## 📊 Datos Iniciales

### Categorías Creadas
1. **Frutas** - Frutas frescas y naturales
2. **Verduras** - Verduras frescas y orgánicas
3. **Lácteos** - Productos lácteos frescos
4. **Carnes** - Carnes frescas y de calidad
5. **Granos** - Granos y cereales
6. **Bebidas** - Bebidas naturales y jugos

### Productos de Ejemplo
- Plátanos Maduros - $2,500
- Tomates Frescos - $3,000
- Leche Entera - $4,500
- Pollo Entero - $18,000
- Arroz Blanco - $3,500
- Jugo de Naranja - $2,800
- Manzanas Rojas - $4,000
- Cebollas - $2,000

## 🛠️ Comandos SQL Útiles

### Verificar Instalación
```sql
-- Verificar tablas creadas
SHOW TABLES;

-- Verificar datos en categorías
SELECT * FROM categorias;

-- Verificar datos en productos
SELECT * FROM productos;

-- Verificar vistas
SHOW FULL TABLES WHERE Table_type = 'VIEW';
```

### Consultas de Prueba
```sql
-- Productos por categoría
SELECT p.nombre, c.nombre as categoria, p.precio 
FROM productos p 
JOIN categorias c ON p.categoria_id = c.id;

-- Productos destacados
SELECT * FROM productos WHERE destacado = TRUE;

-- Total de productos por categoría
SELECT c.nombre, COUNT(p.id) as total_productos
FROM categorias c
LEFT JOIN productos p ON c.id = p.categoria_id
GROUP BY c.id;
```

## 🔍 Solución de Problemas

### Error: "Access denied"
```bash
# Verificar credenciales en config/database.php
# Asegurar que el usuario 'root' tenga permisos
```

### Error: "Database doesn't exist"
```bash
# Ejecutar el script de creación nuevamente
# Verificar que MySQL esté ejecutándose
```

### Error: "Table already exists"
```bash
# El script usa IF NOT EXISTS, es normal
# Los datos no se duplicarán
```

### Error: "Foreign key constraint fails"
```bash
# Verificar que las categorías se creen antes que los productos
# El script PHP maneja esto automáticamente
```

## 📈 Próximos Pasos

### 1. Verificar Instalación
- Ejecutar `test_connection.php`
- Verificar que todas las tablas existan
- Confirmar que los datos iniciales estén presentes

### 2. Personalizar Datos
```sql
-- Agregar nuevos productos
INSERT INTO productos (nombre, descripcion, precio, categoria_id, stock) 
VALUES ('Nuevo Producto', 'Descripción', 5000, 1, 25);

-- Modificar categorías existentes
UPDATE categorias SET nombre = 'Nueva Categoría' WHERE id = 1;
```

### 3. Configurar Backend
- Actualizar `config/database.php` con credenciales reales
- Implementar APIs para conectar frontend con base de datos
- Crear sistema de autenticación

## 🎉 ¡Listo!

Una vez completada la instalación:

1. ✅ La base de datos estará lista para usar
2. ✅ Los datos de ejemplo estarán disponibles
3. ✅ El sistema podrá conectarse correctamente
4. ✅ Estarás listo para implementar el Módulo 3

**¡La base de datos Cebolludos está lista para funcionar! 🍅✨**
