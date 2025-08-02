import { apiService, ApiResponse, PaginatedResponse } from './api';

export interface Application {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  description: string;
  preferredTime?: string;
  budget?: string;
  urgency: 'low' | 'medium' | 'high' | 'urgent';
  source: string;
  additionalInfo?: string;
  status: 'new' | 'processing' | 'contacted' | 'converted' | 'rejected';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
  createdAt: string;
  updatedAt: string;
  assignedTo?: string;
  notes?: string;
  convertedToUserId?: string;
}

export interface ApplicationFilters {
  search?: string;
  status?: 'all' | 'new' | 'processing' | 'contacted' | 'converted' | 'rejected';
  priority?: 'all' | 'low' | 'medium' | 'high' | 'urgent';
  source?: string;
  subject?: string;
  page?: number;
  limit?: number;
}

export class ApplicationService {
  // Получить список заявок с фильтрами
  static async getApplications(filters: ApplicationFilters = {}): Promise<ApiResponse<PaginatedResponse<Application>>> {
    const params = new URLSearchParams();
    
    if (filters.search) params.append('search', filters.search);
    if (filters.status && filters.status !== 'all') params.append('status', filters.status);
    if (filters.priority && filters.priority !== 'all') params.append('priority', filters.priority);
    if (filters.source) params.append('source', filters.source);
    if (filters.subject) params.append('subject', filters.subject);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());

    const queryString = params.toString();
    const endpoint = `/applications${queryString ? `?${queryString}` : ''}`;
    
    return apiService.get<PaginatedResponse<Application>>(endpoint);
  }

  // Получить заявку по ID
  static async getApplicationById(id: string): Promise<ApiResponse<Application>> {
    return apiService.get<Application>(`/applications/${id}`);
  }

  // Создать новую заявку
  static async createApplication(applicationData: Omit<Application, 'id' | 'status' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Application>> {
    return apiService.post<Application>('/applications', applicationData);
  }

  // Обновить заявку
  static async updateApplication(id: string, applicationData: Partial<Application>): Promise<ApiResponse<Application>> {
    return apiService.put<Application>(`/applications/${id}`, applicationData);
  }

  // Удалить заявку
  static async deleteApplication(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(`/applications/${id}`);
  }

  // Изменить статус заявки
  static async updateApplicationStatus(id: string, status: Application['status']): Promise<ApiResponse<Application>> {
    return apiService.put<Application>(`/applications/${id}/status`, { status });
  }

  // Назначить заявку менеджеру
  static async assignApplication(id: string, assignedTo: string): Promise<ApiResponse<Application>> {
    return apiService.put<Application>(`/applications/${id}/assign`, { assignedTo });
  }

  // Добавить заметку к заявке
  static async addNote(id: string, note: string): Promise<ApiResponse<Application>> {
    return apiService.put<Application>(`/applications/${id}/notes`, { note });
  }

  // Конвертировать заявку в пользователя
  static async convertToUser(id: string, userData: any): Promise<ApiResponse<Application>> {
    return apiService.put<Application>(`/applications/${id}/convert`, userData);
  }

  // Получить статистику заявок
  static async getApplicationStats(): Promise<ApiResponse<{
    total: number;
    new: number;
    processing: number;
    contacted: number;
    converted: number;
    rejected: number;
    urgent: number;
    thisMonth: number;
    conversionRate: number;
  }>> {
    return apiService.get('/applications/stats');
  }

  // Получить заявки по приоритету
  static async getUrgentApplications(): Promise<ApiResponse<Application[]>> {
    return apiService.get<Application[]>('/applications/urgent');
  }

  // Экспорт заявок
  static async exportApplications(filters: ApplicationFilters = {}): Promise<ApiResponse<Blob>> {
    const params = new URLSearchParams();
    
    if (filters.search) params.append('search', filters.search);
    if (filters.status && filters.status !== 'all') params.append('status', filters.status);
    if (filters.priority && filters.priority !== 'all') params.append('priority', filters.priority);
    if (filters.source) params.append('source', filters.source);
    if (filters.subject) params.append('subject', filters.subject);

    const queryString = params.toString();
    const endpoint = `/applications/export${queryString ? `?${queryString}` : ''}`;
    
    return apiService.get<Blob>(endpoint);
  }
} 