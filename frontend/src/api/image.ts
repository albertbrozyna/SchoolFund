const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

export function resolveAvatarUrl(url: string | null | undefined): string {
    if (!url) return "";

    if (url.startsWith("http://") || url.startsWith("https://")) {
        return url;
    }

    if (url.startsWith("/uploads/")) {
        return `${API_URL}${url}`;
    }

    return url;
}
