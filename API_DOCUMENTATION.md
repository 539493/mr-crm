# API Документация для CRM системы

## Обзор

Данная документация описывает API для интеграции с CRM системой управления заявками. API позволяет отправлять заявки от клиентов и управлять ими.

## Базовый URL

```
http://localhost:3001/api
```

Для продакшена замените на ваш домен.

## Аутентификация

В текущей версии API не требует аутентификации. В будущих версиях будет добавлена поддержка API ключей.

## Эндпоинты

### 1. Создание заявки (Webhook)

**POST** `/api/applications`

Создает новую заявку от клиента.

#### Параметры запроса

| Поле | Тип | Обязательное | Описание |
|------|-----|--------------|----------|
| `name` | string | ✅ | Имя клиента |
| `email` | string | ✅ | Email клиента |
| `phone` | string | ✅ | Телефон клиента |
| `subject` | string | ✅ | Предмет обучения |
| `description` | string | ✅ | Описание проблемы/задачи |
| `preferredTime` | string | ❌ | Предпочтительное время занятий |
| `budget` | string | ❌ | Бюджет клиента |
| `urgency` | string | ❌ | Срочность (low, medium, high, urgent) |
| `source` | string | ❌ | Источник заявки |
| `additionalInfo` | string | ❌ | Дополнительная информация |

#### Пример запроса

```javascript
const response = await fetch('http://localhost:3001/api/applications', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'Иван Петров',
    email: 'ivan@example.com',
    phone: '+7 (999) 123-45-67',
    subject: 'Математика',
    description: 'Нужна помощь с алгеброй, 9 класс',
    preferredTime: 'вечером',
    budget: '1000-1500 руб/час',
    urgency: 'medium',
    source: 'website',
    additionalInfo: 'Готов к онлайн занятиям'
  })
});

const result = await response.json();
console.log(result);
```

#### Пример ответа

```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Иван Петров",
    "email": "ivan@example.com",
    "phone": "+7 (999) 123-45-67",
    "subject": "Математика",
    "description": "Нужна помощь с алгеброй, 9 класс",
    "preferredTime": "вечером",
    "budget": "1000-1500 руб/час",
    "urgency": "medium",
    "source": "website",
    "additionalInfo": "Готов к онлайн занятиям",
    "status": "new",
    "priority": "medium",
    "category": "application",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  "message": "Заявка успешно создана"
}
```

### 2. Получение списка заявок

**GET** `/api/applications`

Получает список заявок с поддержкой фильтрации и пагинации.

#### Query параметры

| Параметр | Тип | Описание |
|----------|-----|----------|
| `search` | string | Поиск по имени, email или описанию |
| `status` | string | Фильтр по статусу (new, processing, contacted, converted, rejected) |
| `priority` | string | Фильтр по приоритету (low, medium, high, urgent) |
| `source` | string | Фильтр по источнику |
| `subject` | string | Фильтр по предмету |
| `page` | number | Номер страницы (по умолчанию 1) |
| `limit` | number | Количество записей на странице (по умолчанию 10) |

#### Пример запроса

```javascript
const response = await fetch('http://localhost:3001/api/applications?status=new&priority=urgent&page=1&limit=20');
const result = await response.json();
```

### 3. Получение заявки по ID

**GET** `/api/applications/:id`

Получает конкретную заявку по её ID.

#### Пример запроса

```javascript
const response = await fetch('http://localhost:3001/api/applications/550e8400-e29b-41d4-a716-446655440000');
const result = await response.json();
```

### 4. Обновление статуса заявки

**PUT** `/api/applications/:id/status`

Обновляет статус заявки.

#### Параметры запроса

```json
{
  "status": "processing"
}
```

#### Возможные статусы

- `new` - Новая
- `processing` - В обработке
- `contacted` - Связались
- `converted` - Конвертирована
- `rejected` - Отклонена

### 5. Назначение заявки менеджеру

**PUT** `/api/applications/:id/assign`

Назначает заявку конкретному менеджеру.

#### Параметры запроса

```json
{
  "assignedTo": "manager@example.com"
}
```

### 6. Добавление заметки к заявке

**PUT** `/api/applications/:id/notes`

Добавляет заметку к заявке.

#### Параметры запроса

```json
{
  "note": "Клиент заинтересован в индивидуальных занятиях"
}
```

### 7. Конвертация заявки в пользователя

**PUT** `/api/applications/:id/convert`

Конвертирует заявку в пользователя системы.

#### Параметры запроса

```json
{
  "type": "student",
  "subjects": ["Математика"],
  "status": "active"
}
```

### 8. Получение статистики

**GET** `/api/applications/stats`

Получает статистику по заявкам.

#### Пример ответа

```json
{
  "success": true,
  "data": {
    "total": 150,
    "new": 25,
    "processing": 15,
    "contacted": 30,
    "converted": 70,
    "rejected": 10,
    "urgent": 5,
    "thisMonth": 45,
    "conversionRate": 46.67
  }
}
```

### 9. Получение срочных заявок

**GET** `/api/applications/urgent`

Получает список срочных заявок.

### 10. Экспорт заявок

**GET** `/api/applications/export`

Экспортирует заявки в CSV формате.

## Коды ошибок

| Код | Описание |
|-----|----------|
| 200 | Успешный запрос |
| 201 | Ресурс создан |
| 400 | Неверный запрос (отсутствуют обязательные поля) |
| 404 | Ресурс не найден |
| 500 | Внутренняя ошибка сервера |

## Примеры интеграции

### JavaScript/Node.js

```javascript
class CRMClient {
  constructor(baseUrl = 'http://localhost:3001/api') {
    this.baseUrl = baseUrl;
  }

  async createApplication(applicationData) {
    const response = await fetch(`${this.baseUrl}/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(applicationData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }

  async getApplications(filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${this.baseUrl}/applications?${params}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }

  async updateApplicationStatus(id, status) {
    const response = await fetch(`${this.baseUrl}/applications/${id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }
}

// Использование
const crm = new CRMClient();

// Создание заявки
try {
  const result = await crm.createApplication({
    name: 'Анна Сидорова',
    email: 'anna@example.com',
    phone: '+7 (999) 987-65-43',
    subject: 'Английский язык',
    description: 'Подготовка к ЕГЭ по английскому',
    urgency: 'high',
    source: 'website'
  });
  console.log('Заявка создана:', result.data);
} catch (error) {
  console.error('Ошибка:', error.message);
}
```

### PHP

```php
<?php
class CRMClient {
    private $baseUrl;

    public function __construct($baseUrl = 'http://localhost:3001/api') {
        $this->baseUrl = $baseUrl;
    }

    public function createApplication($data) {
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $this->baseUrl . '/applications');
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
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
$crm = new CRMClient();

try {
    $result = $crm->createApplication([
        'name' => 'Петр Иванов',
        'email' => 'petr@example.com',
        'phone' => '+7 (999) 111-22-33',
        'subject' => 'Физика',
        'description' => 'Помощь с домашними заданиями',
        'urgency' => 'medium',
        'source' => 'phone'
    ]);
    echo "Заявка создана: " . $result['data']['id'];
} catch (Exception $e) {
    echo "Ошибка: " . $e->getMessage();
}
?>
```

### Python

```python
import requests
import json

class CRMClient:
    def __init__(self, base_url='http://localhost:3001/api'):
        self.base_url = base_url

    def create_application(self, data):
        response = requests.post(
            f'{self.base_url}/applications',
            json=data,
            headers={'Content-Type': 'application/json'}
        )
        
        if response.status_code != 201:
            raise Exception(f"HTTP error! status: {response.status_code}")
        
        return response.json()

    def get_applications(self, filters=None):
        if filters is None:
            filters = {}
        
        response = requests.get(f'{self.base_url}/applications', params=filters)
        
        if response.status_code != 200:
            raise Exception(f"HTTP error! status: {response.status_code}")
        
        return response.json()

# Использование
crm = CRMClient()

try:
    result = crm.create_application({
        'name': 'Мария Козлова',
        'email': 'maria@example.com',
        'phone': '+7 (999) 555-44-33',
        'subject': 'Химия',
        'description': 'Подготовка к олимпиаде',
        'urgency': 'high',
        'source': 'website'
    })
    print(f"Заявка создана: {result['data']['id']}")
except Exception as e:
    print(f"Ошибка: {e}")
```

## Валидация данных

### Обязательные поля

При создании заявки обязательно должны быть заполнены:

- `name` - Имя клиента
- `email` - Email клиента (должен быть валидным)
- `phone` - Телефон клиента
- `subject` - Предмет обучения
- `description` - Описание проблемы/задачи

### Валидация email

Email должен соответствовать формату: `user@domain.com`

### Значения по умолчанию

- `urgency`: `medium`
- `source`: `webhook`
- `status`: `new` (устанавливается автоматически)

## Лимиты и ограничения

- Максимальная длина описания: 1000 символов
- Максимальная длина дополнительной информации: 500 символов
- Лимит запросов: 100 запросов в минуту на IP

## Поддержка

При возникновении вопросов или проблем с интеграцией обращайтесь к документации или создавайте issue в репозитории проекта. 