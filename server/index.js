const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// In-memory storage (в реальном проекте используйте базу данных)
let applications = [];
let users = [];
let tickets = [];

// Генерация уникальных ID
const generateId = () => uuidv4();

// API Routes

// Получить все заявки
app.get('/api/applications', (req, res) => {
  const { search, status, priority, source, subject, page = 1, limit = 10 } = req.query;
  
  let filteredApplications = [...applications];
  
  // Фильтрация
  if (search) {
    filteredApplications = filteredApplications.filter(app => 
      app.name.toLowerCase().includes(search.toLowerCase()) ||
      app.email.toLowerCase().includes(search.toLowerCase()) ||
      app.description.toLowerCase().includes(search.toLowerCase())
    );
  }
  
  if (status && status !== 'all') {
    filteredApplications = filteredApplications.filter(app => app.status === status);
  }
  
  if (priority && priority !== 'all') {
    filteredApplications = filteredApplications.filter(app => app.priority === priority);
  }
  
  if (source) {
    filteredApplications = filteredApplications.filter(app => app.source === source);
  }
  
  if (subject) {
    filteredApplications = filteredApplications.filter(app => app.subject === subject);
  }
  
  // Пагинация
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + parseInt(limit);
  const paginatedApplications = filteredApplications.slice(startIndex, endIndex);
  
  res.json({
    success: true,
    data: {
      data: paginatedApplications,
      total: filteredApplications.length,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(filteredApplications.length / limit)
    }
  });
});

// Создать новую заявку (вебхук)
app.post('/api/applications', (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      subject,
      description,
      preferredTime,
      budget,
      urgency = 'medium',
      source = 'webhook',
      additionalInfo
    } = req.body;

    // Валидация обязательных полей
    if (!name || !email || !phone || !subject || !description) {
      return res.status(400).json({
        success: false,
        message: 'Отсутствуют обязательные поля: name, email, phone, subject, description'
      });
    }

    // Валидация email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Неверный формат email'
      });
    }

    const newApplication = {
      id: generateId(),
      name,
      email,
      phone,
      subject,
      description,
      preferredTime,
      budget,
      urgency,
      source,
      additionalInfo,
      status: 'new',
      priority: urgency,
      category: 'application',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    applications.push(newApplication);

    // Логирование для отладки
    console.log('Новая заявка создана:', newApplication);

    res.status(201).json({
      success: true,
      data: newApplication,
      message: 'Заявка успешно создана'
    });
  } catch (error) {
    console.error('Ошибка при создании заявки:', error);
    res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера'
    });
  }
});

// Получить заявку по ID
app.get('/api/applications/:id', (req, res) => {
  const application = applications.find(app => app.id === req.params.id);
  
  if (!application) {
    return res.status(404).json({
      success: false,
      message: 'Заявка не найдена'
    });
  }

  res.json({
    success: true,
    data: application
  });
});

// Обновить заявку
app.put('/api/applications/:id', (req, res) => {
  const index = applications.findIndex(app => app.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: 'Заявка не найдена'
    });
  }

  applications[index] = {
    ...applications[index],
    ...req.body,
    updatedAt: new Date().toISOString()
  };

  res.json({
    success: true,
    data: applications[index]
  });
});

// Удалить заявку
app.delete('/api/applications/:id', (req, res) => {
  const index = applications.findIndex(app => app.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: 'Заявка не найдена'
    });
  }

  applications.splice(index, 1);

  res.json({
    success: true,
    message: 'Заявка удалена'
  });
});

// Обновить статус заявки
app.put('/api/applications/:id/status', (req, res) => {
  const { status } = req.body;
  const application = applications.find(app => app.id === req.params.id);
  
  if (!application) {
    return res.status(404).json({
      success: false,
      message: 'Заявка не найдена'
    });
  }

  application.status = status;
  application.updatedAt = new Date().toISOString();

  res.json({
    success: true,
    data: application
  });
});

// Назначить заявку менеджеру
app.put('/api/applications/:id/assign', (req, res) => {
  const { assignedTo } = req.body;
  const application = applications.find(app => app.id === req.params.id);
  
  if (!application) {
    return res.status(404).json({
      success: false,
      message: 'Заявка не найдена'
    });
  }

  application.assignedTo = assignedTo;
  application.updatedAt = new Date().toISOString();

  res.json({
    success: true,
    data: application
  });
});

// Добавить заметку к заявке
app.put('/api/applications/:id/notes', (req, res) => {
  const { note } = req.body;
  const application = applications.find(app => app.id === req.params.id);
  
  if (!application) {
    return res.status(404).json({
      success: false,
      message: 'Заявка не найдена'
    });
  }

  application.notes = note;
  application.updatedAt = new Date().toISOString();

  res.json({
    success: true,
    data: application
  });
});

// Конвертировать заявку в пользователя
app.put('/api/applications/:id/convert', (req, res) => {
  const application = applications.find(app => app.id === req.params.id);
  
  if (!application) {
    return res.status(404).json({
      success: false,
      message: 'Заявка не найдена'
    });
  }

  // Создаем пользователя из заявки
  const newUser = {
    id: generateId(),
    name: application.name,
    email: application.email,
    phone: application.phone,
    type: 'student', // По умолчанию ученик
    status: 'active',
    registrationDate: new Date().toISOString(),
    lastActivity: new Date().toISOString(),
    completedLessons: 0,
    subjects: [application.subject],
    location: application.additionalInfo || ''
  };

  users.push(newUser);

  // Обновляем статус заявки
  application.status = 'converted';
  application.convertedToUserId = newUser.id;
  application.updatedAt = new Date().toISOString();

  res.json({
    success: true,
    data: application,
    user: newUser
  });
});

// Получить статистику заявок
app.get('/api/applications/stats', (req, res) => {
  const total = applications.length;
  const newCount = applications.filter(app => app.status === 'new').length;
  const processingCount = applications.filter(app => app.status === 'processing').length;
  const contactedCount = applications.filter(app => app.status === 'contacted').length;
  const convertedCount = applications.filter(app => app.status === 'converted').length;
  const rejectedCount = applications.filter(app => app.status === 'rejected').length;
  const urgentCount = applications.filter(app => app.priority === 'urgent').length;
  
  // Заявки за текущий месяц
  const thisMonth = new Date().getMonth();
  const thisMonthCount = applications.filter(app => 
    new Date(app.createdAt).getMonth() === thisMonth
  ).length;

  const conversionRate = total > 0 ? (convertedCount / total) * 100 : 0;

  res.json({
    success: true,
    data: {
      total,
      new: newCount,
      processing: processingCount,
      contacted: contactedCount,
      converted: convertedCount,
      rejected: rejectedCount,
      urgent: urgentCount,
      thisMonth: thisMonthCount,
      conversionRate: Math.round(conversionRate * 100) / 100
    }
  });
});

// Получить срочные заявки
app.get('/api/applications/urgent', (req, res) => {
  const urgentApplications = applications.filter(app => 
    app.priority === 'urgent' && 
    app.status !== 'converted' && 
    app.status !== 'rejected'
  );

  res.json({
    success: true,
    data: urgentApplications
  });
});

// Экспорт заявок
app.get('/api/applications/export', (req, res) => {
  const { search, status, priority, source, subject } = req.query;
  
  let filteredApplications = [...applications];
  
  if (search) {
    filteredApplications = filteredApplications.filter(app => 
      app.name.toLowerCase().includes(search.toLowerCase()) ||
      app.email.toLowerCase().includes(search.toLowerCase())
    );
  }
  
  if (status && status !== 'all') {
    filteredApplications = filteredApplications.filter(app => app.status === status);
  }
  
  if (priority && priority !== 'all') {
    filteredApplications = filteredApplications.filter(app => app.priority === priority);
  }

  // Создаем CSV
  const csvHeader = 'ID,Имя,Email,Телефон,Предмет,Описание,Статус,Приоритет,Дата создания\n';
  const csvData = filteredApplications.map(app => 
    `${app.id},"${app.name}","${app.email}","${app.phone}","${app.subject}","${app.description}","${app.status}","${app.priority}","${app.createdAt}"`
  ).join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=applications.csv');
  res.send(csvHeader + csvData);
});

// Получить всех пользователей
app.get('/api/users', (req, res) => {
  const { search, type, status, page = 1, limit = 10 } = req.query;
  
  let filteredUsers = [...users];
  
  if (search) {
    filteredUsers = filteredUsers.filter(user => 
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase())
    );
  }
  
  if (type && type !== 'all') {
    filteredUsers = filteredUsers.filter(user => user.type === type);
  }
  
  if (status && status !== 'all') {
    filteredUsers = filteredUsers.filter(user => user.status === status);
  }
  
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + parseInt(limit);
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex);
  
  res.json({
    success: true,
    data: {
      data: paginatedUsers,
      total: filteredUsers.length,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(filteredUsers.length / limit)
    }
  });
});

// Создать пользователя
app.post('/api/users', (req, res) => {
  const newUser = {
    id: generateId(),
    ...req.body,
    registrationDate: new Date().toISOString(),
    lastActivity: new Date().toISOString(),
    completedLessons: 0
  };

  users.push(newUser);

  res.status(201).json({
    success: true,
    data: newUser
  });
});

// Получить все тикеты
app.get('/api/tickets', (req, res) => {
  const { search, status, priority, page = 1, limit = 10 } = req.query;
  
  let filteredTickets = [...tickets];
  
  if (search) {
    filteredTickets = filteredTickets.filter(ticket => 
      ticket.subject.toLowerCase().includes(search.toLowerCase()) ||
      ticket.description.toLowerCase().includes(search.toLowerCase())
    );
  }
  
  if (status && status !== 'all') {
    filteredTickets = filteredTickets.filter(ticket => ticket.status === status);
  }
  
  if (priority && priority !== 'all') {
    filteredTickets = filteredTickets.filter(ticket => ticket.priority === priority);
  }
  
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + parseInt(limit);
  const paginatedTickets = filteredTickets.slice(startIndex, endIndex);
  
  res.json({
    success: true,
    data: {
      data: paginatedTickets,
      total: filteredTickets.length,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(filteredTickets.length / limit)
    }
  });
});

// Создать тикет
app.post('/api/tickets', (req, res) => {
  const newTicket = {
    id: generateId(),
    ...req.body,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  tickets.push(newTicket);

  res.status(201).json({
    success: true,
    data: newTicket
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'API работает',
    timestamp: new Date().toISOString(),
    applications: applications.length,
    users: users.length,
    tickets: tickets.length
  });
});

// Обработка ошибок
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Внутренняя ошибка сервера'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Эндпоинт не найден'
  });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
  console.log(`API доступен по адресу: http://localhost:${PORT}/api`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
}); 