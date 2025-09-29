<?php
require_once 'config.php';

$tab_name = isset($_GET['tab']) ? $_GET['tab'] : 'denis';

try {
    $stmt = $pdo->prepare("SELECT id, title, price, url, image_path, tab_name, completed, created_at FROM wishes WHERE tab_name = ? ORDER BY created_at DESC");
    $stmt->execute([$tab_name]);
    $wishes = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode($wishes);
    
} catch(PDOException $e) {
    echo json_encode(['error' => 'Ошибка БД: ' . $e->getMessage()]);
}
?>