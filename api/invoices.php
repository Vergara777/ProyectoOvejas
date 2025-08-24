<?php
require_once __DIR__ . '/../config/database.php';

// CORS
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

$rootUrl = rtrim(APP_URL, '/');
$invoicesDir = __DIR__ . '/../invoices';
$invoicesUrlBase = $rootUrl . '/invoices';

function ensureInvoicesDir($path) {
    if (!is_dir($path)) {
        mkdir($path, 0755, true);
    }
}

function renderInvoiceHtml($order, $items) {
    $company = [
        'name' => APP_NAME . ' Gourmet',
        'address' => 'Ovejas, Sucre',
        'phone' => '+57 300 123 4567',
        'email' => 'ventas@cebolludos.local'
    ];
    $fecha = date('d/m/Y H:i');
    $numero = $order['numero_pedido'] ?: ('PED-' . $order['id']);
    $subtotal = number_format($order['subtotal'], 0, ',', '.');
    $descuento = number_format($order['descuento'], 0, ',', '.');
    $total = number_format($order['total'], 0, ',', '.');

    ob_start();
    ?>
    <html>
    <head>
        <meta charset="utf-8" />
        <style>
            body { font-family: DejaVu Sans, Arial, sans-serif; color: #2c3e50; background:#ffffff; }
            .wrapper { padding: 24px; }
            .header { display:flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #e9ecef; padding-bottom: 12px; }
            .h-left { max-width: 60%; }
            h1 { margin: 0 0 6px 0; font-size: 24px; color:#1f2937; letter-spacing: 0.3px; }
            .muted { color:#6b7280; font-size: 12px; }
            .badge { display:inline-block; padding: 4px 8px; background:#eef2ff; color:#4338ca; border-radius: 6px; font-size: 12px; font-weight: 600; }
            .section { margin-top: 18px; }
            .card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px; background:#fafafa; }
            .grid { display:flex; gap: 16px; }
            .grid > .col { flex: 1; }
            table { width: 100%; border-collapse: collapse; border: 1px solid #e5e7eb; border-radius: 6px; overflow:hidden; }
            thead th { padding: 10px; font-size: 12px; background:#f8fafc; color:#334155; border-bottom: 1px solid #e5e7eb; }
            tbody td { padding: 10px; font-size: 12px; border-bottom: 1px solid #f1f5f9; }
            tbody tr:nth-child(even) { background:#fcfdff; }
            tfoot td { padding: 8px 10px; font-weight:bold; font-size: 12px; background:#f8fafc; }
            .right { text-align: right; }
            .totals { margin-top: 10px; }
            .totals .row { display:flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px dashed #e5e7eb; }
            .totals .row:last-child { border-bottom: none; font-size: 14px; }
            .brand { font-weight:bold; font-size: 16px; color:#111827; }
            .footer { margin-top: 18px; font-size: 11px; color:#6b7280; text-align:center; border-top: 1px solid #e5e7eb; padding-top: 10px; }
        </style>
    </head>
    <body>
        <div class="wrapper">
            <div class="header">
                <div class="h-left">
                    <h1>Factura</h1>
                    <div class="muted">Número: <span class="badge"><?= htmlspecialchars($numero) ?></span></div>
                    <div class="muted">Fecha: <?= htmlspecialchars($fecha) ?></div>
                </div>
                <div class="h-right" style="text-align:right;">
                    <div class="brand"><?= htmlspecialchars($company['name']) ?></div>
                    <div class="muted"><?= htmlspecialchars($company['address']) ?></div>
                    <div class="muted">Tel: <?= htmlspecialchars($company['phone']) ?></div>
                    <div class="muted">Email: <?= htmlspecialchars($company['email']) ?></div>
                </div>
            </div>

            <div class="section grid">
                <div class="col card">
                    <div style="font-weight:bold; margin-bottom:6px;">Cliente</div>
                    <div class="muted">Nombre: <?= htmlspecialchars($order['cliente_nombre']) ?></div>
                    <div class="muted">Teléfono: <?= htmlspecialchars($order['cliente_telefono']) ?></div>
                    <div class="muted">Dirección: <?= htmlspecialchars($order['cliente_direccion']) ?></div>
                    <div class="muted">Método de pago: <?= htmlspecialchars($order['metodo_pago']) ?></div>
                </div>
                <div class="col card">
                    <div style="font-weight:bold; margin-bottom:6px;">Resumen</div>
                    <div class="totals">
                        <div class="row"><span>Subtotal</span><span>$<?= $subtotal ?></span></div>
                        <div class="row"><span>Descuento</span><span>$<?= $descuento ?></span></div>
                        <div class="row"><span>Total</span><span>$<?= $total ?></span></div>
                    </div>
                </div>
            </div>

            <div class="section">
                <table>
                    <thead>
                        <tr>
                            <th>Producto</th>
                            <th class="right">Cant.</th>
                            <th class="right">Precio</th>
                            <th class="right">Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($items as $it): ?>
                        <tr>
                            <td>
                                <div style="font-weight:600;"><?= htmlspecialchars($it['nombre_producto'] ?: $it['descripcion_producto'] ?: 'Producto') ?></div>
                                <?php if (!empty($it['instrucciones_especiales'])): ?>
                                    <div class="muted">(<?= htmlspecialchars($it['instrucciones_especiales']) ?>)</div>
                                <?php endif; ?>
                            </td>
                            <td class="right"><?= (int)$it['cantidad'] ?></td>
                            <td class="right">$<?= number_format($it['precio_unitario'], 0, ',', '.') ?></td>
                            <td class="right">$<?= number_format($it['subtotal'], 0, ',', '.') ?></td>
                        </tr>
                        <?php endforeach; ?>
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="3" class="right">Subtotal</td>
                            <td class="right">$<?= $subtotal ?></td>
                        </tr>
                        <tr>
                            <td colspan="3" class="right">Descuento</td>
                            <td class="right">$<?= $descuento ?></td>
                        </tr>
                        <tr>
                            <td colspan="3" class="right">Total</td>
                            <td class="right">$<?= $total ?></td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            <div class="section footer">
                Gracias por su compra. Este documento no requiere firma. Atención: Lun-Sab 7:00-20:00, Dom 8:00-16:00.
            </div>
        </div>
    </body>
    </html>
    <?php
    return ob_get_clean();
}

try {
    $db = getDBConnection();
    if (!$db) return jsonResponse(null, 500, 'No se pudo conectar a la base de datos');

    $method = $_SERVER['REQUEST_METHOD'];

    // GET: stream/descarga de la factura si existe (o generarla si ?generate=1)
    if ($method === 'GET') {
        $orderId = isset($_GET['order_id']) ? (int)$_GET['order_id'] : 0;
        if ($orderId <= 0) return jsonResponse(null, 400, 'order_id requerido');
        $generate = isset($_GET['generate']) ? (int)$_GET['generate'] : 0;
        $download = isset($_GET['download']) ? (int)$_GET['download'] : 0;

        ensureInvoicesDir($invoicesDir);

        // Determinar nombre de archivo
        $stmt = $db->prepare('SELECT * FROM pedidos WHERE id = ?');
        $stmt->execute([$orderId]);
        $order = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$order) return jsonResponse(null, 404, 'Pedido no encontrado');
        $numero = $order['numero_pedido'] ?: ('PED-' . $orderId);
        $fileName = 'factura_' . $numero . '.pdf';
        $filePath = $invoicesDir . '/' . $fileName;

        if (!file_exists($filePath) || $generate) {
            // Generar nuevamente
            $itemsStmt = $db->prepare('SELECT * FROM detalle_pedido WHERE pedido_id = ?');
            $itemsStmt->execute([$orderId]);
            $items = $itemsStmt->fetchAll(PDO::FETCH_ASSOC);

            // Cargar Dompdf
            require_once __DIR__ . '/../vendor/autoload.php';
            if (!class_exists('Dompdf\\Dompdf')) {
                return jsonResponse(null, 500, 'Librería Dompdf no instalada');
            }
            $dompdf = new Dompdf\Dompdf([ 'isRemoteEnabled' => true ]);
            $html = renderInvoiceHtml($order, $items);
            $dompdf->loadHtml($html);
            $dompdf->setPaper('A4', 'portrait');
            $dompdf->render();
            $output = $dompdf->output();
            file_put_contents($filePath, $output);
        }

        // Stream o descarga del archivo
        header('Content-Type: application/pdf');
        $disposition = $download ? 'attachment' : 'inline';
        header('Content-Disposition: ' . $disposition . '; filename="' . $fileName . '"');
        readfile($filePath);
        exit;
    }

    // POST: generar y devolver URL en JSON
    if ($method === 'POST') {
        $raw = file_get_contents('php://input');
        $payload = json_decode($raw, true) ?: [];
        $orderId = isset($payload['orderId']) ? (int)$payload['orderId'] : 0;
        if ($orderId <= 0) return jsonResponse(null, 400, 'orderId es requerido');

        ensureInvoicesDir($invoicesDir);

        $stmt = $db->prepare('SELECT * FROM pedidos WHERE id = ?');
        $stmt->execute([$orderId]);
        $order = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$order) return jsonResponse(null, 404, 'Pedido no encontrado');
        $itemsStmt = $db->prepare('SELECT * FROM detalle_pedido WHERE pedido_id = ?');
        $itemsStmt->execute([$orderId]);
        $items = $itemsStmt->fetchAll(PDO::FETCH_ASSOC);

        require_once __DIR__ . '/../vendor/autoload.php';
        if (!class_exists('Dompdf\\Dompdf')) {
            return jsonResponse(null, 500, 'Librería Dompdf no instalada');
        }
        $numero = $order['numero_pedido'] ?: ('PED-' . $orderId);
        $fileName = 'factura_' . $numero . '.pdf';
        $filePath = $invoicesDir . '/' . $fileName;
        $pdfUrl = $invoicesUrlBase . '/' . $fileName;

        $dompdf = new Dompdf\Dompdf([ 'isRemoteEnabled' => true ]);
        $html = renderInvoiceHtml($order, $items);
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();
        $output = $dompdf->output();
        file_put_contents($filePath, $output);

        return jsonResponse([ 'url' => $pdfUrl, 'filename' => $fileName ], 200, 'Factura generada');
    }

    return jsonResponse(null, 405, 'Método no permitido');
} catch (Throwable $e) {
    logError('invoices.php: ' . $e->getMessage());
    return jsonResponse(null, 500, 'Error en el servidor');
}
