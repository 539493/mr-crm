// Пример тестирования API для CRM системы
const API_BASE_URL = 'http://localhost:3001/api';

class CRMTestClient {
  constructor(baseUrl = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  async testCreateApplication() {
    console.log('🧪 Тестирование создания заявки...');
    
    const applicationData = {
      name: 'Тестовый Клиент',
      email: 'test@example.com',
      phone: '+7 (999) 123-45-67',
      subject: 'Математика',
      description: 'Нужна помощь с алгеброй, 9 класс. Готов к онлайн занятиям.',
      preferredTime: 'вечером, по выходным',
      budget: '1000-1500 руб/час',
      urgency: 'medium',
      source: 'website',
      additionalInfo: 'Предпочитаю индивидуальные занятия'
    };

    try {
      const response = await fetch(`${this.baseUrl}/applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(applicationData)
      });

      const result = await response.json();
      
      if (result.success) {
        console.log('✅ Заявка успешно создана:', result.data.id);
        return result.data.id;
      } else {
        console.error('❌ Ошибка при создании заявки:', result.message);
        return null;
      }
    } catch (error) {
      console.error('❌ Ошибка сети:', error.message);
      return null;
    }
  }

  async testGetApplications() {
    console.log('🧪 Тестирование получения списка заявок...');
    
    try {
      const response = await fetch(`${this.baseUrl}/applications?limit=5`);
      const result = await response.json();
      
      if (result.success) {
        console.log('✅ Получено заявок:', result.data.data.length);
        console.log('📊 Всего заявок:', result.data.total);
        return result.data.data;
      } else {
        console.error('❌ Ошибка при получении заявок:', result.message);
        return [];
      }
    } catch (error) {
      console.error('❌ Ошибка сети:', error.message);
      return [];
    }
  }

  async testUpdateApplicationStatus(applicationId, newStatus) {
    console.log(`🧪 Тестирование обновления статуса заявки ${applicationId} на "${newStatus}"...`);
    
    try {
      const response = await fetch(`${this.baseUrl}/applications/${applicationId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus })
      });

      const result = await response.json();
      
      if (result.success) {
        console.log('✅ Статус заявки обновлен:', result.data.status);
        return result.data;
      } else {
        console.error('❌ Ошибка при обновлении статуса:', result.message);
        return null;
      }
    } catch (error) {
      console.error('❌ Ошибка сети:', error.message);
      return null;
    }
  }

  async testGetApplicationStats() {
    console.log('🧪 Тестирование получения статистики...');
    
    try {
      const response = await fetch(`${this.baseUrl}/applications/stats`);
      const result = await response.json();
      
      if (result.success) {
        console.log('✅ Статистика получена:');
        console.log('   📊 Всего заявок:', result.data.total);
        console.log('   🆕 Новых:', result.data.new);
        console.log('   ⚙️ В обработке:', result.data.processing);
        console.log('   📞 Связались:', result.data.contacted);
        console.log('   ✅ Конвертированных:', result.data.converted);
        console.log('   ❌ Отклоненных:', result.data.rejected);
        console.log('   🚨 Срочных:', result.data.urgent);
        console.log('   📈 Конверсия:', result.data.conversionRate + '%');
        return result.data;
      } else {
        console.error('❌ Ошибка при получении статистики:', result.message);
        return null;
      }
    } catch (error) {
      console.error('❌ Ошибка сети:', error.message);
      return null;
    }
  }

  async testHealthCheck() {
    console.log('🧪 Тестирование health check...');
    
    try {
      const response = await fetch(`${this.baseUrl}/health`);
      const result = await response.json();
      
      if (result.success) {
        console.log('✅ Сервер работает:', result.message);
        console.log('   📅 Время:', result.timestamp);
        console.log('   📝 Заявок:', result.applications);
        console.log('   👥 Пользователей:', result.users);
        console.log('   🎫 Тикетов:', result.tickets);
        return true;
      } else {
        console.error('❌ Сервер не отвечает:', result.message);
        return false;
      }
    } catch (error) {
      console.error('❌ Ошибка подключения к серверу:', error.message);
      return false;
    }
  }

  async runAllTests() {
    console.log('🚀 Запуск всех тестов API...\n');
    
    // Проверка здоровья сервера
    const isHealthy = await this.testHealthCheck();
    if (!isHealthy) {
      console.log('❌ Сервер недоступен. Убедитесь, что сервер запущен на порту 3001');
      return;
    }
    
    console.log('\n' + '='.repeat(50) + '\n');
    
    // Получение статистики
    await this.testGetApplicationStats();
    
    console.log('\n' + '='.repeat(50) + '\n');
    
    // Получение списка заявок
    const applications = await this.testGetApplications();
    
    console.log('\n' + '='.repeat(50) + '\n');
    
    // Создание новой заявки
    const newApplicationId = await this.testCreateApplication();
    
    if (newApplicationId) {
      console.log('\n' + '='.repeat(50) + '\n');
      
      // Обновление статуса заявки
      await this.testUpdateApplicationStatus(newApplicationId, 'processing');
      
      console.log('\n' + '='.repeat(50) + '\n');
      
      // Обновление статистики
      await this.testGetApplicationStats();
    }
    
    console.log('\n🎉 Все тесты завершены!');
  }
}

// Запуск тестов
if (typeof window === 'undefined') {
  // Node.js environment
  const client = new CRMTestClient();
  client.runAllTests();
} else {
  // Browser environment
  window.CRMTestClient = CRMTestClient;
  console.log('CRMTestClient доступен в консоли браузера');
  console.log('Используйте: new CRMTestClient().runAllTests()');
} 