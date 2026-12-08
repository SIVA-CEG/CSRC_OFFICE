import axios from 'axios';

// Change the port to your CSRC_OFFICE backend port (PORT in backend/.env)
const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/training-office';

const api = axios.create({ baseURL: BASE });

api.interceptors.request.use((c) => {
  const t = localStorage.getItem('trg_office_token');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

api.interceptors.response.use((r) => r, (e) => {
  if (e.response?.status === 401 && !location.pathname.startsWith('/training-login')) {
    localStorage.removeItem('trg_office_token');
    location.href = '/training-login';
  }
  return Promise.reject(e);
});

export const errMsg = (e) => e.response?.data?.message || 'Something went wrong';

export async function download(path, filename) {
  const r = await api.get(path, { responseType: 'blob' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(r.data);
  a.download = filename;
  a.click();
}

export default api;