import { Response, Request } from "express";
import { AuthRequest } from "../config/authMiddleware.js";
export const getChatWithAi = async (req: AuthRequest, res: Response) => {
    const { message } = req.body
    const business_id  = req.user?.business_id

    console.log("business_id: ",business_id)
    console.log("message: ",message)
    if (!message || typeof message !== "string" || !message.trim()) {
        return res.status(400).json({
            message: "Message is required"
        })
    }
    try {
        const request = await fetch("http://127.0.0.1:8000/chat", {
            method: "POST",
            headers: {
                "content-type": "application/json"
            },
            body: JSON.stringify({
                message: message,
                business_id           
            })
        })

        if (!request.ok) {
            throw new Error("AI service request failed");
        }

        const response = await request.json()


        return res.status(200).json({
            message: response.message
        })

    } catch (error) {
        return res.status(500).json({
            message: error instanceof Error
                ? error.message
                : "Something went wrong"
        })
    }
}

