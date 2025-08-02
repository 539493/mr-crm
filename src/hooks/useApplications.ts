import { useState, useEffect, useCallback } from 'react';
import { ApplicationService, Application, ApplicationFilters } from '../services/applicationService';

interface UseApplicationsOptions {
  search?: string;
  status?: 'all' | 'new' | 'processing' | 'contacted' | 'converted' | 'rejected';
  priority?: 'all' | 'low' | 'medium' | 'high' | 'urgent';
  source?: string;
  subject?: string;
  page?: number;
  limit?: number;
}

interface UseApplicationsReturn {
  applications: Application[];
  loading: boolean;
  error: string | null;
  total: number;
  currentPage: number;
  totalPages: number;
  refetch: () => void;
  updateFilters: (filters: Partial<UseApplicationsOptions>) => void;
  createApplication: (data: any) => Promise<void>;
  updateApplication: (id: string, data: Partial<Application>) => Promise<void>;
  deleteApplication: (id: string) => Promise<void>;
  updateStatus: (id: string, status: Application['status']) => Promise<void>;
  assignApplication: (id: string, assignedTo: string) => Promise<void>;
  addNote: (id: string, note: string) => Promise<void>;
  convertToUser: (id: string, userData: any) => Promise<void>;
}

export const useApplications = (initialFilters: UseApplicationsOptions = {}): UseApplicationsReturn => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState<UseApplicationsOptions>({
    page: 1,
    limit: 10,
    ...initialFilters
  });

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await ApplicationService.getApplications(filters);
      
      if (response.success) {
        setApplications(response.data.data);
        setTotal(response.data.total);
        setCurrentPage(response.data.page);
        setTotalPages(response.data.totalPages);
      } else {
        setError(response.message || 'Ошибка при загрузке заявок');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка при загрузке заявок');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const updateFilters = useCallback((newFilters: Partial<UseApplicationsOptions>) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters,
      page: newFilters.page || 1 // Сброс на первую страницу при изменении фильтров
    }));
  }, []);

  const refetch = useCallback(() => {
    fetchApplications();
  }, [fetchApplications]);

  const createApplication = useCallback(async (data: any) => {
    try {
      const response = await ApplicationService.createApplication(data);
      if (response.success) {
        await refetch(); // Обновляем список после создания
      } else {
        throw new Error(response.message || 'Ошибка при создании заявки');
      }
    } catch (err) {
      throw err;
    }
  }, [refetch]);

  const updateApplication = useCallback(async (id: string, data: Partial<Application>) => {
    try {
      const response = await ApplicationService.updateApplication(id, data);
      if (response.success) {
        setApplications(prev => 
          prev.map(app => app.id === id ? { ...app, ...response.data } : app)
        );
      } else {
        throw new Error(response.message || 'Ошибка при обновлении заявки');
      }
    } catch (err) {
      throw err;
    }
  }, []);

  const deleteApplication = useCallback(async (id: string) => {
    try {
      const response = await ApplicationService.deleteApplication(id);
      if (response.success) {
        setApplications(prev => prev.filter(app => app.id !== id));
        setTotal(prev => prev - 1);
      } else {
        throw new Error(response.message || 'Ошибка при удалении заявки');
      }
    } catch (err) {
      throw err;
    }
  }, []);

  const updateStatus = useCallback(async (id: string, status: Application['status']) => {
    try {
      const response = await ApplicationService.updateApplicationStatus(id, status);
      if (response.success) {
        setApplications(prev => 
          prev.map(app => app.id === id ? { ...app, status } : app)
        );
      } else {
        throw new Error(response.message || 'Ошибка при обновлении статуса');
      }
    } catch (err) {
      throw err;
    }
  }, []);

  const assignApplication = useCallback(async (id: string, assignedTo: string) => {
    try {
      const response = await ApplicationService.assignApplication(id, assignedTo);
      if (response.success) {
        setApplications(prev => 
          prev.map(app => app.id === id ? { ...app, assignedTo } : app)
        );
      } else {
        throw new Error(response.message || 'Ошибка при назначении заявки');
      }
    } catch (err) {
      throw err;
    }
  }, []);

  const addNote = useCallback(async (id: string, note: string) => {
    try {
      const response = await ApplicationService.addNote(id, note);
      if (response.success) {
        setApplications(prev => 
          prev.map(app => app.id === id ? { ...app, notes: note } : app)
        );
      } else {
        throw new Error(response.message || 'Ошибка при добавлении заметки');
      }
    } catch (err) {
      throw err;
    }
  }, []);

  const convertToUser = useCallback(async (id: string, userData: any) => {
    try {
      const response = await ApplicationService.convertToUser(id, userData);
      if (response.success) {
        setApplications(prev => 
          prev.map(app => app.id === id ? { ...app, status: 'converted', convertedToUserId: userData.id } : app)
        );
      } else {
        throw new Error(response.message || 'Ошибка при конвертации заявки');
      }
    } catch (err) {
      throw err;
    }
  }, []);

  return {
    applications,
    loading,
    error,
    total,
    currentPage,
    totalPages,
    refetch,
    updateFilters,
    createApplication,
    updateApplication,
    deleteApplication,
    updateStatus,
    assignApplication,
    addNote,
    convertToUser
  };
}; 