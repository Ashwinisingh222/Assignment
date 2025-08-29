import axios from 'axios';
import toast from 'react-hot-toast';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const { response } = error;
    
    if (response) {
      // Handle specific error cases
      switch (response.status) {
        case 401:
          // Unauthorized - clear token and redirect to login
          localStorage.removeItem('token');
          window.location.href = '/login';
          toast.error('Session expired. Please login again.');
          break;
          
        case 403:
          toast.error('Access denied. You do not have permission to perform this action.');
          break;
          
        case 404:
          toast.error('Resource not found.');
          break;
          
        case 422:
          // Validation errors
          const validationErrors = response.data.errors;
          if (validationErrors && Array.isArray(validationErrors)) {
            validationErrors.forEach(err => {
              toast.error(err.msg || 'Validation error');
            });
          } else {
            toast.error(response.data.message || 'Validation error');
          }
          break;
          
        case 500:
          toast.error('Server error. Please try again later.');
          break;
          
        default:
          toast.error(response.data.message || 'An error occurred');
      }
    } else {
      // Network error
      toast.error('Network error. Please check your connection.');
    }
    
    return Promise.reject(error);
  }
);

// API methods for different endpoints
export const authAPI = {
  login: (credentials) => api.post('/api/auth/login', credentials),
  register: (userData) => api.post('/api/auth/register', userData),
  logout: () => api.post('/api/auth/logout'),
  getCurrentUser: () => api.get('/api/auth/me'),
};

export const profileAPI = {
  createProfile: (profileData) => api.post('/api/profile', profileData),
  getProfile: () => api.get('/api/profile'),
  updateProfile: (profileData) => api.put('/api/profile', profileData),
  getProfileById: (id) => api.get(`/api/profile/${id}`),
  getJobSeekers: (params) => api.get('/api/profile/jobseekers', { params }),
};

export const jobsAPI = {
  getJobs: (params) => api.get('/api/jobs', { params }),
  getJob: (id) => api.get(`/api/jobs/${id}`),
  createJob: (jobData) => api.post('/api/jobs', jobData),
  updateJob: (id, jobData) => api.put(`/api/jobs/${id}`, jobData),
  deleteJob: (id) => api.delete(`/api/jobs/${id}`),
  updateJobStatus: (id, status) => api.patch(`/api/jobs/${id}/status`, { status }),
  getMyJobs: (params) => api.get('/api/jobs/employer/my-jobs', { params }),
};

export const applicationsAPI = {
  applyToJob: (applicationData) => api.post('/api/applications', applicationData),
  getMyApplications: (params) => api.get('/api/applications/jobseeker/my-applications', { params }),
  getEmployerApplications: (params) => api.get('/api/applications/employer/applications', { params }),
  getApplication: (id) => api.get(`/api/applications/${id}`),
  updateApplicationStatus: (id, statusData) => api.patch(`/api/applications/${id}/status`, statusData),
  addMessage: (id, message) => api.post(`/api/applications/${id}/message`, { message }),
  withdrawApplication: (id) => api.delete(`/api/applications/${id}`),
};

// File upload helper
export const uploadFile = async (file, type = 'resume') => {
  const formData = new FormData();
  formData.append(type, file);
  
  try {
    const response = await api.post('/api/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Search and filter helpers
export const searchJobs = (params) => {
  return api.get('/api/jobs', { params });
};

export const searchJobSeekers = (params) => {
  return api.get('/api/profile/jobseekers', { params });
};

// Dashboard data helpers
export const getDashboardStats = (role) => {
  if (role === 'jobseeker') {
    return api.get('/api/jobseeker/dashboard-stats');
  } else {
    return api.get('/api/employer/dashboard-stats');
  }
};

export default api;
