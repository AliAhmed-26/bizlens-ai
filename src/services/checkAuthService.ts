export const checkAuth = async () => {
    const response = await fetch(
        "http://localhost:5000/api/auth/me",
        {
            credentials: "include"
        }
    );

    return response.ok;
};