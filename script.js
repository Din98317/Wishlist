// Базовые переменные состояния приложения
let currentUser = null;
let currentTab = 'denis';
let wishes = {
    denis: [],
    alexandra: [],
    family: []
};

// Элементы DOM
const authModal = document.getElementById('auth-modal');
const appScreen = document.getElementById('app-screen');
const authButtons = document.querySelectorAll('.auth-btn');
const tabButtons = document.querySelectorAll('.tab-btn');
const addWishBtn = document.getElementById('add-wish-btn');
const wishModal = document.getElementById('wish-modal');
const closeBtn = document.querySelector('.close-btn');
const cancelBtn = document.getElementById('cancel-btn');
const wishForm = document.getElementById('wish-form');
const wishlistContainer = document.getElementById('wishlist-container');
const imageInput = document.getElementById('wish-image');
const imagePreview = document.getElementById('image-preview');

// API endpoints (исправлены пути)
const API_BASE = '/api/';
const API = {
    getWishes: `${API_BASE}get_wishes.php`,
    addWish: `${API_BASE}add_wish.php`,
    updateWish: `${API_BASE}update_wish.php`,
    deleteWish: `${API_BASE}delete_wish.php`,
    upload: `${API_BASE}upload.php`
};

// Функция инициализации приложения
function initApp() {
    console.log('🚀 Инициализация приложения...');
    
    // Обработчики авторизации
    authButtons.forEach(button => {
        button.addEventListener('click', handleAuth);
    });

    // Обработчики вкладок
    tabButtons.forEach(button => {
        button.addEventListener('click', handleTabChange);
    });

    // Обработчики модального окна
    addWishBtn.addEventListener('click', handleAddWish);
    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    // Закрытие модального окна по клику вне его
    window.addEventListener('click', (e) => {
        if (e.target === wishModal) {
            closeModal();
        }
    });

    // Предпросмотр изображения
    imageInput.addEventListener('change', handleImagePreview);

    // Обработчик отправки формы (ИСПРАВЛЕН)
    wishForm.addEventListener('submit', handleFormSubmit);

    // Загрузка данных с сервера при инициализации
    loadWishesForCurrentTab();

    console.log('✅ Обработчики событий установлены');
}

// Обработчик авторизации
function handleAuth(e) {
    const authBtn = e.target.closest('.auth-btn');
    if (!authBtn) return;
    
    currentUser = authBtn.dataset.user;
    console.log(`👤 Выбран пользователь: ${currentUser}`);
    
    // Анимация перехода
    authModal.style.opacity = '0';
    authModal.style.transform = 'scale(0.7)';
    
    setTimeout(() => {
        authModal.classList.remove('active');
        appScreen.classList.add('active');
        
        // Показываем приложение с анимацией
        appScreen.style.opacity = '0';
        appScreen.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            appScreen.style.opacity = '1';
            appScreen.style.transform = 'translateY(0)';
            appScreen.style.transition = 'all 0.4s ease';
        }, 50);
        
        loadWishesForCurrentTab();
    }, 300);
}

// Обработчик смены вкладки
function handleTabChange(e) {
    const tabBtn = e.target.closest('.tab-btn');
    if (!tabBtn) return;
    
    console.log('📁 Смена вкладки на:', tabBtn.dataset.tab);
    
    // Анимация переключения вкладок
    tabButtons.forEach(btn => {
        btn.style.transform = 'scale(0.95)';
        btn.style.opacity = '0.7';
        btn.classList.remove('active');
    });
    
    tabBtn.classList.add('active');
    tabBtn.style.transform = 'scale(1)';
    tabBtn.style.opacity = '1';
    
    setTimeout(() => {
        tabButtons.forEach(btn => {
            btn.style.transform = '';
            btn.style.opacity = '';
        });
    }, 300);
    
    currentTab = tabBtn.dataset.tab;
    loadWishesForCurrentTab();
}

// Обработчик добавления хотелки
function handleAddWish() {
    console.log('➕ Кнопка "Добавить хотелку" нажата');
    
    if (canUserEditCurrentTab()) {
        openModal();
    } else {
        showMessage('У вас нет прав для редактирования этой вкладки', 'error');
    }
}

// Обработчик предпросмотра изображения
function handleImagePreview(e) {
    const file = e.target.files[0];
    if (file) {
        // Проверяем размер файла (максимум 5MB)
        if (file.size > 5 * 1024 * 1024) {
            showMessage('Файл слишком большой. Максимальный размер: 5MB', 'error');
            e.target.value = '';
            return;
        }
        
        // Проверяем тип файла
        if (!file.type.startsWith('image/')) {
            showMessage('Пожалуйста, выберите изображение', 'error');
            e.target.value = '';
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
            imagePreview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    } else {
        imagePreview.style.display = 'none';
    }
}

// Обновите обработчик формы
function handleFormSubmit(e) {
  e.preventDefault();
  
  const formData = new FormData();
  const wishId = document.getElementById('wish-id').value;
  const isEdit = !!wishId;
  
  // Используем правильные названия полей
  formData.append('title', document.getElementById('wish-name').value.trim());
  formData.append('price', document.getElementById('wish-price').value);
  formData.append('url', document.getElementById('wish-link').value.trim());
  formData.append('tab_name', currentTab);
  
  if (isEdit) {
      formData.append('id', wishId);
  }
  
  // Файл изображения
  const imageFile = document.getElementById('wish-image').files[0];
  if (imageFile) {
      formData.append('image', imageFile);
  }
  
  saveWishToServer(formData, isEdit);
}

// Функция отправки на сервер - НОВАЯ ФУНКЦИЯ
async function saveWishToServer(formData, isEdit = false) {
    try {
        const endpoint = isEdit ? API.updateWish : API.addWish;
        
        const response = await fetch(endpoint, {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            showMessage(isEdit ? 'Хотелка обновлена!' : 'Хотелка добавлена!', 'success');
            closeModal();
            loadWishesForCurrentTab();
        } else {
            showMessage(result.error || 'Ошибка сохранения', 'error');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showMessage('Ошибка соединения с сервером', 'error');
    }
}

// Проверка прав доступа
function canUserEditCurrentTab() {
    if (currentTab === 'family') return true;
    return currentTab === currentUser;
}

// Открытие модального окна
// Открытие модального окна - ИСПРАВЛЕННАЯ ВЕРСИЯ
function openModal(wishData = null) {
    console.log('📝 Открытие модального окна', wishData);
    
    if (wishData) {
        document.getElementById('modal-title').textContent = 'Редактировать хотелку';
        document.getElementById('wish-id').value = wishData.id;
        
        // Исправляем названия полей: title -> name, url -> link, image_path -> image
        document.getElementById('wish-name').value = wishData.title || wishData.name || '';
        document.getElementById('wish-price').value = wishData.price || '';
        document.getElementById('wish-link').value = wishData.url || wishData.link || '';
        
        if (wishData.image_path || wishData.image) {
            const imagePath = wishData.image_path || wishData.image;
            imagePreview.innerHTML = `<img src="uploads/${imagePath}" alt="Preview">`;
            imagePreview.style.display = 'block';
        } else {
            imagePreview.style.display = 'none';
        }
    } else {
        document.getElementById('modal-title').textContent = 'Добавить хотелку';
        document.getElementById('wish-id').value = '';
        wishForm.reset();
        imagePreview.style.display = 'none';
    }
    
    // Анимация открытия модального окна
    wishModal.style.display = 'block';
    setTimeout(() => {
        wishModal.style.opacity = '1';
        wishModal.querySelector('.modal-content').style.transform = 'scale(1)';
    }, 10);
}

// Закрытие модального окна
function closeModal() {
    console.log('❌ Закрытие модального окна');
    
    // Анимация закрытия
    wishModal.style.opacity = '0';
    wishModal.querySelector('.modal-content').style.transform = 'scale(0.9)';
    
    setTimeout(() => {
        wishModal.style.display = 'none';
        wishForm.reset();
        imagePreview.style.display = 'none';
        document.getElementById('wish-id').value = '';
    }, 300);
}

// Загрузка хотелок для текущей вкладки - ИСПРАВЛЕННАЯ
async function loadWishesForCurrentTab() {
  console.log('📥 Загрузка хотелок для вкладки:', currentTab);
  
  try {
      const response = await fetch(`${API.getWishes}?tab=${currentTab}`);
      
      // Проверяем Content-Type
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
          const text = await response.text();
          console.error('Server returned non-JSON:', text.substring(0, 200));
          throw new Error('Сервер вернул не JSON данные');
      }
      
      const wishesData = await response.json();
      
      // Очищаем контейнер
      wishlistContainer.style.opacity = '0';
      wishlistContainer.style.transform = 'translateY(20px)';
      
      setTimeout(() => {
          wishlistContainer.innerHTML = '';
          
          if (wishesData && wishesData.error) {
              wishlistContainer.innerHTML = `
                  <div class="empty-state">
                      <i class="fas fa-exclamation-triangle"></i>
                      <p>Ошибка: ${wishesData.error}</p>
                      <button onclick="checkPHP()" class="action-btn">Проверить PHP</button>
                  </div>
              `;
          } else if (!wishesData || wishesData.length === 0) {
              wishlistContainer.innerHTML = `
                  <div class="empty-state">
                      <i class="fas fa-gift"></i>
                      <p>Пока здесь пусто</p>
                      <p>Нажмите "Добавить хотелку"</p>
                  </div>
              `;
          } else {
              wishesData.forEach((wish, index) => {
                  const wishCard = createWishCard(wish);
                  wishCard.style.animationDelay = `${index * 0.1}s`;
                  wishlistContainer.appendChild(wishCard);
              });
          }
          
          wishlistContainer.style.opacity = '1';
          wishlistContainer.style.transform = 'translateY(0)';
      }, 200);
      
  } catch (error) {
      console.error('Ошибка загрузки данных:', error);
      
      wishlistContainer.innerHTML = `
          <div class="empty-state">
              <i class="fas fa-exclamation-triangle"></i>
              <p>Ошибка загрузки</p>
              <p>${error.message}</p>
              <div style="margin-top: 1rem;">
                  <button onclick="checkPHP()" class="action-btn btn-complete">
                      <i class="fas fa-code"></i>Проверить PHP
                  </button>
                  <button onclick="runInstall()" class="action-btn btn-edit">
                      <i class="fas fa-database"></i>Установить БД
                  </button>
              </div>
          </div>
      `;
  }
}

// Функция проверки PHP
window.checkPHP = function() {
  window.open('api/test.php', '_blank');
};

// Функция установки БД
window.runInstall = function() {
  window.open('api/install.php', '_blank');
};

// Обновите создание карточки
function createWishCard(wish) {
    const imageUrl = wish.image_path ? `uploads/${wish.image_path}` : '';
    const placeholderUrl = getPlaceholderImage(wish.title);
    
    // Правильное определение статуса completed
    // NULL, 0, false, '0' - не выполнено
    // 1, true, '1' - выполнено
    const isCompleted = wish.completed === 1 || 
                       wish.completed === true || 
                       wish.completed === '1';
    
    console.log('Создание карточки:', { 
        id: wish.id, 
        title: wish.title, 
        completed: wish.completed,
        isCompleted: isCompleted 
    });
    
    const card = document.createElement('div');
    card.className = `wish-card ${isCompleted ? 'completed' : ''}`;
    card.setAttribute('data-id', wish.id);
    
    card.innerHTML = `
        <div class="wish-image-container">
            <img src="${imageUrl || placeholderUrl}" 
                 alt="${wish.title}" 
                 class="wish-image"
                 onerror="this.src='${placeholderUrl}'">
        </div>
        <div class="wish-info">
            <h3 class="wish-name">${wish.title}</h3>
            <div class="wish-price">${wish.price ? parseFloat(wish.price).toLocaleString('ru-RU') + ' руб.' : 'Цена не указана'}</div>
        </div>
        <div class="wish-actions">
            ${wish.url ? `<a href="${wish.url}" target="_blank" class="action-btn btn-link">Перейти к товару</a>` : ''}
            ${canUserEditCurrentTab() ? `
                <div class="action-buttons">
                    <button class="action-btn btn-complete" onclick="toggleComplete('${wish.id}')">
                        ${isCompleted ? 'Отменить' : 'Выполнено'}
                    </button>
                    <button class="action-btn btn-edit" onclick="editWish('${wish.id}')">Изменить</button>
                    <button class="action-btn btn-delete" onclick="deleteWish('${wish.id}')">Удалить</button>
                </div>
            ` : ''}
        </div>
    `;
    
    return card;
}
// Форматирование цены
function formatPrice(price) {
    return parseFloat(price).toLocaleString('ru-RU');
}

// Получение URL изображения хотелки
function getWishImageUrl(wish) {
    if (wish.image_path) { 
        return `uploads/${wish.image_path}`;
    }
    return getPlaceholderImage(wish.title); 
}

// Функция для получения SVG-заглушки
function getPlaceholderImage(productName) {
    const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe'];
    const color = colors[productName.length % colors.length];
    
    // Обрезаем длинные названия для отображения
    const displayName = productName.length > 20 ? productName.substring(0, 20) + '...' : productName;
    
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200">
        <rect width="300" height="200" fill="${color}" opacity="0.1"/>
        <rect x="50" y="50" width="200" height="100" fill="${color}" opacity="0.2" rx="10"/>
        <text x="150" y="110" font-family="Arial, sans-serif" font-size="14" fill="${color}" text-anchor="middle" font-weight="bold">${displayName}</text>
        <text x="150" y="135" font-family="Arial, sans-serif" font-size="12" fill="${color}" text-anchor="middle" opacity="0.7">Хотелка</text>
    </svg>`;
    
    // Правильное кодирование для data URL
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
// Переключение статуса выполнения - ОБНОВЛЕНА
// Переключение статуса выполнения - ИСПРАВЛЕННАЯ ВЕРСИЯ
window.toggleComplete = async function(wishId) {
    console.log('✅ Переключение статуса хотелки:', wishId);
    
    try {
        // Находим текущую карточку чтобы определить текущий статус
        const wishCard = document.querySelector(`.wish-card[data-id="${wishId}"]`);
        const isCurrentlyCompleted = wishCard.classList.contains('completed');
        const newStatus = !isCurrentlyCompleted;
        
        const response = await fetch(API.updateWish, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `id=${wishId}&action=toggle_complete&completed=${newStatus ? 1 : 0}`
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Обновляем внешний вид карточки
            if (wishCard) {
                wishCard.classList.toggle('completed');
                
                // Обновляем текст кнопки
                const completeBtn = wishCard.querySelector('.btn-complete');
                if (completeBtn) {
                    completeBtn.textContent = newStatus ? 'Отменить' : 'Выполнено';
                }
            }
            showMessage(newStatus ? 'Хотелка выполнена!' : 'Статус сброшен', 'success');
        } else {
            showMessage(result.error || 'Ошибка обновления статуса', 'error');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showMessage('Ошибка соединения с сервером', 'error');
    }
};

// Редактирование хотелки
window.editWish = async function(wishId) {
    console.log('✏️ Редактирование хотелки:', wishId);
    
    try {
        // Загружаем актуальные данные с сервера
        const response = await fetch(`${API.getWishes}?tab=${currentTab}`);
        const result = await response.json();
        
        // Обрабатываем оба формата ответа (старый и новый)
        const wishesData = result.wishes || result;
        
        const wish = wishesData.find(w => w.id == wishId);
        if (wish) {
            console.log('Найдена хотелка для редактирования:', wish);
            openModal(wish);
        } else {
            showMessage('Хотелка не найдена', 'error');
        }
    } catch (error) {
        console.error('Ошибка загрузки данных:', error);
        showMessage('Ошибка загрузки данных', 'error');
    }
};

// Удаление хотелки - ОБНОВЛЕНА
window.deleteWish = async function(wishId) {
    if (confirm('Вы уверены, что хотите удалить эту хотелку?')) {
        console.log('🗑️ Удаление хотелки:', wishId);
        
        try {
            const formData = new FormData();
            formData.append('id', wishId);
            
            const response = await fetch(API.deleteWish, {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            
            if (result.success) {
                showMessage('Хотелка удалена', 'success');
                loadWishesForCurrentTab();
            } else {
                showMessage('Ошибка удаления хотелки', 'error');
            }
        } catch (error) {
            console.error('Ошибка:', error);
            showMessage('Ошибка соединения с сервером', 'error');
        }
    }
};

// Показать сообщение
function showMessage(message, type = 'info') {
    console.log(`💬 ${type.toUpperCase()}: ${message}`);
    
    // Удаляем предыдущие сообщения
    const existingMessages = document.querySelectorAll('.message');
    existingMessages.forEach(msg => {
        msg.style.animation = 'slideOutRight 0.3s ease forwards';
        setTimeout(() => msg.remove(), 300);
    });
    
    // Создаем новое сообщение
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.innerHTML = `
        <i class="fas fa-${getMessageIcon(type)}"></i>
        <span>${message}</span>
    `;
    
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${getMessageColor(type)};
        color: white;
        border-radius: 10px;
        z-index: 1001;
        animation: slideInRight 0.3s ease forwards;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        max-width: 400px;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
    `;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.style.animation = 'slideOutRight 0.3s ease forwards';
        setTimeout(() => messageDiv.remove(), 300);
    }, 4000);
}

function getMessageIcon(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        info: 'info-circle',
        warning: 'exclamation-triangle'
    };
    return icons[type] || 'info-circle';
}

function getMessageColor(type) {
    const colors = {
        success: '#4CAF50',
        error: '#f44336',
        info: '#2196F3',
        warning: '#FF9800'
    };
    return colors[type] || '#2196F3';
}

// Добавляем CSS для анимаций
const style = document.createElement('style');
style.textContent = `
    @keyframes cardSlideIn {
        from {
            opacity: 0;
            transform: translateY(30px) scale(0.95);
        }
        to {
            opacity: 1;
            transform: translateY(0) scale(1);
        }
    }
    
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .wish-card {
        animation-fill-mode: both;
    }
    
    .action-buttons {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
    }
    
    @media (max-width: 767px) {
        .action-buttons {
            grid-template-columns: 1fr;
        }
        
        .action-btn {
            min-height: 44px;
        }
    }
`;
document.head.appendChild(style);

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log('📄 DOM загружен');
    
    // Инициализируем приложение
    initApp();
    
    console.log('🎉 Приложение готово к работе!');
});

// Обработка ошибок
window.addEventListener('error', function(e) {
    console.error('💥 Глобальная ошибка:', e.error);
    showMessage('Произошла непредвиденная ошибка', 'error');
});