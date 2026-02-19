// export const API_URL = 'http://172.20.10.2:8000/api';
// export const API_URL = 'https://itchy-areas-sit.loca.lt'; // Previous Tunnel
// export const API_URL = 'http://127.0.0.1:8000/api'; // Localhost
export const API_URL = 'http://127.0.0.1:8000/api';

export async function fetchApi(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('access_token');
  
  const isFormData = options.body instanceof FormData;
  
  const headers = {
    'Bypass-Tunnel-Reminder': 'true', // Needed for localtunnel
    ...(!isFormData && { 'Content-Type': 'application/json' }),
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  } as HeadersInit;

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Handle unauthorized - maybe try refresh token or logout
    // For now simple:
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }

  return response;
}
