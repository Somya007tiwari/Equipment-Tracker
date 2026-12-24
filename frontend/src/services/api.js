const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');
const TOKEN_KEY = 'eyerov_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function wakeUpServer() {
  fetch(`${API_BASE_URL}/api/health`).catch(() => {});
}

async function request(endpoint, options = {}) {
  const headers = { ...(options.headers || {}) };

  if (options.body) {
    headers['Content-Type'] = 'application/json';
  }

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (attempt === 0 && (response.status === 502 || response.status === 503)) {
        await new Promise((resolve) => setTimeout(resolve, 3000));
        continue;
      }
      break;
    } catch {
      if (attempt === 1) {
        throw new Error(
          'Unable to reach the server. If it is waking up, please wait a few seconds and try again.'
        );
      }
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || 'Something went wrong');
    error.status = response.status;
    throw error;
  }

  return data;
}

export const authApi = {
  register(payload) {
    return request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  login(payload) {
    return request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  getMe() {
    return request('/api/auth/me');
  },
};

export const equipmentApi = {
  getAll() {
    return request('/api/equipment');
  },
  create(payload) {
    return request('/api/equipment', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  update(id, payload) {
    return request(`/api/equipment/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  updateStatus(id, status) {
    return request(`/api/equipment/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
  remove(id) {
    return request(`/api/equipment/${id}`, {
      method: 'DELETE',
    });
  },
};
