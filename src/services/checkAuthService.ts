import { apiFetch } from "./apiFetch";

export const checkAuth = async () => {
    const response = await apiFetch(
        "http://localhost:5000/api/auth/me"
    );

    return response.ok;
};