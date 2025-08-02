import React, { useState } from 'react';
import { Search, Filter, Plus, Clock, AlertTriangle, CheckCircle, User, Phone, Mail, Calendar, MapPin, MessageSquare, BookOpen } from 'lucide-react';
import { useApplications } from '../hooks/useApplications';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';
import ApplicationModal from './ApplicationModal';

interface ApplicationsProps {
  onViewProfile: (userId: string) => void;
}

const Applications: React.FC<ApplicationsProps> = ({ onViewProfile }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'new' | 'processing' | 'contacted' | 'converted' | 'rejected'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'low' | 'medium' | 'high' | 'urgent'>('all');
  const [showApplicationModal, setShowApplicationModal] = useState(false);

  const { 
    applications, 
    loading, 
    error, 
    total, 
    currentPage, 
    totalPages, 
    refetch, 
    updateFilters,
    createApplication,
    updateStatus,
    assignApplication
  } = useApplications({
    search: searchTerm,
    status: statusFilter,
    priority: priorityFilter,
    limit: 10
  });

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    updateFilters({ search: value, page: 1 });
  };

  const handleStatusFilter = (status: 'all' | 'new' | 'processing' | 'contacted' | 'converted' | 'rejected') => {
    setStatusFilter(status);
    updateFilters({ status, page: 1 });
  };

  const handlePriorityFilter = (priority: 'all' | 'low' | 'medium' | 'high' | 'urgent') => {
    setPriorityFilter(priority);
    updateFilters({ priority, page: 1 });
  };

  const handlePageChange = (page: number) => {
    updateFilters({ page });
  };

  const handleApplicationSuccess = () => {
    refetch();
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      new: 'bg-blue-100 text-blue-800',
      processing: 'bg-yellow-100 text-yellow-800',
      contacted: 'bg-purple-100 text-purple-800',
      converted: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    const labels = {
      new: 'Новая',
      processing: 'В обработке',
      contacted: 'Связались',
      converted: 'Конвертирована',
      rejected: 'Отклонена'
    };
    
    return {
      style: styles[status as keyof typeof styles],
      label: labels[status as keyof typeof labels]
    };
  };

  const getPriorityBadge = (priority: string) => {
    const styles = {
      low: 'bg-blue-100 text-blue-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-orange-100 text-orange-800',
      urgent: 'bg-red-100 text-red-800'
    };
    const labels = {
      low: 'Низкий',
      medium: 'Средний',
      high: 'Высокий',
      urgent: 'Срочный'
    };
    
    return {
      style: styles[priority as keyof typeof styles],
      label: labels[priority as keyof typeof labels]
    };
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'high':
        return <AlertTriangle className="w-4 h-4 text-orange-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await updateStatus(id, newStatus as any);
    } catch (error) {
      console.error('Ошибка при изменении статуса:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Заявки клиентов</h1>
        <button 
          onClick={() => setShowApplicationModal(true)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          Принять заявку
        </button>
      </div>

      {/* Поиск и фильтры */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Поиск по имени, email или описанию..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => handleStatusFilter(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">Все статусы</option>
            <option value="new">Новые</option>
            <option value="processing">В обработке</option>
            <option value="contacted">Связались</option>
            <option value="converted">Конвертированные</option>
            <option value="rejected">Отклоненные</option>
          </select>
          
          <select
            value={priorityFilter}
            onChange={(e) => handlePriorityFilter(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">Все приоритеты</option>
            <option value="urgent">Срочные</option>
            <option value="high">Высокие</option>
            <option value="medium">Средние</option>
            <option value="low">Низкие</option>
          </select>
        </div>
      </div>

      {/* Состояние загрузки */}
      {loading && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <LoadingSpinner size="lg" className="mx-auto mb-4" />
          <p className="text-gray-500">Загрузка заявок...</p>
        </div>
      )}

      {/* Состояние ошибки */}
      {error && !loading && (
        <ErrorMessage message={error} onRetry={refetch} />
      )}

      {/* Список заявок */}
      {!loading && !error && (
        <div className="space-y-4">
        {applications.map((application) => {
          const statusBadge = getStatusBadge(application.status);
          const priorityBadge = getPriorityBadge(application.priority);
          
          return (
            <div key={application.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start space-x-4 flex-1">
                  <div className="flex items-center space-x-2">
                    {getPriorityIcon(application.priority)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{application.name}</h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusBadge.style}`}>
                        {statusBadge.label}
                      </span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${priorityBadge.style}`}>
                        {priorityBadge.label}
                      </span>
                    </div>
                    
                    <p className="text-gray-600 mb-3 line-clamp-2">{application.description}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-500">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <Mail className="w-4 h-4" />
                          <span>{application.email}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Phone className="w-4 h-4" />
                          <span>{application.phone}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <BookOpen className="w-4 h-4" />
                          <span>Предмет: {application.subject}</span>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4" />
                          <span>Создана: {new Date(application.createdAt).toLocaleDateString('ru-RU')}</span>
                        </div>
                        {application.preferredTime && (
                          <div className="flex items-center space-x-2">
                            <Clock className="w-4 h-4" />
                            <span>Время: {application.preferredTime}</span>
                          </div>
                        )}
                        {application.budget && (
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">Бюджет: {application.budget}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col items-end space-y-2">
                  <div className="flex items-center space-x-2">
                    <select
                      value={application.status}
                      onChange={(e) => handleStatusChange(application.id, e.target.value)}
                      className="px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="new">Новая</option>
                      <option value="processing">В обработке</option>
                      <option value="contacted">Связались</option>
                      <option value="converted">Конвертирована</option>
                      <option value="rejected">Отклонена</option>
                    </select>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button className="px-3 py-1 text-sm text-blue-600 hover:text-blue-800 font-medium">
                      Открыть
                    </button>
                    {application.status === 'new' && (
                      <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700">
                        Взять в работу
                      </button>
                    )}
                    {application.status === 'processing' && (
                      <button className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700">
                        Связаться
                      </button>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Дополнительная информация */}
              {(application.additionalInfo || application.notes) && (
                <div className="border-t border-gray-200 pt-4 mt-4">
                  {application.additionalInfo && (
                    <div className="mb-2">
                      <span className="text-sm font-medium text-gray-700">Дополнительная информация:</span>
                      <p className="text-sm text-gray-600 mt-1">{application.additionalInfo}</p>
                    </div>
                  )}
                  {application.notes && (
                    <div>
                      <span className="text-sm font-medium text-gray-700">Заметки:</span>
                      <p className="text-sm text-gray-600 mt-1">{application.notes}</p>
                    </div>
                  )}
                </div>
              )}
              
              {/* Срочные заявки */}
              {application.priority === 'urgent' && application.status !== 'converted' && application.status !== 'rejected' && (
                <div className="border-t border-gray-200 pt-4 mt-4">
                  <div className="flex items-center text-sm text-red-600">
                    <AlertTriangle className="w-4 h-4 mr-1" />
                    <span>Срочная заявка - требует немедленного внимания</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      )}

      {!loading && !error && applications.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <p className="text-gray-500">Заявки не найдены</p>
        </div>
      )}

      {/* Статистика по заявкам */}
      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Всего заявок</p>
              <p className="text-2xl font-bold text-gray-900">{total}</p>
            </div>
            <div className="p-2 bg-blue-100 rounded-lg">
              <MessageSquare className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Новые</p>
              <p className="text-2xl font-bold text-blue-600">
                {applications.filter(a => a.status === 'new').length}
              </p>
            </div>
            <div className="p-2 bg-blue-100 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">В обработке</p>
              <p className="text-2xl font-bold text-yellow-600">
                {applications.filter(a => a.status === 'processing').length}
              </p>
            </div>
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Конвертированные</p>
              <p className="text-2xl font-bold text-green-600">
                {applications.filter(a => a.status === 'converted').length}
              </p>
            </div>
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Пагинация */}
      {!loading && !error && applications.length > 0 && (
        <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-700">
            Показано {applications.length} из {total} заявок
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <button 
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Предыдущая
          </button>
          
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            const page = i + 1;
            return (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`px-3 py-1 text-sm rounded ${
                  currentPage === page
                    ? 'bg-blue-600 text-white'
                    : 'border border-gray-300 hover:bg-gray-50'
                }`}
              >
                {page}
              </button>
            );
          })}
          
          <button 
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Следующая
          </button>
        </div>
      </div>
      )}

      {/* Модальное окно приема заявки */}
      <ApplicationModal
        isOpen={showApplicationModal}
        onClose={() => setShowApplicationModal(false)}
        onSuccess={handleApplicationSuccess}
      />
    </div>
  );
};

export default Applications; 