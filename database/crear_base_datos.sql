-- =====================================================
-- Script para Crear Base de Datos - Cebolludos
-- Versión: 1.0.0
-- Fecha: 2024
-- Descripción: Script simplificado para crear la base de datos
-- =====================================================

-- Crear la base de datos
CREATE DATABASE IF NOT EXISTS cebolludos_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE cebolludos_db;

-- =====================================================
-- TABLA: categorias
-- =====================================================
CREATE TABLE categorias (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(50) NOT NULL,
    descripcion TEXT,
    icono VARCHAR(50),
    color VARCHAR(7) DEFAULT '#28a745',
    orden INT DEFAULT 0,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLA: productos
-- =====================================================
CREATE TABLE productos (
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
);

-- =====================================================
-- TABLA: usuarios
-- =====================================================
CREATE TABLE usuarios (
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
);

-- =====================================================
-- TABLA: pedidos
-- =====================================================
CREATE TABLE pedidos (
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
);

-- =====================================================
-- TABLA: detalle_pedido
-- =====================================================
CREATE TABLE detalle_pedido (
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
);

-- =====================================================
-- INSERTAR DATOS INICIALES
-- =====================================================

-- Insertar categorías
INSERT INTO categorias (nombre, descripcion, icono, color, orden) VALUES
('Frutas', 'Frutas frescas y naturales', 'fas fa-apple-alt', '#28a745', 1),
('Verduras', 'Verduras frescas y orgánicas', 'fas fa-carrot', '#20c997', 2),
('Lácteos', 'Productos lácteos frescos', 'fas fa-cheese', '#17a2b8', 3),
('Carnes', 'Carnes frescas y de calidad', 'fas fa-drumstick-bite', '#dc3545', 4),
('Granos', 'Granos y cereales', 'fas fa-seedling', '#ffc107', 5),
('Bebidas', 'Bebidas naturales y jugos', 'fas fa-wine-bottle', '#6f42c1', 6);

-- Insertar productos de ejemplo
INSERT INTO productos (nombre, descripcion, descripcion_corta, precio, categoria_id, stock, unidad_medida, destacado) VALUES
('Plátanos Maduros', 'Plátanos frescos y maduros, perfectos para cualquier momento del día.', 'Plátanos maduros y dulces', 2500, 1, 50, 'libra', TRUE),
('Tomates Frescos', 'Tomates rojos y jugosos, ideales para ensaladas y salsas.', 'Tomates frescos y jugosos', 3000, 2, 30, 'libra', TRUE),
('Leche Entera', 'Leche fresca de vaca, rica en calcio y vitaminas.', 'Leche fresca de vaca', 4500, 3, 25, 'litro', FALSE),
('Pollo Entero', 'Pollo fresco y limpio, perfecto para asar o cocinar.', 'Pollo entero fresco', 18000, 4, 15, 'unidad', TRUE),
('Arroz Blanco', 'Arroz blanco de alta calidad, grano largo y suave.', 'Arroz blanco premium', 3500, 5, 40, 'libra', FALSE),
('Jugo de Naranja', 'Jugo natural de naranja, sin conservantes.', 'Jugo natural de naranja', 2800, 6, 20, 'litro', TRUE),
('Manzanas Rojas', 'Manzanas rojas crujientes y dulces.', 'Manzanas rojas frescas', 4000, 1, 35, 'libra', FALSE),
('Cebollas', 'Cebollas blancas y rojas, perfectas para cocinar.', 'Cebollas frescas', 2000, 2, 45, 'libra', FALSE);

-- =====================================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- =====================================================

-- Índices para categorias
CREATE INDEX idx_categorias_activo ON categorias(activo);
CREATE INDEX idx_categorias_orden ON categorias(orden);

-- Índices para productos
CREATE INDEX idx_productos_categoria ON productos(categoria_id);
CREATE INDEX idx_productos_activo ON productos(activo);
CREATE INDEX idx_productos_destacado ON productos(destacado);
CREATE INDEX idx_productos_stock ON productos(stock);
CREATE INDEX idx_productos_precio ON productos(precio);

-- Índices para usuarios
CREATE INDEX idx_usuarios_telefono ON usuarios(telefono);
CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_activo ON usuarios(activo);

-- Índices para pedidos
CREATE INDEX idx_pedidos_usuario ON pedidos(usuario_id);
CREATE INDEX idx_pedidos_estado ON pedidos(estado);
CREATE INDEX idx_pedidos_fecha ON pedidos(fecha_pedido);
CREATE INDEX idx_pedidos_numero ON pedidos(numero_pedido);

-- Índices para detalle_pedido
CREATE INDEX idx_detalle_pedido ON detalle_pedido(pedido_id);
CREATE INDEX idx_detalle_producto ON detalle_pedido(producto_id);

-- =====================================================
-- VISTAS ÚTILES
-- =====================================================

-- Vista para productos con información de categoría
CREATE VIEW v_productos_completos AS
SELECT 
    p.*,
    c.nombre as categoria_nombre,
    c.icono as categoria_icono,
    c.color as categoria_color
FROM productos p
LEFT JOIN categorias c ON p.categoria_id = c.id
WHERE p.activo = TRUE;

-- Vista para pedidos con información del cliente
CREATE VIEW v_pedidos_completos AS
SELECT 
    p.*,
    u.nombre as cliente_nombre_completo,
    u.email as cliente_email,
    u.telefono as cliente_telefono_original
FROM pedidos p
LEFT JOIN usuarios u ON p.usuario_id = u.id;

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Trigger para generar número de pedido automáticamente
DELIMITER //
CREATE TRIGGER generar_numero_pedido
BEFORE INSERT ON pedidos
FOR EACH ROW
BEGIN
    IF NEW.numero_pedido IS NULL THEN
        SET NEW.numero_pedido = CONCAT('PED-', YEAR(NOW()), '-', LPAD(MONTH(NOW()), 2, '0'), '-', LPAD(DAY(NOW()), 2, '0'), '-', LPAD((SELECT COUNT(*) + 1 FROM pedidos WHERE DATE(created_at) = CURDATE()), 4, '0'));
    END IF;
END//
DELIMITER ;

-- =====================================================
-- FIN DEL SCRIPT
-- =====================================================

-- Mensaje de confirmación
SELECT 'Base de datos Cebolludos creada exitosamente!' as mensaje;
