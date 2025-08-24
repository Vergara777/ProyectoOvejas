-- =====================================================
-- Base de Datos: Cebolludos - Sistema de Pedidos
-- Versión: 1.0.0
-- Fecha: 2024
-- Descripción: Estructura completa de la base de datos
-- =====================================================

-- Crear la base de datos
CREATE DATABASE IF NOT EXISTS cebolludos_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE cebolludos_db;

-- =====================================================
-- TABLA: categorias
-- Descripción: Categorías de productos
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
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_categorias_activo (activo),
    INDEX idx_categorias_orden (orden)
);

-- =====================================================
-- TABLA: productos
-- Descripción: Productos disponibles en la tienda
-- =====================================================
CREATE TABLE productos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    descripcion_corta VARCHAR(255),
    precio DECIMAL(10,2) NOT NULL,
    precio_anterior DECIMAL(10,2),
    imagen VARCHAR(255),
    categoria_id INT,
    stock INT DEFAULT 0,
    stock_minimo INT DEFAULT 5,
    unidad_medida VARCHAR(20) DEFAULT 'unidad',
    peso DECIMAL(8,2),
    dimensiones VARCHAR(50),
    destacado BOOLEAN DEFAULT FALSE,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE SET NULL,
    INDEX idx_productos_categoria (categoria_id),
    INDEX idx_productos_activo (activo),
    INDEX idx_productos_destacado (destacado),
    INDEX idx_productos_stock (stock),
    INDEX idx_productos_precio (precio)
);

-- =====================================================
-- TABLA: usuarios
-- Descripción: Clientes registrados en el sistema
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
    coordenadas_lat DECIMAL(10,8),
    coordenadas_lng DECIMAL(11,8),
    fecha_nacimiento DATE,
    genero ENUM('masculino', 'femenino', 'otro'),
    preferencias TEXT,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_usuarios_telefono (telefono),
    INDEX idx_usuarios_email (email),
    INDEX idx_usuarios_activo (activo)
);

-- =====================================================
-- TABLA: pedidos
-- Descripción: Pedidos realizados por los clientes
-- =====================================================
CREATE TABLE pedidos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    numero_pedido VARCHAR(20) UNIQUE,
    usuario_id INT,
    cliente_nombre VARCHAR(100),
    cliente_telefono VARCHAR(20),
    cliente_direccion TEXT,
    subtotal DECIMAL(10,2) NOT NULL,
    descuento DECIMAL(10,2) DEFAULT 0,
    total DECIMAL(10,2) NOT NULL,
    metodo_pago ENUM('efectivo', 'transferencia', 'nequi', 'daviplata') NOT NULL,
    estado ENUM('pendiente', 'confirmado', 'en_preparacion', 'enviado', 'entregado', 'cancelado') DEFAULT 'pendiente',
    fecha_pedido TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_confirmacion TIMESTAMP NULL,
    fecha_envio TIMESTAMP NULL,
    fecha_entrega TIMESTAMP NULL,
    instrucciones_especiales TEXT,
    notas_internas TEXT,
    tiempo_estimado INT, -- en minutos
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_pedidos_usuario (usuario_id),
    INDEX idx_pedidos_estado (estado),
    INDEX idx_pedidos_fecha (fecha_pedido),
    INDEX idx_pedidos_numero (numero_pedido)
);

-- =====================================================
-- TABLA: detalle_pedido
-- Descripción: Detalle de productos en cada pedido
-- =====================================================
CREATE TABLE detalle_pedido (
    id INT PRIMARY KEY AUTO_INCREMENT,
    pedido_id INT NOT NULL,
    producto_id INT,
    nombre_producto VARCHAR(100) NOT NULL,
    descripcion_producto TEXT,
    precio_unitario DECIMAL(10,2) NOT NULL,
    cantidad INT NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    instrucciones_especiales TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE SET NULL,
    INDEX idx_detalle_pedido (pedido_id),
    INDEX idx_detalle_producto (producto_id)
);

-- =====================================================
-- TABLA: historial_estados
-- Descripción: Historial de cambios de estado de pedidos
-- =====================================================
CREATE TABLE historial_estados (
    id INT PRIMARY KEY AUTO_INCREMENT,
    pedido_id INT NOT NULL,
    estado_anterior ENUM('pendiente', 'confirmado', 'en_preparacion', 'enviado', 'entregado', 'cancelado'),
    estado_nuevo ENUM('pendiente', 'confirmado', 'en_preparacion', 'enviado', 'entregado', 'cancelado') NOT NULL,
    comentario TEXT,
    usuario_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_historial_pedido (pedido_id),
    INDEX idx_historial_fecha (created_at)
);

-- =====================================================
-- TABLA: reseñas
-- Descripción: Reseñas y calificaciones de productos
-- =====================================================
CREATE TABLE reseñas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    producto_id INT NOT NULL,
    usuario_id INT,
    pedido_id INT,
    calificacion INT NOT NULL CHECK (calificacion >= 1 AND calificacion <= 5),
    comentario TEXT,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE SET NULL,
    INDEX idx_reseñas_producto (producto_id),
    INDEX idx_reseñas_usuario (usuario_id),
    INDEX idx_reseñas_activo (activo)
);

-- =====================================================
-- TABLA: configuracion
-- Descripción: Configuración general del sistema
-- =====================================================
CREATE TABLE configuracion (
    id INT PRIMARY KEY AUTO_INCREMENT,
    clave VARCHAR(100) UNIQUE NOT NULL,
    valor TEXT,
    descripcion TEXT,
    tipo ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLA: logs
-- Descripción: Logs del sistema para auditoría
-- =====================================================
CREATE TABLE logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nivel ENUM('info', 'warning', 'error', 'debug') NOT NULL,
    mensaje TEXT NOT NULL,
    contexto JSON,
    usuario_id INT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_logs_nivel (nivel),
    INDEX idx_logs_fecha (created_at),
    INDEX idx_logs_usuario (usuario_id)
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
('Cebollas', 'Cebollas blancas y rojas, perfectas para cocinar.', 'Cebollas frescas', 2000, 2, 45, 'libra', FALSE),
('Queso Fresco', 'Queso fresco de leche de vaca, ideal para ensaladas.', 'Queso fresco artesanal', 8000, 3, 20, 'libra', TRUE),
('Carne de Res', 'Carne de res fresca, perfecta para asados y guisos.', 'Carne de res premium', 25000, 4, 10, 'libra', TRUE),
('Frijoles Negros', 'Frijoles negros frescos, ricos en proteínas.', 'Frijoles negros orgánicos', 3000, 5, 30, 'libra', FALSE),
('Limonada Natural', 'Limonada natural sin azúcar, refrescante y saludable.', 'Limonada natural', 2000, 6, 25, 'litro', FALSE);

-- Insertar configuración inicial
INSERT INTO configuracion (clave, valor, descripcion, tipo) VALUES
('whatsapp_number', '573001234567', 'Número de WhatsApp del negocio', 'string'),
('whatsapp_message_template', 'true', 'Usar plantilla de mensaje de WhatsApp', 'boolean'),
('delivery_fee', '2000', 'Costo de entrega a domicilio', 'number'),
('min_order_amount', '10000', 'Monto mínimo para pedidos', 'number'),
('business_hours', '{"monday": {"open": "07:00", "close": "20:00"}, "tuesday": {"open": "07:00", "close": "20:00"}, "wednesday": {"open": "07:00", "close": "20:00"}, "thursday": {"open": "07:00", "close": "20:00"}, "friday": {"open": "07:00", "close": "20:00"}, "saturday": {"open": "07:00", "close": "18:00"}, "sunday": {"open": "08:00", "close": "16:00"}}', 'Horarios de atención del negocio', 'json'),
('app_name', 'Cebolludos', 'Nombre de la aplicación', 'string'),
('app_version', '1.0.0', 'Versión de la aplicación', 'string'),
('currency', 'COP', 'Moneda del sistema', 'string'),
('tax_rate', '0.19', 'Tasa de impuestos (IVA)', 'number');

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

-- Trigger para registrar cambios de estado
DELIMITER //
CREATE TRIGGER registrar_cambio_estado
AFTER UPDATE ON pedidos
FOR EACH ROW
BEGIN
    IF OLD.estado != NEW.estado THEN
        INSERT INTO historial_estados (pedido_id, estado_anterior, estado_nuevo, comentario)
        VALUES (NEW.id, OLD.estado, NEW.estado, CONCAT('Cambio de estado de ', OLD.estado, ' a ', NEW.estado));
    END IF;
END//
DELIMITER ;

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

-- Vista para estadísticas de productos
CREATE VIEW v_estadisticas_productos AS
SELECT 
    p.id,
    p.nombre,
    p.precio,
    p.stock,
    c.nombre as categoria,
    COUNT(dp.id) as total_pedidos,
    SUM(dp.cantidad) as total_vendido,
    AVG(r.calificacion) as calificacion_promedio
FROM productos p
LEFT JOIN categorias c ON p.categoria_id = c.id
LEFT JOIN detalle_pedido dp ON p.id = dp.producto_id
LEFT JOIN reseñas r ON p.id = r.producto_id AND r.activo = TRUE
GROUP BY p.id;

-- =====================================================
-- PROCEDIMIENTOS ALMACENADOS
-- =====================================================

-- Procedimiento para obtener productos por categoría
DELIMITER //
CREATE PROCEDURE sp_productos_por_categoria(IN categoria_id INT)
BEGIN
    SELECT * FROM v_productos_completos 
    WHERE categoria_id = categoria_id OR categoria_id IS NULL
    ORDER BY destacado DESC, nombre ASC;
END//
DELIMITER ;

-- Procedimiento para buscar productos
DELIMITER //
CREATE PROCEDURE sp_buscar_productos(IN termino_busqueda VARCHAR(100))
BEGIN
    SELECT * FROM v_productos_completos 
    WHERE nombre LIKE CONCAT('%', termino_busqueda, '%')
    OR descripcion LIKE CONCAT('%', termino_busqueda, '%')
    OR descripcion_corta LIKE CONCAT('%', termino_busqueda, '%')
    ORDER BY destacado DESC, nombre ASC;
END//
DELIMITER ;

-- Procedimiento para crear un nuevo pedido
DELIMITER //
CREATE PROCEDURE sp_crear_pedido(
    IN p_usuario_id INT,
    IN p_cliente_nombre VARCHAR(100),
    IN p_cliente_telefono VARCHAR(20),
    IN p_cliente_direccion TEXT,
    IN p_metodo_pago ENUM('efectivo', 'transferencia', 'nequi', 'daviplata'),
    IN p_instrucciones_especiales TEXT,
    OUT p_pedido_id INT
)
BEGIN
    DECLARE v_subtotal DECIMAL(10,2) DEFAULT 0;
    DECLARE v_total DECIMAL(10,2) DEFAULT 0;
    
    -- Crear el pedido
    INSERT INTO pedidos (
        usuario_id, 
        cliente_nombre, 
        cliente_telefono, 
        cliente_direccion, 
        metodo_pago, 
        instrucciones_especiales,
        subtotal,
        total
    ) VALUES (
        p_usuario_id,
        p_cliente_nombre,
        p_cliente_telefono,
        p_cliente_direccion,
        p_metodo_pago,
        p_instrucciones_especiales,
        v_subtotal,
        v_total
    );
    
    SET p_pedido_id = LAST_INSERT_ID();
END//
DELIMITER ;

-- =====================================================
-- ÍNDICES ADICIONALES PARA OPTIMIZACIÓN
-- =====================================================

-- Índices para búsquedas frecuentes
CREATE INDEX idx_productos_busqueda ON productos(nombre, descripcion_corta);
CREATE INDEX idx_pedidos_cliente ON pedidos(cliente_telefono, fecha_pedido);
CREATE INDEX idx_detalle_cantidad ON detalle_pedido(cantidad, precio_unitario);

-- Índices para reportes
CREATE INDEX idx_pedidos_estado_fecha ON pedidos(estado, fecha_pedido);
CREATE INDEX idx_productos_categoria_precio ON productos(categoria_id, precio);
CREATE INDEX idx_reseñas_producto_calificacion ON reseñas(producto_id, calificacion);

-- =====================================================
-- FIN DEL SCRIPT
-- =====================================================

-- Mensaje de confirmación
SELECT 'Base de datos Cebolludos creada exitosamente!' as mensaje;
