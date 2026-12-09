import { apiFetch } from "./apiFetch";

export const checkAuth = async () => {
    const response = await apiFetch(
        "/api/auth/me"
    );

    return response.ok;
};