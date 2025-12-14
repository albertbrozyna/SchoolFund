const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

let accessToken: string | null = localStorage.getItem('accessToken');

export function setAccessToken(token: string | null) {
    accessToken = token;
    if (token) {
        localStorage.setItem('accessToken', token);
    } else {
        localStorage.removeItem('accessToken');
    }
}

function getAuthHeader() {
    return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
}

export async function apiUpload<T>(path: string, formData: FormData): Promise<T> {
    const res = await fetch(`${API_URL}${path}`, {
        method: "POST",
        body: formData,
        headers: {
            ...getAuthHeader(),
        },
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(text || `Upload failed (${res.status})`);
    }

    return (await res.json()) as T;
}

export async function apiFetch<T = any>(
    path: string,
    options: RequestInit = {}
): Promise<T> {
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
    };

    if (accessToken) {
        (headers as any)['Authorization'] = `Bearer ${accessToken}`;
    }

    const res = await fetch(`${API_URL}${path}`, {
        ...options,
        headers,
    });

    if (!res.ok) {
        let message = res.statusText;
        try {
            const text = await res.text();
            if (text) message = text;
        } catch {}
        throw new Error(message || `HTTP ${res.status}`);
    }

    const contentType = res.headers.get("Content-Type") ?? "";

    if (res.status === 204 || contentType === "" || res.headers.get("Content-Length") === "0") {
        return null as T;
    }

    if (!contentType.includes("application/json")) {
        return null as T;
    }

    return (await res.json()) as T;
}

export const parents = {
    deposit: async (parentId: string, amount: number) => {
        return await apiFetch(`/api/parent/${parentId}/deposit`, {
            method: "POST",
            body: JSON.stringify({ amount }),
        });
    },

    withdraw: async (parentId: string, amount: number, iban?: string) => {
        return apiFetch(`/api/parent/${parentId}/withdraw`, {
            method: "POST",
            body: JSON.stringify({ amount, iban }),
        });
    },
};
