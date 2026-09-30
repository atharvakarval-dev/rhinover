import { ROUTES } from "@/constants/routes";
import { useCurrentUserDetailsApi } from "@/hooks/http-api/users/useCurrentUserDetailsFetchApi";
import { clearLocalStorage } from "@/store/local-storage";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";

export const useNavUser = () => {
    const queryClient = useQueryClient();
    const router = useRouter();
    const [changePassword, setChangePassword] = useState(false);
    
    const { data: currentUserDetail, isLoading } = useCurrentUserDetailsApi();

    const handleLogout = async () => {
        clearLocalStorage();
        await queryClient.cancelQueries()
        queryClient.clear();
        router.replace(ROUTES.LOGIN.url);
    }

    return { currentUserDetail, isLoading, handleLogout, changePassword, setChangePassword }
}