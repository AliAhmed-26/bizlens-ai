const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const logoutUser = async () => {
    const request = await fetch(
        `${API_BASE_URL}/api/auth/logout`,
        {
            method: "POST",
            credentials: "include",
        }
    );

    const response = await request.json();

    if (!request.ok) {
        throw new Error(response.message || "Logout failed");
    }

    return response;
};