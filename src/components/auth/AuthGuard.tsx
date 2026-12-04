"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { checkAuth } from "@/services/checkAuthService";

export default function AuthGuard({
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

                if (!isAuthenticated) {
                    router.replace("/login");
                    return;
                }

                setLoading(false);

            } catch (error) {
                router.replace("/login");
            }
        };

        verifyUser();
    }, [router]);

    if (loading) {
        return <div>Loading...</div>;
    }

    return <>{children}</>;
}