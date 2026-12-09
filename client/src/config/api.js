import axios from 'axios';

const API_URL = 'https://bharat-swaraj.onrender.com';

// Login token saved by the Login page / Google login
export const getAuthToken = () => localStorage.getItem('token');

// Headers to add to fetch() calls that need login
export const authHeaders = () => {
    const token = getAuthToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
};

// Clears a login the server no longer accepts and sends the user to the login page
export const handleExpiredSession = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('storage'));
    if (window.location.pathname !== '/login') {
        window.location.href = '/login?error=' + encodeURIComponent('Session expired, please login again');
    }
};

// Send the login token with every axios request to our own API (never to other sites)
axios.interceptors.request.use((config) => {
    const token = getAuthToken();
    if (token && config.url?.startsWith(API_URL)) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

axios.interceptors.response.use(
    (response) => response,
    (error) => {
        const isOurApi = error.config?.url?.startsWith(API_URL);
        const isLoginRequest = error.config?.url?.includes('/api/auth/');
        if (isOurApi && !isLoginRequest && error.response?.status === 401 && getAuthToken()) {
            handleExpiredSession();
        }
        return Promise.reject(error);
    }
);

export default API_URL;
