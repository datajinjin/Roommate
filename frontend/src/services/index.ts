import axios from 'axios';

const api = axios.create({ baseURL: '/api/v1', withCredentials: true });

api.interceptors.request.use(cfg => {
  const t = localStorage.getItem('accessToken');
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

let refreshing = false;
let queue: {resolve:(v:string)=>void; reject:(e:any)=>void}[] = [];

api.interceptors.response.use(r => r, async err => {
  const orig = err.config;
  if (err.response?.status === 401 && !orig._retry) {
    if (refreshing) return new Promise((res, rej) => queue.push({resolve:res,reject:rej}))
      .then(t => { orig.headers.Authorization = `Bearer ${t}`; return api(orig); });
    orig._retry = true; refreshing = true;
    try {
      const { data } = await api.post('/auth/refresh');
      const t = data.data.accessToken;
      localStorage.setItem('accessToken', t);
      queue.forEach(q => q.resolve(t)); queue = [];
      orig.headers.Authorization = `Bearer ${t}`;
      return api(orig);
    } catch(e) {
      queue.forEach(q => q.reject(e)); queue = [];
      localStorage.removeItem('accessToken');
      window.location.href = '/login';
      return Promise.reject(e);
    } finally { refreshing = false; }
  }
  return Promise.reject(err);
});

export default api;

export const authService = {
  register: (d: {email:string;password:string;name:string}) => api.post('/auth/register', d),
  login:    (d: {email:string;password:string}) => api.post('/auth/login', d),
  logout:   () => api.post('/auth/logout'),
};

export const postService = {
  getAll:   (p?: any) => api.get('/posts', { params: p }),
  getOne:   (id: string) => api.get(`/posts/${id}`),
  create:   (d: any) => api.post('/posts', d),
  update:   (id: string, d: any) => api.patch(`/posts/${id}`, d),
  delete:   (id: string) => api.delete(`/posts/${id}`),
  close:    (id: string) => api.patch(`/posts/${id}/close`),
  apply:    (postId: string, msg?: string) => api.post(`/posts/${postId}/apply`, { message: msg }),
  getApps:  (postId: string) => api.get(`/posts/${postId}/applications`),
  getMatch: (id: string) => api.get(`/posts/${id}/match`),
};

export const userService = {
  getMe:       () => api.get('/users/me'),
  updateMe:    (d: any) => api.patch('/users/me', d),
  getMyPosts:  () => api.get('/users/me/posts'),
  getMyApps:   () => api.get('/users/me/applications'),
};

export const appService = {
  approve: (id: string) => api.patch(`/applications/${id}/approve`),
  reject:  (id: string) => api.patch(`/applications/${id}/reject`),
};

export const favoriteService = {
  toggle: (postId: string) => api.post(`/favorites/${postId}`),
  getMyFavorites: () => api.get('/favorites/me'),
  check: (postId: string) => api.get(`/favorites/check/${postId}`),
};

export const notificationService = {
  getAll: () => api.get('/notifications'),
  read: (id: string) => api.patch(`/notifications/${id}/read`),
  readAll: () => api.patch('/notifications/read-all'),
};

export const statsService = {
  getStats: () => api.get('/stats'),
};