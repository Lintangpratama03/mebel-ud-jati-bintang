const API_BASE_URL =
    (
        import.meta.env.VITE_API_URL || "https://api.tugas-akhir.my.id/api").replace(/\/$/, "") + "/api";

export const API_ORIGIN = API_BASE_URL.replace(/\/api$/, "");

export async function apiFetch(path, options = {}) {
    const token = localStorage.getItem("mebel_token");
    // Pastikan path tidak diawali slash ganda
    const cleanPath = path.replace(/^\//, "");
    const response = await fetch(`${API_BASE_URL}/${cleanPath}`, {
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(options.headers || {}),
        },
        ...options,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(data.message || "Terjadi kesalahan pada server.");
    }
    return data;
}

export async function apiForm(path, formData, options = {}) {
    const token = localStorage.getItem("mebel_token");
    const cleanPath = path.replace(/^\//, "");
    const response = await fetch(`${API_BASE_URL}/${cleanPath}`, {
        method: options.method || "POST",
        headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(options.headers || {}),
        },
        body: formData,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(data.message || "Terjadi kesalahan pada server.");
    }
    return data;
}

export function resolveMediaUrl(path) {
    if (!path) return "";
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    return `${API_ORIGIN}/${path.replace(/^\//, "")}`;
}