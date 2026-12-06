export const logoutUser = async () => {
    const request = await fetch("http://localhost:5000/api/auth/logout", {
        method: "POST",
        credentials: "include",
    });

    const response = await request.json();

    if (!request.ok) {
        throw new Error(response.message || "Logout failed");
    }

    return response;
};