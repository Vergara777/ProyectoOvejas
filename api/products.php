<?php
/**
 * API de Productos - Cebolludos
 * Métodos: GET (listar), POST (crear), PUT (actualizar), DELETE (eliminar)
 */

require_once __DIR__ . '/../config/database.php';

$pdo = getDBConnection();
if (!$pdo) {
    jsonResponse(null, 500, 'No se pudo conectar a la base de datos');
}

$method = $_SERVER['REQUEST_METHOD'];

// Utilidad: leer cuerpo JSON
function readJsonBody() {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

// Utilidad: sanitizar salida básica
function s($v) { return htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8'); }

try {
    switch ($method) {
        case 'GET':
            // Listar productos con nombre de categoría
            $stmt = $pdo->query("SELECT 
                    p.id,
                    p.nombre AS name,
                    p.descripcion AS description,
                    p.precio AS price,
                    p.categoria_id AS category,
                    p.stock AS stock,
                    COALESCE(p.imagen, '') AS image,
                    c.nombre AS category_name
                FROM productos p
                LEFT JOIN categorias c ON c.id = p.categoria_id
                ORDER BY p.id DESC");
            $rows = $stmt->fetchAll();
            jsonResponse($rows, 200, 'Productos obtenidos');
            break;
        
        case 'POST':
            $data = readJsonBody();
            $required = ['name','description','price','category','stock','image'];
            foreach ($required as $k) {
                if (!isset($data[$k])) {
                    jsonResponse(null, 400, "Falta el campo: $k");
                }
            }
            $sql = "INSERT INTO productos (nombre, descripcion, precio, categoria_id, stock, imagen)
                    VALUES (:name, :description, :price, :category, :stock, :image)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                ':name' => $data['name'],
                ':description' => $data['description'],
                ':price' => (float)$data['price'],
                ':category' => (int)$data['category'],
                ':stock' => (int)$data['stock'],
                ':image' => $data['image'],
            ]);
            $id = $pdo->lastInsertId();
            jsonResponse(['id' => (int)$id], 201, 'Producto creado');
            break;
        
        case 'PUT':
            if (!isset($_GET['id'])) {
                jsonResponse(null, 400, 'Falta parámetro id');
            }
            $id = (int)$_GET['id'];
            $data = readJsonBody();
            $sql = "UPDATE productos SET 
                        nombre = :name,
                        descripcion = :description,
                        precio = :price,
                        categoria_id = :category,
                        stock = :stock,
                        imagen = :image
                    WHERE id = :id";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                ':name' => $data['name'] ?? '',
                ':description' => $data['description'] ?? '',
                ':price' => isset($data['price']) ? (float)$data['price'] : 0,
                ':category' => isset($data['category']) ? (int)$data['category'] : null,
                ':stock' => isset($data['stock']) ? (int)$data['stock'] : 0,
                ':image' => $data['image'] ?? '',
                ':id' => $id,
            ]);
            jsonResponse(['id' => $id], 200, 'Producto actualizado');
            break;
        
        case 'DELETE':
            if (!isset($_GET['id'])) {
                jsonResponse(null, 400, 'Falta parámetro id');
            }
            $id = (int)$_GET['id'];
            $stmt = $pdo->prepare('DELETE FROM productos WHERE id = :id');
            $stmt->execute([':id' => $id]);
            jsonResponse(['id' => $id], 200, 'Producto eliminado');
            break;
        
        default:
            jsonResponse(null, 405, 'Método no permitido');
    }
} catch (PDOException $e) {
    logError('API productos error', ['error' => $e->getMessage()]);
    jsonResponse(null, 500, 'Error en el servidor');
}
