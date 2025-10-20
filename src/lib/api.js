
const API_URL = 'http://localhost:3000';

// helper util: decode JWT payload safely
function decodeJwt(token) {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch {
    return null;
  }
}

//  Auth endpoints 
export async function login(email, password) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Login failed' }));
    throw new Error(err.message || 'Login failed');
  }

  const data = await res.json();
  // save tokens + user payload
  localStorage.setItem('accessToken', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);
   const payload = JSON.parse(atob(data.accessToken.split('.')[1]));
  if (payload) localStorage.setItem('user', JSON.stringify(payload));
  return data;
}

export async function register(email, password) {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Registration failed' }));
    throw new Error(err.message || 'Registration failed');
  }
  return res.json();
}

// refresh endpoint wrapper
export async function refreshToken(userId, refreshToken) {
  const res = await fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, refreshToken }),
  });

  if (!res.ok) {
    // bubble up the HTTP error
    const err = await res.json().catch(() => ({ message: 'Failed to refresh token' }));
    throw new Error(err.message || 'Failed to refresh token');
  }
  return res.json(); 
}

// Fetch with auth and automatic refresh 
async function tryRefreshAndRetry(originalUrl, originalOptions) {
  const refreshTok = localStorage.getItem('refreshToken');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  if (!refreshTok || !user) {
    throw new Error('No refresh token or user - please login again');
  }

  // call refresh endpoint
  const refreshed = await refreshToken(user.sub ?? user.userId ?? user.id, refreshTok);
  // update accessToken in storage
  if (refreshed.accessToken) {
    localStorage.setItem('accessToken', refreshed.accessToken);
    const payload = decodeJwt(refreshed.accessToken);
    if (payload) localStorage.setItem('user', JSON.stringify(payload));
  } else {
    throw new Error('Refresh failed: no accessToken returned');
  }

  // retry original request with new token
  const newToken = localStorage.getItem('accessToken');
  const retryOptions = {
    ...originalOptions,
    headers: {
      ...(originalOptions.headers || {}),
      Authorization: `Bearer ${newToken}`,
    },
  };
  return fetch(originalUrl, retryOptions);
}

export async function fetchWithAuth(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_URL}${endpoint}`;
  const token = localStorage.getItem('accessToken');

  const fetchOptions = {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: token ? `Bearer ${token}` : '',
      'Content-Type': options.body ? 'application/json' : (options.headers && options.headers['Content-Type']) || undefined,
    },
  };

  let res = await fetch(url, fetchOptions);

  if (res.status === 401) {
    // try refresh and retry once
    try {
      res = await tryRefreshAndRetry(url, options);
    } catch (err) {
      // refresh failed -> clear local storage and redirect to login (caller can handle too)
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      throw err;
    }
  }

  return res;
}

//  Article helpers using fetchWithAuth 
export async function fetchArticles() {
  const res = await fetchWithAuth('/articles');
  if (!res.ok) {
    // for convenience return [] on failure to fetch articles (you can change)
    return [];
  }
  return res.json();
}

export async function createArticle(token, data) {
  const res = await fetch(`${API_URL}/articles`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create article');
  return res.json();
}


export async function updateArticle(id, data) {
  const res = await fetchWithAuth(`/articles/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) throw new Error('Failed to update article');
  return res.json();
}


export async function getArticleById(id) {
  const res = await fetchWithAuth(`/articles/${id}`);
  if (!res.ok) throw new Error('Failed to fetch article');
  return res.json();
}

export async function deleteArticle(id) {
  const res = await fetchWithAuth(`/articles/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete article');
  return res.json();
}
