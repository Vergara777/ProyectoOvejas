-- Identificar las categorías duplicadas
SELECT id, nombre, created_at, 
       (SELECT COUNT(*) FROM productos WHERE categoria_id = c.id) as productos_count
FROM categorias c
WHERE nombre = 'Bebidas'
ORDER BY productos_count DESC, created_at DESC;

-- Mantener la categoría con más productos o la más reciente si tienen el mismo número de productos
-- IMPORTANTE: Reemplazar OLD_ID con el ID que queremos eliminar y NEW_ID con el ID que queremos mantener
-- después de revisar los resultados de la consulta anterior

-- UPDATE productos SET categoria_id = NEW_ID WHERE categoria_id = OLD_ID;
-- DELETE FROM categorias WHERE id = OLD_ID;