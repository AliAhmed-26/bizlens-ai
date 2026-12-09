let refreshPromise: Promise<boolean> | null = null;

// Refresh expired access token
const refreshAccessToken = async (): Promise<boolean> => {

    if (!refreshPromise) {
        refreshPromise = (async () => {
            try {
                const response = await fetch(
                    "http://localhost:5000/api/auth/refresh",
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
    url: string,
    options: RequestInit = {}
): Promise<Response> => {

    const requestOptions: RequestInit = {
        ...options,
        credentials: "include"
    };

    // First API request
    let response = await fetch(url, requestOptions);

    // If response is not 401, return response
    if (response.status !== 401) {
        return response;
    }

    // Try refreshing access token
    const isRefreshed = await refreshAccessToken();

    // If refresh fails, redirect to login
    if (!isRefreshed) {

        if (
            typeof window !== "undefined" &&
            window.location.pathname !== "/login"
        ) {
            window.location.replace("/login");
        }

        return response;
    }


    // Retry original API request
    response = await fetch(url, requestOptions);

    // If retry also fails, redirect to login
    if (response.status === 401) {

        if (
            typeof window !== "undefined" &&
            window.location.pathname !== "/login"
        ) {
            window.location.replace("/login");
        }
    }

    return response;
};