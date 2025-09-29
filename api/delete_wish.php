<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['error' => 'Только POST запросы']);
    exit;
}

$id = isset($_POST['id']) ? $_POST['id'] : '';

try {
    // Получаем информацию об изображении для удаления
    $stmt = $pdo->prepare("SELECT image_path FROM wishes WHERE id = ?");
    $stmt->execute([$id]);
    $wish = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // Удаляем запись
    $stmt = $pdo->prepare("DELETE FROM wishes WHERE id = ?");
    $stmt->execute([$id]);
    
    // Удаляем файл изображения
    if ($wish && $wish['image_path'] && file_exists('../uploads/' . $wish['image_path'])) {
        unlink('../uploads/' . $wish['image_path']);
    }
    
    echo json_encode(['success' => true]);
} catch(PDOException $e) {
    echo json_encode(['error' => $e->getMessage()]);
}
?>