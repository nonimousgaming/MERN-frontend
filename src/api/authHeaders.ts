const TOKEN_STORAGE_KEY = 'token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function getAuthHeaders(token?: string): Record<string, string> {
  const resolvedToken = token ?? getStoredToken();
  return resolvedToken ? { Authorization: `Bearer ${resolvedToken}` } : {};
}

export function buildHeaders(
  options: { token?: string; isJson?: boolean } = {}
): HeadersInit {
  return {
    ...(options.isJson ? { 'Content-Type': 'application/json' } : {}),
    ...getAuthHeaders(options.token),
  };
}