const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

let refreshPromise: Promise<boolean> | null = null;


// Refresh expired access token
const refreshAccessToken = async (): Promise<boolean> => {

    if (!refreshPromise) {
        refreshPromise = (async () => {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/api/auth/refresh`,
                    {
                        method: "POST",
                        credentials: "include"
                    }
                );

                return response.ok;

            } catch (error) {
                console.error("Refresh Token Error:", error);
                return false;
            }
        })();
    }

    try {
        return await refreshPromise;
    } finally {
        refreshPromise = null;
    }
};


// Reusable API fetch function
export const apiFetch = async (
    endpoint: string,
    options: RequestInit = {}
): Promise<Response> => {

    const url = `${API_BASE_URL}${endpoint}`;

    const requestOptions: RequestInit = {
        ...options,
        credentials: "include"
    };

    let response = await fetch(url, requestOptions);

    // Login 401 means invalid credentials, not expired session
    if (response.status !== 401 || endpoint === "/api/auth/login") {
        return response;
    }

    const isRefreshed = await refreshAccessToken();

    if (!isRefreshed) {
        if (
            typeof window !== "undefined" &&
            window.location.pathname !== "/login"
        ) {
            window.location.replace("/login");
        }

        return response;
    }

    response = await fetch(url, requestOptions);

    if (
        response.status === 401 &&
        typeof window !== "undefined" &&
        window.location.pathname !== "/login"
    ) {
        window.location.replace("/login");
    }

    return response;
};