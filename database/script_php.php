<?php
/**
 * Script PHP para Crear Base de Datos - Cebolludos
 * Este script crea automáticamente la base de datos y todas las tablas
 */

// Configuración de conexión
$host = 'localhost';
$username = 'root';
$password = '';
$database = 'cebolludos_db';

echo "🍅 Iniciando creación de base de datos Cebolludos...\n\n";

try {
    // Conectar a MySQL sin especificar base de datos
    $pdo = new PDO("mysql:host=$host", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "✅ Conexión a MySQL establecida\n";
    
    // Crear la base de datos
    $sql = "CREATE DATABASE IF NOT EXISTS $database CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci";
    $pdo->exec($sql);
    echo "✅ Base de datos '$database' creada/verificada\n";
    
    // Conectar a la base de datos específica
    $pdo = new PDO("mysql:host=$host;dbname=$database;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "✅ Conectado a la base de datos '$database'\n\n";
    
    // Crear tabla categorias
    $sql = "CREATE TABLE IF NOT EXISTS categorias (
        id INT PRIMARY KEY AUTO_INCREMENT,
        nombre VARCHAR(50) NOT NULL,
        descripcion TEXT,
        icono VARCHAR(50),
        color VARCHAR(7) DEFAULT '#28a745',
        orden INT DEFAULT 0,
        activo BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )";
    $pdo->exec($sql);
    echo "✅ Tabla 'categorias' creada\n";
    
    // Crear tabla productos
    $sql = "CREATE TABLE IF NOT EXISTS productos (
        id INT PRIMARY KEY AUTO_INCREMENT,
        nombre VARCHAR(100) NOT NULL,
        descripcion TEXT,
        descripcion_corta VARCHAR(255),
        precio DECIMAL(10,2) NOT NULL,
        imagen VARCHAR(255),
        categoria_id INT,
        stock INT DEFAULT 0,
        unidad_medida VARCHAR(20) DEFAULT 'unidad',
        destacado BOOLEAN DEFAULT FALSE,
        activo BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE SET NULL
    )";
    $pdo->exec($sql);
    echo "✅ Tabla 'productos' creada\n";
    
    // Crear tabla usuarios
    $sql = "CREATE TABLE IF NOT EXISTS usuarios (
        id INT PRIMARY KEY AUTO_INCREMENT,
        nombre VARCHAR(100) NOT NULL,
        apellido VARCHAR(100),
        email VARCHAR(100) UNIQUE,
        telefono VARCHAR(20) NOT NULL,
        direccion TEXT,
        barrio VARCHAR(100),
        ciudad VARCHAR(50) DEFAULT 'Ovejas',
        departamento VARCHAR(50) DEFAULT 'Sucre',
        activo BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )";
    $pdo->exec($sql);
    echo "✅ Tabla 'usuarios' creada\n";
    
    // Crear tabla pedidos
    $sql = "CREATE TABLE IF NOT EXISTS pedidos (
        id INT PRIMARY KEY AUTO_INCREMENT,
        numero_pedido VARCHAR(20) UNIQUE,
        usuario_id INT,
        cliente_nombre VARCHAR(100),
        cliente_telefono VARCHAR(20),
        cliente_direccion TEXT,
        subtotal DECIMAL(10,2) NOT NULL,
        total DECIMAL(10,2) NOT NULL,
        metodo_pago ENUM('efectivo', 'transferencia', 'nequi', 'daviplata') NOT NULL,
        estado ENUM('pendiente', 'confirmado', 'en_preparacion', 'enviado', 'entregado', 'cancelado') DEFAULT 'pendiente',
        fecha_pedido TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        instrucciones_especiales TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
    )";
    $pdo->exec($sql);
    echo "✅ Tabla 'pedidos' creada\n";
    
    // Crear tabla detalle_pedido
    $sql = "CREATE TABLE IF NOT EXISTS detalle_pedido (
        id INT PRIMARY KEY AUTO_INCREMENT,
        pedido_id INT NOT NULL,
        producto_id INT,
        nombre_producto VARCHAR(100) NOT NULL,
        precio_unitario DECIMAL(10,2) NOT NULL,
        cantidad INT NOT NULL,
        subtotal DECIMAL(10,2) NOT NULL,
        instrucciones_especiales TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
        FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE SET NULL
    )";
    $pdo->exec($sql);
    echo "✅ Tabla 'detalle_pedido' creada\n";
    
    // Crear índices
    echo "\n📊 Creando índices...\n";
    
    $indexes = [
        "CREATE INDEX IF NOT EXISTS idx_categorias_activo ON categorias(activo)",
        "CREATE INDEX IF NOT EXISTS idx_categorias_orden ON categorias(orden)",
        "CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos(categoria_id)",
        "CREATE INDEX IF NOT EXISTS idx_productos_activo ON productos(activo)",
        "CREATE INDEX IF NOT EXISTS idx_productos_destacado ON productos(destacado)",
        "CREATE INDEX IF NOT EXISTS idx_productos_stock ON productos(stock)",
        "CREATE INDEX IF NOT EXISTS idx_productos_precio ON productos(precio)",
        "CREATE INDEX IF NOT EXISTS idx_usuarios_telefono ON usuarios(telefono)",
        "CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email)",
        "CREATE INDEX IF NOT EXISTS idx_usuarios_activo ON usuarios(activo)",
        "CREATE INDEX IF NOT EXISTS idx_pedidos_usuario ON pedidos(usuario_id)",
        "CREATE INDEX IF NOT EXISTS idx_pedidos_estado ON pedidos(estado)",
        "CREATE INDEX IF NOT EXISTS idx_pedidos_fecha ON pedidos(fecha_pedido)",
        "CREATE INDEX IF NOT EXISTS idx_pedidos_numero ON pedidos(numero_pedido)",
        "CREATE INDEX IF NOT EXISTS idx_detalle_pedido ON detalle_pedido(pedido_id)",
        "CREATE INDEX IF NOT EXISTS idx_detalle_producto ON detalle_pedido(producto_id)"
    ];
    
    foreach ($indexes as $index) {
        $pdo->exec($index);
    }
    echo "✅ Índices creados\n";
    
    // Crear vistas
    echo "\n👁️ Creando vistas...\n";
    
    $sql = "CREATE OR REPLACE VIEW v_productos_completos AS
    SELECT 
        p.*,
        c.nombre as categoria_nombre,
        c.icono as categoria_icono,
        c.color as categoria_color
    FROM productos p
    LEFT JOIN categorias c ON p.categoria_id = c.id
    WHERE p.activo = TRUE";
    $pdo->exec($sql);
    
    $sql = "CREATE OR REPLACE VIEW v_pedidos_completos AS
    SELECT 
        p.*,
        u.nombre as cliente_nombre_completo,
        u.email as cliente_email,
        u.telefono as cliente_telefono_original
    FROM pedidos p
    LEFT JOIN usuarios u ON p.usuario_id = u.id";
    $pdo->exec($sql);
    
    echo "✅ Vistas creadas\n";
    
    // Insertar datos iniciales
    echo "\n📝 Insertando datos iniciales...\n";
    
    // Verificar si ya existen categorías
    $stmt = $pdo->query("SELECT COUNT(*) FROM categorias");
    $count = $stmt->fetchColumn();
    
    if ($count == 0) {
        $categorias = [
            ['Frutas', 'Frutas frescas y naturales', 'fas fa-apple-alt', '#28a745', 1],
            ['Verduras', 'Verduras frescas y orgánicas', 'fas fa-carrot', '#20c997', 2],
            ['Lácteos', 'Productos lácteos frescos', 'fas fa-cheese', '#17a2b8', 3],
            ['Carnes', 'Carnes frescas y de calidad', 'fas fa-drumstick-bite', '#dc3545', 4],
            ['Granos', 'Granos y cereales', 'fas fa-seedling', '#ffc107', 5],
            ['Bebidas', 'Bebidas naturales y jugos', 'fas fa-wine-bottle', '#6f42c1', 6]
        ];
        
        $stmt = $pdo->prepare("INSERT INTO categorias (nombre, descripcion, icono, color, orden) VALUES (?, ?, ?, ?, ?)");
        foreach ($categorias as $categoria) {
            $stmt->execute($categoria);
        }
        echo "✅ Categorías insertadas\n";
    } else {
        echo "ℹ️ Las categorías ya existen\n";
    }
    
    // Verificar si ya existen productos
    $stmt = $pdo->query("SELECT COUNT(*) FROM productos");
    $count = $stmt->fetchColumn();
    
    if ($count == 0) {
        $productos = [
            ['Plátanos Maduros', 'Plátanos frescos y maduros, perfectos para cualquier momento del día.', 'Plátanos maduros y dulces', 2500, 1, 50, 'libra', TRUE],
            ['Tomates Frescos', 'Tomates rojos y jugosos, ideales para ensaladas y salsas.', 'Tomates frescos y jugosos', 3000, 2, 30, 'libra', TRUE],
            ['Leche Entera', 'Leche fresca de vaca, rica en calcio y vitaminas.', 'Leche fresca de vaca', 4500, 3, 25, 'litro', FALSE],
            ['Pollo Entero', 'Pollo fresco y limpio, perfecto para asar o cocinar.', 'Pollo entero fresco', 18000, 4, 15, 'unidad', TRUE],
            ['Arroz Blanco', 'Arroz blanco de alta calidad, grano largo y suave.', 'Arroz blanco premium', 3500, 5, 40, 'libra', FALSE],
            ['Jugo de Naranja', 'Jugo natural de naranja, sin conservantes.', 'Jugo natural de naranja', 2800, 6, 20, 'litro', TRUE],
            ['Manzanas Rojas', 'Manzanas rojas crujientes y dulces.', 'Manzanas rojas frescas', 4000, 1, 35, 'libra', FALSE],
            ['Cebollas', 'Cebollas blancas y rojas, perfectas para cocinar.', 'Cebollas frescas', 2000, 2, 45, 'libra', FALSE]
        ];
        
        $stmt = $pdo->prepare("INSERT INTO productos (nombre, descripcion, descripcion_corta, precio, categoria_id, stock, unidad_medida, destacado) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        foreach ($productos as $producto) {
            $stmt->execute($producto);
        }
        echo "✅ Productos insertados\n";
    } else {
        echo "ℹ️ Los productos ya existen\n";
    }
    
    echo "\n🎉 ¡Base de datos Cebolludos creada exitosamente!\n";
    echo "📊 Resumen:\n";
    echo "   - Base de datos: $database\n";
    echo "   - Tablas creadas: 5\n";
    echo "   - Índices creados: 16\n";
    echo "   - Vistas creadas: 2\n";
    echo "   - Datos iniciales: Categorías y productos de ejemplo\n\n";
    
    echo "🚀 La base de datos está lista para usar con el sistema Cebolludos.\n";
    
} catch (PDOException $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
    echo "💡 Asegúrate de que:\n";
    echo "   - MySQL esté ejecutándose\n";
    echo "   - Las credenciales sean correctas\n";
    echo "   - Tengas permisos para crear bases de datos\n";
}
?>
