import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import { ROUTES } from "@/constants/routes";
import { getAuthToken } from "@/store/local-storage";

export const useAuthLayout = () => {
    const router = useRouter();
    const [isLoading, setLoading] = useState(true);

    useEffect(() => {
        const authToken = getAuthToken();
        if(authToken) {
            router.replace(ROUTES.DEALS.url);
        } else {
            setLoading(false);
        }
    }, []);
    return { isLoading };
}