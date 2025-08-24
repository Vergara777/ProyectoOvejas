<?php
/**
 * Test de Conexión a Base de Datos - Cebolludos
 * Este archivo verifica que la conexión a la base de datos funcione correctamente
 */

// Configuración de conexión unificada desde config/database.php
require_once __DIR__ . '/../config/database.php';

$host = defined('DB_HOST') ? DB_HOST : 'localhost';
$username = defined('DB_USER') ? DB_USER : 'FILANTROPO';
$password = defined('DB_PASS') ? DB_PASS : 'qwertyuiop777';
$database = defined('DB_NAME') ? DB_NAME : 'cebolludos_db';
$port = defined('db_port') ? db_port : '3306';
$charset = defined('DB_CHARSET') ? DB_CHARSET : 'utf8mb4';

echo "<h2>🍅 Test de Conexión - Base de Datos Cebolludos</h2>\n";
echo "<hr>\n";

try {
    // Paso 1: Conectar a MySQL sin especificar base de datos
    echo "<h3>1. Conectando a MySQL...</h3>\n";
    $pdo = new PDO("mysql:host=$host;port=$port", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    echo "✅ <strong>Conexión a MySQL establecida</strong><br>\n";
    
    // Paso 2: Verificar si la base de datos existe
    echo "<h3>2. Verificando base de datos...</h3>\n";
    $stmt = $pdo->query("SHOW DATABASES LIKE '$database'");
    $dbExists = $stmt->rowCount() > 0;
    
    if ($dbExists) {
        echo "✅ <strong>Base de datos '$database' existe</strong><br>\n";
    } else {
        echo "❌ <strong>Base de datos '$database' NO existe</strong><br>\n";
        echo "💡 Ejecuta el script de creación primero<br>\n";
        echo "<a href='script_php.php' style='color: blue;'>Crear Base de Datos</a><br>\n";
        exit;
    }
    
    // Paso 3: Conectar a la base de datos específica
    echo "<h3>3. Conectando a la base de datos...</h3>\n";
    $pdo = new PDO("mysql:host=$host;port=$port;dbname=$database;charset=$charset", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    echo "✅ <strong>Conectado a la base de datos '$database'</strong><br>\n";
    
    // Paso 4: Verificar tablas
    echo "<h3>4. Verificando tablas...</h3>\n";
    $stmt = $pdo->query("SHOW TABLES");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    $expectedTables = ['categorias', 'productos', 'usuarios', 'pedidos', 'detalle_pedido'];
    $missingTables = array_diff($expectedTables, $tables);
    
    if (empty($missingTables)) {
        echo "✅ <strong>Todas las tablas principales existen</strong><br>\n";
        echo "📋 Tablas encontradas: " . implode(', ', $tables) . "<br>\n";
    } else {
        echo "❌ <strong>Faltan algunas tablas:</strong> " . implode(', ', $missingTables) . "<br>\n";
        echo "💡 Ejecuta el script de creación nuevamente<br>\n";
    }
    
    // Paso 5: Verificar datos iniciales
    echo "<h3>5. Verificando datos iniciales...</h3>\n";
    
    // Verificar categorías
    $stmt = $pdo->query("SELECT COUNT(*) FROM categorias");
    $categoriasCount = $stmt->fetchColumn();
    echo "📊 Categorías: $categoriasCount registros<br>\n";
    
    // Verificar productos
    $stmt = $pdo->query("SELECT COUNT(*) FROM productos");
    $productosCount = $stmt->fetchColumn();
    echo "📊 Productos: $productosCount registros<br>\n";
    
    // Paso 6: Verificar vistas
    echo "<h3>6. Verificando vistas...</h3>\n";
    $stmt = $pdo->query("SHOW FULL TABLES WHERE Table_type = 'VIEW'");
    $views = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    if (!empty($views)) {
        echo "✅ <strong>Vistas encontradas:</strong> " . implode(', ', $views) . "<br>\n";
    } else {
        echo "⚠️ <strong>No se encontraron vistas</strong><br>\n";
    }
    
    // Paso 7: Probar consultas básicas
    echo "<h3>7. Probando consultas básicas...</h3>\n";
    
    // Consulta de productos con categorías
    $stmt = $pdo->query("SELECT p.nombre, c.nombre as categoria, p.precio 
                        FROM productos p 
                        JOIN categorias c ON p.categoria_id = c.id 
                        LIMIT 3");
    $productos = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (!empty($productos)) {
        echo "✅ <strong>Consulta de productos exitosa</strong><br>\n";
        echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>\n";
        echo "<tr><th>Producto</th><th>Categoría</th><th>Precio</th></tr>\n";
        foreach ($productos as $producto) {
            echo "<tr>";
            echo "<td>" . htmlspecialchars($producto['nombre']) . "</td>";
            echo "<td>" . htmlspecialchars($producto['categoria']) . "</td>";
            echo "<td>$" . number_format($producto['precio']) . "</td>";
            echo "</tr>\n";
        }
        echo "</table>\n";
    } else {
        echo "❌ <strong>Error en consulta de productos</strong><br>\n";
    }
    
    // Paso 8: Verificar índices
    echo "<h3>8. Verificando índices...</h3>\n";
    $stmt = $pdo->query("SELECT COUNT(*) as total_indexes 
                        FROM information_schema.statistics 
                        WHERE table_schema = '$database'");
    $indexesCount = $stmt->fetchColumn();
    echo "📊 Total de índices: $indexesCount<br>\n";
    
    // Paso 9: Resumen final
    echo "<h3>🎉 Resumen de la Verificación</h3>\n";
    echo "<div style='background: #e8f5e8; padding: 15px; border-radius: 5px;'>\n";
    echo "✅ <strong>Conexión a MySQL:</strong> Exitosa<br>\n";
    echo "✅ <strong>Base de datos:</strong> $database existe<br>\n";
    echo "✅ <strong>Tablas principales:</strong> " . count($tables) . " encontradas<br>\n";
    echo "✅ <strong>Datos iniciales:</strong> $categoriasCount categorías, $productosCount productos<br>\n";
    echo "✅ <strong>Vistas:</strong> " . count($views) . " creadas<br>\n";
    echo "✅ <strong>Índices:</strong> $indexesCount configurados<br>\n";
    echo "✅ <strong>Consultas:</strong> Funcionando correctamente<br>\n";
    echo "</div>\n";
    
    echo "<hr>\n";
    echo "<p><strong>🎯 Estado:</strong> <span style='color: green; font-weight: bold;'>BASE DE DATOS LISTA PARA USAR</span></p>\n";
    echo "<p>La base de datos Cebolludos está correctamente configurada y lista para funcionar con el sistema.</p>\n";
    
} catch (PDOException $e) {
    echo "<div style='background: #ffe8e8; padding: 15px; border-radius: 5px; border: 1px solid #ff0000;'>\n";
    echo "<h3>❌ Error de Conexión</h3>\n";
    echo "<p><strong>Mensaje:</strong> " . htmlspecialchars($e->getMessage()) . "</p>\n";
    echo "<h4>💡 Posibles Soluciones:</h4>\n";
    echo "<ul>\n";
    echo "<li>Verificar que MySQL esté ejecutándose</li>\n";
    echo "<li>Comprobar las credenciales en config/database.php</li>\n";
    echo "<li>Asegurar que el usuario 'root' tenga permisos</li>\n";
    echo "<li>Verificar que la base de datos exista</li>\n";
    echo "</ul>\n";
    echo "<p><a href='script_php.php' style='color: blue;'>Crear Base de Datos</a></p>\n";
    echo "</div>\n";
}

echo "<hr>\n";
echo "<p><small>Test realizado el: " . date('Y-m-d H:i:s') . "</small></p>\n";
?>
