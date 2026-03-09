import axios from 'axios';

const API = axios.create({
    baseURL: '/api',
});

// Axios interceptor for JWT
API.interceptors.request.use((req) => {
    const token = localStorage.getItem('token');
    if (token) {
        req.headers.Authorization = `Bearer ${token}`;
    }
    return req;
});

// =======================
// AUTH API
// =======================
export const login = async (formData) => {
    const { data } = await API.post('/auth/login', formData);
    return data;
};

export const register = async (formData) => {
    const { data } = await API.post('/auth/register', formData);
    return data;
};

export const getMe = async () => {
    const { data } = await API.get('/auth/me');
    return data;
};

// =======================
// TASKS API
// =======================
export const fetchTasks = async (filter) => {
    let url = '/tasks';
    if (filter === 'completed') {
        url += '?completed=true';
    } else if (filter === 'pending') {
        url += '?completed=false';
    }
    const { data } = await API.get(url);
    return data;
};

export const createTask = async (taskData) => {
    const { data } = await API.post('/tasks', taskData);
    return data;
};

export const updateTask = async (id, updateData) => {
    const { data } = await API.put(`/tasks/${id}`, updateData);
    return data;
};

export const deleteTask = async (id) => {
    const { data } = await API.delete(`/tasks/${id}`);
    return data;
};
