<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['error' => 'Только POST запросы']);
    exit;
}

$id = isset($_POST['id']) ? $_POST['id'] : '';
$action = isset($_POST['action']) ? $_POST['action'] : '';
$completed = isset($_POST['completed']) ? (int)$_POST['completed'] : null;

if ($action === 'toggle_complete') {
    try {
        // Если передано явное значение completed, используем его
        if ($completed !== null) {
            $newStatus = $completed ? 1 : 0;
        } else {
            // Иначе переключаем текущий статус
            $stmt = $pdo->prepare("SELECT completed FROM wishes WHERE id = ?");
            $stmt->execute([$id]);
            $current = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($current) {
                // Преобразуем любое значение в boolean и инвертируем
                $currentStatus = (bool)$current['completed'];
                $newStatus = $currentStatus ? 0 : 1;
            } else {
                echo json_encode(['error' => 'Хотелка не найдена']);
                exit;
            }
        }
        
        // Обновляем статус
        $stmt = $pdo->prepare("UPDATE wishes SET completed = ? WHERE id = ?");
        $stmt->execute([$newStatus, $id]);
        
        echo json_encode(['success' => true, 'completed' => $newStatus]);
        
    } catch(PDOException $e) {
        echo json_encode(['error' => $e->getMessage()]);
    }
} else {
    // Обновление записи
    $title = isset($_POST['title']) ? trim($_POST['title']) : '';
    $price = isset($_POST['price']) ? floatval($_POST['price']) : 0;
    $url = isset($_POST['url']) ? trim($_POST['url']) : '';
    $tab_name = isset($_POST['tab_name']) ? $_POST['tab_name'] : 'denis';
    
    try {
        $stmt = $pdo->prepare("UPDATE wishes SET title = ?, price = ?, url = ?, tab_name = ? WHERE id = ?");
        $stmt->execute([$title, $price, $url, $tab_name, $id]);
        echo json_encode(['success' => true]);
    } catch(PDOException $e) {
        echo json_encode(['error' => $e->getMessage()]);
    }
}
?>