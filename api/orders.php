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

function readJsonBody() {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

try {
    $db = getDBConnection();
    if (!$db) {
        return jsonResponse(null, 500, 'No se pudo conectar a la base de datos');
    }

    $method = $_SERVER['REQUEST_METHOD'];

    if ($method === 'GET') {
        // /api/orders.php?id=1 -> detalle + items
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $stmt = $db->prepare('SELECT * FROM pedidos WHERE id = ?');
            $stmt->execute([$id]);
            $order = $stmt->fetch(PDO::FETCH_ASSOC);
            if (!$order) return jsonResponse(null, 404, 'Pedido no encontrado');
            $items = $db->prepare('SELECT * FROM detalle_pedido WHERE pedido_id = ?');
            $items->execute([$id]);
            $order['items'] = $items->fetchAll(PDO::FETCH_ASSOC);
            return jsonResponse($order, 200, 'OK');
        }
        // Lista de pedidos con resumen
        $sql = "SELECT p.*, COALESCE(u.nombre, p.cliente_nombre) AS cliente, 
                       (SELECT COUNT(*) FROM detalle_pedido d WHERE d.pedido_id = p.id) AS items_count
                FROM pedidos p
                LEFT JOIN usuarios u ON p.usuario_id = u.id
                ORDER BY p.created_at DESC";
        $stmt = $db->query($sql);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return jsonResponse($rows, 200, 'OK');
    }

    if ($method === 'POST') {
        $payload = readJsonBody();

        // Validaciones mínimas
        $required = ['customerName','customerPhone','customerAddress','paymentMethod','items'];
        foreach ($required as $k) {
            if (!isset($payload[$k]) || ($k === 'items' && !is_array($payload[$k]))) {
                return jsonResponse(null, 400, "Falta o es inválido el campo: $k");
            }
        }

        $customerName = trim($payload['customerName']);
        $customerPhone = trim($payload['customerPhone']);
        $customerAddress = trim($payload['customerAddress']);
        $paymentMethod = trim($payload['paymentMethod']); // efectivo|transferencia|nequi|daviplata
        $specialNotes = isset($payload['specialInstructions']) ? trim($payload['specialInstructions']) : null;
        $items = $payload['items']; // [{id, name, price, quantity, specialInstructions}]

        if (!$customerName || !$customerPhone || !$customerAddress || !$paymentMethod) {
            return jsonResponse(null, 400, 'Datos de cliente o método de pago incompletos');
        }

        // Calcular totales
        $subtotal = 0;
        foreach ($items as $it) {
            $qty = isset($it['quantity']) ? (int)$it['quantity'] : 0;
            $price = isset($it['price']) ? (float)$it['price'] : 0;
            if ($qty <= 0 || $price < 0) {
                return jsonResponse(null, 400, 'Ítems inválidos en el pedido');
            }
            $subtotal += ($qty * $price);
        }
        $descuento = 0;
        $total = $subtotal - $descuento;

        try {
            $db->beginTransaction();

            // Insertar pedido
            $sqlOrder = "INSERT INTO pedidos (
                usuario_id, cliente_nombre, cliente_telefono, cliente_direccion,
                subtotal, descuento, total, metodo_pago, estado, instrucciones_especiales
            ) VALUES (NULL, :nombre, :telefono, :direccion, :subtotal, :descuento, :total, :metodo_pago, 'pendiente', :notas)";
            $stmt = $db->prepare($sqlOrder);
            $stmt->execute([
                ':nombre' => $customerName,
                ':telefono' => $customerPhone,
                ':direccion' => $customerAddress,
                ':subtotal' => $subtotal,
                ':descuento' => $descuento,
                ':total' => $total,
                ':metodo_pago' => $paymentMethod,
                ':notas' => $specialNotes
            ]);
            $orderId = (int)$db->lastInsertId();

            // Obtener numero_pedido generado por trigger
            $stmtNum = $db->prepare('SELECT numero_pedido FROM pedidos WHERE id = ?');
            $stmtNum->execute([$orderId]);
            $numeroPedido = $stmtNum->fetchColumn();

            // Insertar ítems
            $sqlItem = "INSERT INTO detalle_pedido (
                pedido_id, producto_id, nombre_producto, descripcion_producto,
                precio_unitario, cantidad, subtotal, instrucciones_especiales
            ) VALUES (:pedido_id, :producto_id, :nombre, :descripcion, :precio, :cantidad, :subtotal, :instrucciones)";
            $stmtItem = $db->prepare($sqlItem);

            $sqlStock = $db->prepare('UPDATE productos SET stock = GREATEST(stock - :qty, 0) WHERE id = :product_id');

            foreach ($items as $it) {
                $pid = isset($it['id']) ? (int)$it['id'] : null;
                $name = $it['name'] ?? '';
                $desc = $it['description'] ?? '';
                $price = (float)($it['price'] ?? 0);
                $qty = (int)($it['quantity'] ?? 0);
                $lineSubtotal = $price * $qty;
                $instr = $it['specialInstructions'] ?? null;

                $stmtItem->execute([
                    ':pedido_id' => $orderId,
                    ':producto_id' => $pid,
                    ':nombre' => $name,
                    ':descripcion' => $desc,
                    ':precio' => $price,
                    ':cantidad' => $qty,
                    ':subtotal' => $lineSubtotal,
                    ':instrucciones' => $instr
                ]);

                if ($pid) {
                    $sqlStock->execute([':qty' => $qty, ':product_id' => $pid]);
                }
            }

            $db->commit();

            return jsonResponse([
                'id' => $orderId,
                'numero_pedido' => $numeroPedido,
                'subtotal' => (float)$subtotal,
                'total' => (float)$total
            ], 201, 'Pedido creado');
        } catch (Throwable $txe) {
            $db->rollBack();
            logError('orders.php POST tx error: ' . $txe->getMessage());
            return jsonResponse(null, 500, 'No se pudo crear el pedido');
        }
    }

    // Actualizar estado del pedido
    if ($method === 'PUT') {
        $payload = readJsonBody();
        $id = isset($payload['id']) ? (int)$payload['id'] : 0;
        $estado = isset($payload['estado']) ? trim(strtolower($payload['estado'])) : '';

        if ($id <= 0) {
            return jsonResponse(null, 400, 'ID de pedido inválido');
        }
        $permitidos = ['pendiente','preparacion','entregado','cancelado'];
        if (!in_array($estado, $permitidos, true)) {
            return jsonResponse(null, 400, 'Estado inválido. Permitidos: pendiente, preparacion, entregado, cancelado');
        }

        $stmt = $db->prepare('UPDATE pedidos SET estado = :estado WHERE id = :id');
        $ok = $stmt->execute([':estado' => $estado, ':id' => $id]);
        if (!$ok) {
            return jsonResponse(null, 500, 'No se pudo actualizar el estado');
        }
        return jsonResponse(['id' => $id, 'estado' => $estado], 200, 'Estado actualizado');
    }

    return jsonResponse(null, 405, 'Método no permitido');
} catch (Throwable $e) {
    logError('orders.php: ' . $e->getMessage());
    return jsonResponse(null, 500, 'Error en el servidor');
}

