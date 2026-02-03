
const API_URL = 'http://localhost:3000/api';

const getHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token ? { 'x-auth-token': token } : {}),
    };
};

export const api = {
    get: async (endpoint: string) => {
        const res = await fetch(`${API_URL}${endpoint}`, {
            method: 'GET',
            headers: getHeaders()
        });
        if (!res.ok) {
            const text = await res.text();
            let msg = text;
            try {
                const json = JSON.parse(text);
                if (json.msg || json.message) msg = json.msg || json.message;
            } catch { }
            throw new Error(msg || 'API Error');
        }
        return res.json();
    },

    post: async (endpoint: string, data: any, customOptions: RequestInit = {}) => {
        const headers: any = getHeaders();
        let body;

        if (data instanceof FormData) {
            // CRITICAL: Type assertion to treat headers as a mutable object
            // The browser MUST set the Content-Type header for FormData, including the boundary.
            // If we set 'Content-Type': 'application/json' manually, the server fails to parse the multipart body.
            delete headers['Content-Type'];
            body = data;
        } else {
            body = JSON.stringify(data);
        }

        const res = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: { ...headers, ...(customOptions.headers || {}) },
            body
        });

        if (!res.ok) {
            const text = await res.text();
            let msg = text;
            try {
                const json = JSON.parse(text);
                if (json.msg || json.message) msg = json.msg || json.message;
            } catch { }
            throw new Error(msg || 'API Error');
        }
        return res.json();
    },

    put: async (endpoint: string, data: Record<string, unknown>) => {
        const res = await fetch(`${API_URL}${endpoint}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(data)
        });
        if (!res.ok) {
            const text = await res.text();
            let msg = text;
            try {
                const json = JSON.parse(text);
                if (json.msg || json.message) msg = json.msg || json.message;
            } catch { }
            throw new Error(msg || 'API Error');
        }
        return res.json();
    },

    delete: async (endpoint: string) => {
        const res = await fetch(`${API_URL}${endpoint}`, {
            method: 'DELETE',
            headers: getHeaders()
        });
        if (!res.ok) {
            const text = await res.text();
            let msg = text;
            try {
                const json = JSON.parse(text);
                if (json.msg || json.message) msg = json.msg || json.message;
            } catch { }
            throw new Error(msg || 'API Error');
        }
        return res.json();
    }
};
