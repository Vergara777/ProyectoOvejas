<?php
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

try {
    $db = getDBConnection();
    $method = $_SERVER['REQUEST_METHOD'];

    if ($method === 'GET') {
        // GET /api/categories.php or /api/categories.php?id=1
        if (isset($_GET['id'])) {
            $stmt = $db->prepare('SELECT * FROM categorias WHERE id = ?');
            $stmt->execute([intval($_GET['id'])]);
            $cat = $stmt->fetch(PDO::FETCH_ASSOC);
            if (!$cat) return jsonResponse(null, 404, 'Categoría no encontrada');
            return jsonResponse($cat, 200, 'OK');
        }
        $stmt = $db->query('SELECT * FROM categorias ORDER BY orden ASC, nombre ASC');
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return jsonResponse($rows, 200, 'OK');
    }

    $input = json_decode(file_get_contents('php://input'), true) ?? [];

    if ($method === 'POST') {
        // Crear categoría
        $nombre = trim($input['nombre'] ?? '');
        if ($nombre === '') return jsonResponse(null, 400, 'El nombre es requerido');
        $descripcion = $input['descripcion'] ?? null;
        $icono = $input['icono'] ?? null;
        $color = $input['color'] ?? '#28a745';
        $orden = isset($input['orden']) ? intval($input['orden']) : 0;
        $activo = isset($input['activo']) ? (bool)$input['activo'] : true;

        $stmt = $db->prepare('INSERT INTO categorias (nombre, descripcion, icono, color, orden, activo) VALUES (?, ?, ?, ?, ?, ?)');
        $stmt->execute([$nombre, $descripcion, $icono, $color, $orden, $activo]);
        $id = intval($db->lastInsertId());
        return jsonResponse(['id' => $id], 201, 'Categoría creada');
    }

    if ($method === 'PUT') {
        // Actualizar
        if (!isset($_GET['id'])) return jsonResponse(null, 400, 'ID requerido');
        $id = intval($_GET['id']);
        $stmt = $db->prepare('UPDATE categorias SET nombre = ?, descripcion = ?, icono = ?, color = ?, orden = ?, activo = ? WHERE id = ?');
        $stmt->execute([
            trim($input['nombre'] ?? ''),
            $input['descripcion'] ?? null,
            $input['icono'] ?? null,
            $input['color'] ?? '#28a745',
            isset($input['orden']) ? intval($input['orden']) : 0,
            isset($input['activo']) ? (bool)$input['activo'] : true,
            $id
        ]);
        return jsonResponse(['id' => $id], 200, 'Categoría actualizada');
    }

    if ($method === 'DELETE') {
        if (!isset($_GET['id'])) return jsonResponse(null, 400, 'ID requerido');
        $id = intval($_GET['id']);
        $stmt = $db->prepare('DELETE FROM categorias WHERE id = ?');
        $stmt->execute([$id]);
        return jsonResponse(['id' => $id], 200, 'Categoría eliminada');
    }

    return jsonResponse(null, 405, 'Método no permitido');
} catch (Throwable $e) {
    logError('categories.php: ' . $e->getMessage());
    return jsonResponse(null, 500, 'Error en el servidor');
}
