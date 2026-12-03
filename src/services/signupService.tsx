export const fetchSignUp = async (name: string,email: string,password: string) => {
    const request_signup = await fetch(
        "http://localhost:5000/api/auth/signup",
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