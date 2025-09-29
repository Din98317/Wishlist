<?php
require_once 'config.php';

try {
    $sql = "CREATE TABLE IF NOT EXISTS wishes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        price DECIMAL(10,2) DEFAULT 0,
        url VARCHAR(500),
        image_path VARCHAR(255),
        tab_name VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    
    $pdo->exec($sql);
    
    echo json_encode([
        'success' => true, 
        'message' => 'Таблица wishes создана успешно!'
    ], JSON_UNESCAPED_UNICODE);
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false, 
        'error' => 'Ошибка создания таблицы: ' . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
?>