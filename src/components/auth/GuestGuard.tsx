// check if the user is logged in then he cant access login page again
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { checkAuth } from "@/services/checkAuthService";

export default function GuestGuard({
    children
}: {
    children: React.ReactNode
}) {
    const router = useRouter();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const verifyUser = async () => {
            try {
                const isAuthenticated = await checkAuth();

                if (isAuthenticated) {
                    router.replace("/dashboard");
                    return;
                }

                setLoading(false);

            } catch (error) {
                setLoading(false);
            }
        };

        verifyUser();
    }, [router]);

    if (loading) {
        return <div>Loading...</div>;
    }

    return <>{children}</>;
}