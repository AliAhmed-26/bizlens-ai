import { apiFetch } from "./apiFetch";

export const fetchchatWithAi = async (message: string) => {

    const response = await apiFetch(
        "/api/ask_bizlens/chat",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                message: message
            })
        }
    );

    return await response.json();
};