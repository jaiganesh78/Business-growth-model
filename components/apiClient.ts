'use client';

type ApiResponse<T = any> = {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    message: string;
    code?: string;
    details?: any;
  };
};

class ApiClient {
  private isRefreshing = false;
  private refreshSubscribers: ((token: string) => void)[] = [];

  private getAccessToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('accessToken');
    }
    return null;
  }

  private setAccessToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('accessToken', token);
    }
  }

  private clearAuthData(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
    }
  }

  private subscribeTokenRefresh(cb: (token: string) => void) {
    this.refreshSubscribers.push(cb);
  }

  private onRefreshed(token: string) {
    this.refreshSubscribers.forEach((cb) => cb(token));
    this.refreshSubscribers = [];
  }

  private async refreshAccessToken(): Promise<string | null> {
    if (this.isRefreshing) {
      return new Promise((resolve) => {
        this.subscribeTokenRefresh((token) => {
          resolve(token);
        });
      });
    }

    this.isRefreshing = true;

    try {
      // Calls refresh endpoint (sends httpOnly refreshToken cookie automatically)
      const res = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data?.accessToken) {
          const newToken = json.data.accessToken;
          this.setAccessToken(newToken);
          this.onRefreshed(newToken);
          return newToken;
        }
      }

      // If refresh fails, clear session and force login redirect
      this.clearAuthData();
      if (typeof window !== 'undefined') {
        const publicPaths = ['/login', '/register', '/forgot-password', '/reset-password', '/verify-email'];
        if (!publicPaths.includes(window.location.pathname)) {
          window.location.href = '/login';
        }
      }
      return null;
    } catch (err) {
      this.clearAuthData();
      if (typeof window !== 'undefined') {
        const publicPaths = ['/login', '/register', '/forgot-password', '/reset-password', '/verify-email'];
        if (!publicPaths.includes(window.location.pathname)) {
          window.location.href = '/login';
        }
      }
      return null;
    } finally {
      this.isRefreshing = false;
    }
  }

  private async request<T = any>(
    path: string,
    options: RequestInit = {},
    retries = 3
  ): Promise<ApiResponse<T>> {
    const url = path.startsWith('/api') ? path : `/api/${path.replace(/^\//, '')}`;
    const token = this.getAccessToken();

    const headers = new Headers(options.headers || {});
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    const config: RequestInit = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(url, config);

      if (response.status === 401) {
        // Attempt Token Refresh
        const newToken = await this.refreshAccessToken();
        if (newToken) {
          // Retry the request exactly once with the new token
          headers.set('Authorization', `Bearer ${newToken}`);
          const retryResponse = await fetch(url, { ...options, headers });
          return this.parseResponse<T>(retryResponse);
        }
      }

      if (!response.ok && retries > 0 && response.status >= 500) {
        // Simple automatic retry for network/server timeout anomalies
        await new Promise((r) => setTimeout(r, 1000));
        return this.request<T>(path, options, retries - 1);
      }

      return this.parseResponse<T>(response);
    } catch (error: any) {
      if (retries > 0) {
        await new Promise((r) => setTimeout(r, 1000));
        return this.request<T>(path, options, retries - 1);
      }
      return {
        success: false,
        error: {
          message: error.message || 'Network communication failure occurred.',
          code: 'NETWORK_ERROR',
        },
      };
    }
  }

  private async parseResponse<T>(response: Response): Promise<ApiResponse<T>> {
    try {
      const data = await response.json();
      return data;
    } catch (e) {
      if (response.ok) {
        return { success: true } as ApiResponse<T>;
      }
      return {
        success: false,
        error: {
          message: `Request failed with status code ${response.status}`,
          code: `HTTP_${response.status}`,
        },
      };
    }
  }

  async get<T = any>(path: string, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>(path, { ...options, method: 'GET' });
  }

  async post<T = any>(path: string, body?: any, options?: RequestInit): Promise<ApiResponse<T>> {
    const config: RequestInit = {
      ...options,
      method: 'POST',
    };
    if (body !== undefined) {
      config.body = body instanceof FormData ? body : JSON.stringify(body);
    }
    return this.request<T>(path, config);
  }

  async put<T = any>(path: string, body?: any, options?: RequestInit): Promise<ApiResponse<T>> {
    const config: RequestInit = {
      ...options,
      method: 'PUT',
    };
    if (body !== undefined) {
      config.body = body instanceof FormData ? body : JSON.stringify(body);
    }
    return this.request<T>(path, config);
  }

  async delete<T = any>(path: string, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>(path, { ...options, method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();
