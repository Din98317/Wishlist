<?php
require_once 'config.php';

// Получаем данные
$title = isset($_POST['title']) ? trim($_POST['title']) : '';
$price = isset($_POST['price']) ? floatval($_POST['price']) : 0;
$url = isset($_POST['url']) ? trim($_POST['url']) : '';
$tab_name = isset($_POST['tab_name']) ? $_POST['tab_name'] : 'denis';

// Проверяем обязательные поля
if (empty($title)) {
    echo json_encode(['success' => false, 'error' => 'Название товара обязательно']);
    exit;
}

// Обработка загрузки изображения
// Вариант 1: Изображение загружено через image_path (автоматически)
if (isset($_POST['image_path']) && !empty($_POST['image_path'])) {
    $image_path = $_POST['image_path'];
}
$image_path = null;
if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
    $uploadDir = '../uploads/';
    
    if (!file_exists($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }
    
    // Проверяем тип файла
    $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    $fileType = $_FILES['image']['type'];
    
    if (!in_array($fileType, $allowedTypes)) {
        echo json_encode(['success' => false, 'error' => 'Разрешены только JPEG, PNG, GIF, WEBP']);
        exit;
    }
    
    // Проверяем размер
    if ($_FILES['image']['size'] > 5 * 1024 * 1024) {
        echo json_encode(['success' => false, 'error' => 'Размер изображения не должен превышать 5MB']);
        exit;
    }
    
    $imageExtension = pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION);
    $image_path = uniqid() . '.' . $imageExtension;
    
    if (!move_uploaded_file($_FILES['image']['tmp_name'], $uploadDir . $image_path)) {
        echo json_encode(['success' => false, 'error' => 'Ошибка загрузки изображения']);
        exit;
    }
}

try {
    // ВАЖНО: убрали completed из списка колонок, так как он имеет значение по умолчанию
    if ($image_path) {
        // Если есть изображение - вставляем 5 значений
        $stmt = $pdo->prepare("INSERT INTO wishes (title, price, url, image_path, tab_name) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$title, $price, $url, $image_path, $tab_name]);
    } else {
        // Если нет изображения - вставляем 4 значения
        $stmt = $pdo->prepare("INSERT INTO wishes (title, price, url, tab_name) VALUES (?, ?, ?, ?)");
        $stmt->execute([$title, $price, $url, $tab_name]);
    }
    
    echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
    
} catch(PDOException $e) {
    // Удаляем загруженное изображение в случае ошибки
    if ($image_path && file_exists($uploadDir . $image_path)) {
        unlink($uploadDir . $image_path);
    }
    echo json_encode(['success' => false, 'error' => 'Ошибка базы данных: ' . $e->getMessage()]);
}
?>