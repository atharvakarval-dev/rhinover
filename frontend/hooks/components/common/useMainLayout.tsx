import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import { ROUTES } from "@/constants/routes";
import { getAuthToken } from "@/store/local-storage";

export const useMainLayout = () => {
    const router = useRouter();
    const [isLoading, setLoading] = useState(true);

    useEffect(() => {
        const authToken = getAuthToken();
        if(!authToken) {
            router.replace(ROUTES.LOGIN.url);
        } else {
            const timer = window.setTimeout(() => setLoading(false), 0);
            return () => window.clearTimeout(timer);
        }
    }, [router]);
    return { isLoading };
}
