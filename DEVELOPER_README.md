# Инструкция для разработчиков по интеграции с CRM

## Быстрый старт

### 1. Запуск сервера

```bash
# Установка зависимостей
cd server
npm install

# Запуск сервера
npm start

# Или в режиме разработки
npm run dev
```

Сервер будет доступен по адресу: `http://localhost:3001`

### 2. Тестирование API

```bash
# Запуск тестов
node examples/test-api.js
```

Или откройте консоль браузера и выполните:
```javascript
new CRMTestClient().runAllTests()
```

## Интеграция с вашим проектом

### JavaScript/Node.js

```javascript
// Создание клиента для работы с CRM
class CRMIntegration {
  constructor(apiUrl = 'http://localhost:3001/api') {
    this.apiUrl = apiUrl;
  }

  // Отправка заявки от клиента
  async sendApplication(clientData) {
    try {
      const response = await fetch(`${this.apiUrl}/applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: clientData.name,
          email: clientData.email,
          phone: clientData.phone,
          subject: clientData.subject,
          description: clientData.description,
          preferredTime: clientData.preferredTime,
          budget: clientData.budget,
          urgency: clientData.urgency || 'medium',
          source: clientData.source || 'website',
          additionalInfo: clientData.additionalInfo
        })
      });

      const result = await response.json();
      
      if (result.success) {
        console.log('Заявка успешно отправлена:', result.data.id);
        return result.data;
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      console.error('Ошибка при отправке заявки:', error.message);
      throw error;
    }
  }
}

// Использование
const crm = new CRMIntegration();

// Пример отправки заявки с формы
document.getElementById('application-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  
  try {
    await crm.sendApplication({
      name: formData.get('name'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      subject: formData.get('subject'),
      description: formData.get('description'),
      preferredTime: formData.get('preferredTime'),
      budget: formData.get('budget'),
      urgency: formData.get('urgency'),
      source: 'website'
    });
    
    alert('Заявка успешно отправлена!');
  } catch (error) {
    alert('Ошибка при отправке заявки: ' + error.message);
  }
});
```

### PHP

```php
<?php
class CRMIntegration {
    private $apiUrl;
    
    public function __construct($apiUrl = 'http://localhost:3001/api') {
        $this->apiUrl = $apiUrl;
    }
    
    public function sendApplication($clientData) {
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $this->apiUrl . '/applications');
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($clientData));
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: application/json'
        ]);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        
        if ($httpCode !== 201) {
            throw new Exception("HTTP error! status: $httpCode");
        }
        
        return json_decode($response, true);
    }
}

// Использование
$crm = new CRMIntegration();

if ($_POST) {
    try {
        $result = $crm->sendApplication([
            'name' => $_POST['name'],
            'email' => $_POST['email'],
            'phone' => $_POST['phone'],
            'subject' => $_POST['subject'],
            'description' => $_POST['description'],
            'preferredTime' => $_POST['preferredTime'] ?? '',
            'budget' => $_POST['budget'] ?? '',
            'urgency' => $_POST['urgency'] ?? 'medium',
            'source' => 'website'
        ]);
        
        echo "Заявка успешно отправлена! ID: " . $result['data']['id'];
    } catch (Exception $e) {
        echo "Ошибка: " . $e->getMessage();
    }
}
?>
```

### Python

```python
import requests
import json

class CRMIntegration:
    def __init__(self, api_url='http://localhost:3001/api'):
        self.api_url = api_url
    
    def send_application(self, client_data):
        try:
            response = requests.post(
                f'{self.api_url}/applications',
                json=client_data,
                headers={'Content-Type': 'application/json'}
            )
            
            if response.status_code != 201:
                raise Exception(f"HTTP error! status: {response.status_code}")
            
            return response.json()
        except Exception as e:
            print(f"Ошибка при отправке заявки: {e}")
            raise

# Использование
crm = CRMIntegration()

# Пример отправки заявки
try:
    result = crm.send_application({
        'name': 'Иван Петров',
        'email': 'ivan@example.com',
        'phone': '+7 (999) 123-45-67',
        'subject': 'Математика',
        'description': 'Нужна помощь с алгеброй, 9 класс',
        'preferredTime': 'вечером',
        'budget': '1000-1500 руб/час',
        'urgency': 'medium',
        'source': 'website'
    })
    
    print(f"Заявка успешно отправлена! ID: {result['data']['id']}")
except Exception as e:
    print(f"Ошибка: {e}")
```

## Структура данных

### Обязательные поля для заявки

```json
{
  "name": "Имя клиента",
  "email": "email@example.com",
  "phone": "+7 (999) 123-45-67",
  "subject": "Предмет обучения",
  "description": "Описание проблемы/задачи"
}
```

### Дополнительные поля

```json
{
  "preferredTime": "Предпочтительное время",
  "budget": "Бюджет клиента",
  "urgency": "low|medium|high|urgent",
  "source": "Источник заявки",
  "additionalInfo": "Дополнительная информация"
}
```

## Валидация данных

### Email
- Должен быть валидным форматом
- Пример: `user@domain.com`

### Телефон
- Рекомендуется формат: `+7 (999) 123-45-67`
- Минимум 10 цифр

### Описание
- Минимум 10 символов
- Максимум 1000 символов

## Обработка ошибок

### Коды ответов

- `201` - Заявка успешно создана
- `400` - Неверные данные (отсутствуют обязательные поля)
- `500` - Внутренняя ошибка сервера

### Пример обработки ошибок

```javascript
try {
  const result = await crm.sendApplication(clientData);
  console.log('Успех:', result.data.id);
} catch (error) {
  if (error.message.includes('400')) {
    console.error('Неверные данные:', error.message);
  } else if (error.message.includes('500')) {
    console.error('Ошибка сервера:', error.message);
  } else {
    console.error('Ошибка сети:', error.message);
  }
}
```

## Мониторинг и логирование

### Логирование запросов

```javascript
class CRMIntegrationWithLogging extends CRMIntegration {
  async sendApplication(clientData) {
    console.log('Отправка заявки:', {
      name: clientData.name,
      email: clientData.email,
      subject: clientData.subject,
      timestamp: new Date().toISOString()
    });
    
    try {
      const result = await super.sendApplication(clientData);
      console.log('Заявка успешно отправлена:', result.data.id);
      return result;
    } catch (error) {
      console.error('Ошибка при отправке заявки:', error.message);
      throw error;
    }
  }
}
```

### Отслеживание статусов

```javascript
// Проверка статуса заявки
async checkApplicationStatus(applicationId) {
  const response = await fetch(`${this.apiUrl}/applications/${applicationId}`);
  const result = await response.json();
  return result.data.status;
}

// Получение статистики
async getApplicationStats() {
  const response = await fetch(`${this.apiUrl}/applications/stats`);
  const result = await response.json();
  return result.data;
}
```

## Безопасность

### Рекомендации

1. **Валидация на клиенте**
   - Проверяйте данные перед отправкой
   - Используйте регулярные выражения для email и телефона

2. **Обработка ошибок**
   - Всегда обрабатывайте ошибки сети
   - Показывайте пользователю понятные сообщения

3. **Логирование**
   - Логируйте все запросы к API
   - Отслеживайте ошибки

### Пример валидации

```javascript
function validateApplicationData(data) {
  const errors = [];
  
  if (!data.name || data.name.trim().length < 2) {
    errors.push('Имя должно содержать минимум 2 символа');
  }
  
  if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push('Неверный формат email');
  }
  
  if (!data.phone || data.phone.replace(/\D/g, '').length < 10) {
    errors.push('Неверный формат телефона');
  }
  
  if (!data.subject || data.subject.trim().length < 2) {
    errors.push('Укажите предмет обучения');
  }
  
  if (!data.description || data.description.trim().length < 10) {
    errors.push('Описание должно содержать минимум 10 символов');
  }
  
  return errors;
}
```

## Развертывание

### Продакшн настройки

1. **Изменение URL API**
   ```javascript
   const crm = new CRMIntegration('https://your-domain.com/api');
   ```

2. **Настройка CORS** (если нужно)
   - Добавьте ваш домен в настройки сервера

3. **SSL сертификат**
   - Используйте HTTPS для продакшна

### Мониторинг

```javascript
// Проверка здоровья API
async checkAPIHealth() {
  try {
    const response = await fetch(`${this.apiUrl}/health`);
    const result = await response.json();
    return result.success;
  } catch (error) {
    console.error('API недоступен:', error.message);
    return false;
  }
}
```

## Поддержка

При возникновении вопросов:

1. Проверьте документацию API
2. Запустите тесты: `node examples/test-api.js`
3. Проверьте логи сервера
4. Обратитесь к команде разработки

## Примеры интеграции

Полные примеры интеграции доступны в папке `examples/`:

- `test-api.js` - Тестирование API
- `webhook-example.html` - Пример веб-формы
- `integration-examples/` - Примеры для разных языков 