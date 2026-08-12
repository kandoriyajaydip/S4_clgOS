import api from './api';

export const authService = {
    login: async (role, identifier, password) => {
        const response = await api.post('login/', { role, identifier, password });
        if (response.data.access) {
            localStorage.setItem('access_token', response.data.access);
        }
        return response.data;
    },
    register: async (userData) => {
        const response = await api.post('register/', userData);
        return response.data;
    },
    logout: async () => {
        await api.post('logout/');
        localStorage.removeItem('access_token');
    },
    getProfile: async () => {
        const response = await api.get('profile/');
        return response.data;
    },
    forgotPassword: async (email) => {
        const response = await api.post('forgot-password/', { email });
        if (response.data.reset_token) {
            localStorage.setItem('reset_token', response.data.reset_token);
        }
        return response.data;
    },
    verifyOtp: async (otp) => {
        const reset_token = localStorage.getItem('reset_token');
        const response = await api.post('verify-otp/', { otp, reset_token });
        return response.data;
    },
    resetPassword: async (password, confirm_password) => {
        const reset_token = localStorage.getItem('reset_token');
        const response = await api.post('reset-password/', { password, confirm_password, reset_token });
        if (response.data.success) {
            localStorage.removeItem('reset_token');
        }
        return response.data;
    }
};
