export const AUTH = 'http://localhost:8081/api';
export const COURSE = 'http://localhost:8082/api';
export const ENROLL = 'http://localhost:8083/api';

// One helper for every backend call. Throws an Error with the server's message.
export async function call(url, method = 'GET', body, token) {
  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: 'Bearer ' + token }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message || 'Request failed (' + res.status + ')');
  return data;
}
