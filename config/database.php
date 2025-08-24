<?php
/**
 * Configuración de Base de Datos - Cebolludos
 * Archivo de configuración para el backend futuro del sistema
 */

// Configuración de la base de datos
define('DB_HOST', 'localhost');
define('DB_NAME', 'cebolludos_db');
define('DB_USER', 'FILANTROPO');
define('DB_PASS', 'qwertyuiop777');
define('db_port', '3306');
define('DB_CHARSET', 'utf8mb4');

// Configuración de la aplicación
define('APP_NAME', 'Cebolludos');
define('APP_VERSION', '1.0.0');
define('APP_URL', 'http://localhost/ProyectoOvejas');

// Configuración de WhatsApp
define('WHATSAPP_NUMBER', '573001234567'); // Cambiar por el número real del negocio
define('WHATSAPP_MESSAGE_TEMPLATE', true);

// Configuración de seguridad
define('JWT_SECRET', 'tu_clave_secreta_aqui');
define('SESSION_TIMEOUT', 3600); // 1 hora

// Configuración de archivos
define('UPLOAD_PATH', 'uploads/');
define('MAX_FILE_SIZE', 5242880); // 5MB
define('ALLOWED_EXTENSIONS', ['jpg', 'jpeg', 'png', 'gif']);

// Configuración de correo (para futuras notificaciones)
define('SMTP_HOST', 'smtp.gmail.com');
define('SMTP_PORT', 587);
define('SMTP_USER', 'tu_email@gmail.com');
define('SMTP_PASS', 'tu_password');

// Estados de pedidos
define('ORDER_STATUS', [
    'PENDIENTE' => 'pendiente',
    'CONFIRMADO' => 'confirmado',
    'EN_PREPARACION' => 'en_preparacion',
    'ENVIADO' => 'enviado',
    'ENTREGADO' => 'entregado',
    'CANCELADO' => 'cancelado'
]);

// Métodos de pago
define('PAYMENT_METHODS', [
    'EFECTIVO' => 'efectivo',
    'TRANSFERENCIA' => 'transferencia',
    'NEQUI' => 'nequi',
    'DAVIPLATA' => 'daviplata'
]);

// Categorías de productos
define('PRODUCT_CATEGORIES', [
    1 => 'Frutas',
    2 => 'Verduras',
    3 => 'Lácteos',
    4 => 'Carnes',
    5 => 'Granos',
    6 => 'Bebidas'
]);

/**
 * Función para conectar a la base de datos
 */
function getDBConnection() {
    try {
        $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET . ";port=" . db_port;
        $pdo = new PDO($dsn, DB_USER, DB_PASS);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        return $pdo;
    } catch (PDOException $e) {
        error_log("Error de conexión a la base de datos: " . $e->getMessage());
        return false;
    }
}

/**
 * Función para validar y sanitizar datos de entrada
 */
function sanitizeInput($data) {
    $data = trim($data);
    $data = stripslashes($data);
    $data = htmlspecialchars($data);
    return $data;
}

/**
 * Función para generar respuesta JSON
 */
function jsonResponse($data, $status = 200, $message = '') {
    http_response_code($status);
    header('Content-Type: application/json');
    
    $response = [
        'success' => $status < 400,
        'message' => $message,
        'data' => $data,
        'timestamp' => date('Y-m-d H:i:s')
    ];
    
    echo json_encode($response, JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Función para validar token JWT
 */
function validateJWT($token) {
    // Implementar validación JWT aquí
    // Por ahora retorna true para desarrollo
    return true;
}

/**
 * Función para generar mensaje de WhatsApp
 */
function generateWhatsAppMessage($orderData) {
    $message = "🍅 *NUEVO PEDIDO - " . APP_NAME . "* 🍅\n\n";
    $message .= "👤 *Cliente:* " . $orderData['customerName'] . "\n";
    $message .= "📱 *Teléfono:* " . $orderData['customerPhone'] . "\n";
    $message .= "📍 *Dirección:* " . $orderData['customerAddress'] . "\n\n";
    $message .= "🛒 *Productos:*\n";
    
    foreach ($orderData['products'] as $product) {
        $itemTotal = $product['price'] * $product['quantity'];
        $message .= "• " . $product['name'] . " x" . $product['quantity'] . " - $" . number_format($itemTotal) . "\n";
        
        if (!empty($product['specialInstructions'])) {
            $message .= "  _(" . $product['specialInstructions'] . ")_\n";
        }
    }
    
    $message .= "\n💰 *Total:* $" . number_format($orderData['total']) . "\n";
    $message .= "💳 *Método de pago:* " . $orderData['paymentMethod'] . "\n\n";
    $message .= "📅 *Fecha:* " . date('d/m/Y H:i:s') . "\n";
    $message .= "🆔 *ID Pedido:* #" . $orderData['orderId'];
    
    return $message;
}

/**
 * Función para enviar notificación por WhatsApp
 */
function sendWhatsAppNotification($message) {
    $whatsappURL = "https://wa.me/" . WHATSAPP_NUMBER . "?text=" . urlencode($message);
    return $whatsappURL;
}

/**
 * Función para log de errores
 */
function logError($message, $context = []) {
    $logFile = 'logs/error.log';
    $timestamp = date('Y-m-d H:i:s');
    $logMessage = "[$timestamp] $message";
    
    if (!empty($context)) {
        $logMessage .= " Context: " . json_encode($context);
    }
    
    $logMessage .= "\n";
    
    if (!is_dir('logs')) {
        mkdir('logs', 0755, true);
    }
    
    file_put_contents($logFile, $logMessage, FILE_APPEND | LOCK_EX);
}

/**
 * Función para validar imagen
 */
function validateImage($file) {
    $allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    $maxSize = MAX_FILE_SIZE;
    
    if (!in_array($file['type'], $allowedTypes)) {
        return false;
    }
    
    if ($file['size'] > $maxSize) {
        return false;
    }
    
    return true;
}

/**
 * Función para subir imagen
 */
function uploadImage($file, $directory = 'products') {
    if (!validateImage($file)) {
        return false;
    }
    
    $uploadDir = UPLOAD_PATH . $directory . '/';
    
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }
    
    $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
    $filename = uniqid() . '.' . $extension;
    $filepath = $uploadDir . $filename;
    
    if (move_uploaded_file($file['tmp_name'], $filepath)) {
        return $filepath;
    }
    
    return false;
}

// Configuración de CORS para API
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}
?>
