const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

export class ApiError extends Error {
  constructor(message: string, public status: number, public fields?: Record<string, string[]>) {
    super(message);
  }
}

function xsrf(): string {
  const m = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : '';
}

export async function api<T = unknown>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const method = init.method ?? 'GET';

  // Sanctum SPA: ขอ CSRF cookie ก่อนส่งคำขอที่เปลี่ยนข้อมูล
  if (method !== 'GET' && !xsrf()) {
    await fetch(`${BASE}/sanctum/csrf-cookie`, { credentials: 'include' });
  }

  const res = await fetch(`${BASE}/api${path}`, {
    method,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(method !== 'GET' ? { 'X-XSRF-TOKEN': xsrf() } : {}),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });

  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    const fields = data?.errors as Record<string, string[]> | undefined;
    const first = fields ? Object.values(fields)[0]?.[0] : undefined;
    throw new ApiError(first ?? data?.message ?? 'เกิดข้อผิดพลาด', res.status, fields);
  }
  return data as T;
}
