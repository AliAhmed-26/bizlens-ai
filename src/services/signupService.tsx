const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const fetchSignUp = async (
    name: string,
    email: string,
    password: string
) => {
    const request_signup = await fetch(
        `${API_BASE_URL}/api/auth/signup`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                name,
                email,
                password
            })
        }
    );

    const response_signup = await request_signup.json();

    if (!request_signup.ok) {
        throw new Error(
            response_signup.message ?? "Signup failed"
        );
    }

    return response_signup;
};