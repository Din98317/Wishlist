<?php
echo "<h1>Тест подключения к БД на Beget</h1>";

echo "<h2>Проверка файлов конфигурации:</h2>";
if (file_exists('config.php')) {
    echo "✅ api/config.php существует<br>";
} else {
    echo "❌ api/config.php отсутствует<br>";
}

if (file_exists('../config.php')) {
    echo "✅ корневой config.php существует<br>";
} else {
    echo "❌ корневой config.php отсутствует<br>";
}

echo "<h2>Тест подключения:</h2>";
try {
    require_once 'config.php';
    echo "✅ <strong>Подключение к БД успешно!</strong><br><br>";
    
    // Проверяем существование таблицы
    $stmt = $pdo->query("SHOW TABLES LIKE 'wishes'");
    if ($stmt->rowCount() > 0) {
        echo "✅ Таблица 'wishes' существует<br>";
        
        // Проверяем количество записей
        $count = $pdo->query("SELECT COUNT(*) FROM wishes")->fetchColumn();
        echo "📊 Записей в таблице: $count<br>";
        
        // Показываем структуру таблицы
        echo "<h3>Структура таблицы:</h3>";
        $columns = $pdo->query("DESCRIBE wishes")->fetchAll();
        echo "<table border='1'>";
        echo "<tr><th>Поле</th><th>Тип</th><th>Null</th><th>Key</th><th>Default</th></tr>";
        foreach ($columns as $col) {
            echo "<tr><td>{$col['Field']}</td><td>{$col['Type']}</td><td>{$col['Null']}</td><td>{$col['Key']}</td><td>{$col['Default']}</td></tr>";
        }
        echo "</table>";
        
    } else {
        echo "❌ Таблица 'wishes' не существует<br>";
        echo "<a href='../install.php'>🔧 Создать таблицу</a><br>";
    }
    
} catch(Exception $e) {
    echo "❌ <strong>Ошибка подключения:</strong> " . $e->getMessage() . "<br>";
    echo "<p>Проверьте данные в config.php:</p>";
    echo "<ul>";
    echo "<li>host: localhost</li>";
    echo "<li>dbname: q93853m7_xotelka</li>";
    echo "<li>username: q93853m7_xotelka</li>";
    echo "<li>password: *emmqG!d3kNQ</li>";
    echo "</ul>";
}

echo "<h2>Информация PHP:</h2>";
echo "PHP версия: " . PHP_VERSION . "<br>";
echo "Текущая директория: " . __DIR__ . "<br>";
echo "Document Root: " . $_SERVER['DOCUMENT_ROOT'] . "<br>";
?>