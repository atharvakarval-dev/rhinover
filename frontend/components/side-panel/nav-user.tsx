"use client";

import { ChevronsUpDown, LogOut, LockIcon, Settings } from "lucide-react";
import Link from "next/link";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { ROUTES } from "@/constants/routes";
import { useNavUser } from "@/hooks/components/common/useNavUser";

import { ChangePasswordForm } from "../forms/change-password-form";
import { Spinner } from "../ui/spinner";

export function NavUser() {
  const { isMobile } = useSidebar();
  const {
    currentUserDetail,
    isLoading,
    handleLogout,
    changePassword,
    setChangePassword,
  } = useNavUser();

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            {isLoading ? (
              <Spinner />
            ) : (
              <DropdownMenuTrigger className="cursor-pointer" asChild>
                <SidebarMenuButton
                  size="lg"
                  className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                >
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarImage
                      src={currentUserDetail?.avatar}
                      alt={`${currentUserDetail?.firstName} ${currentUserDetail?.lastName}`}
                    />
                    <AvatarFallback className="rounded-lg text-sidebar-accent-foreground">{`${currentUserDetail?.firstName[0]}${currentUserDetail?.lastName[0]}`}</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{`${currentUserDetail?.firstName} ${currentUserDetail?.lastName}`}</span>
                    <span className="truncate text-xs">
                      {currentUserDetail?.email}
                    </span>
                  </div>
                  <ChevronsUpDown className="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
            )}
            <DropdownMenuContent
              className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
              side={isMobile ? "bottom" : "right"}
              align="end"
              sideOffset={4}
            >
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarImage
                      src={currentUserDetail?.avatar}
                      alt={`${currentUserDetail?.firstName} ${currentUserDetail?.lastName}`}
                    />
                    <AvatarFallback className="rounded-lg">
                      {`${currentUserDetail?.firstName[0]}${currentUserDetail?.lastName[0]}`}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">
                      {`${currentUserDetail?.firstName} ${currentUserDetail?.lastName}`}
                    </span>
                    <span className="truncate text-xs">
                      {currentUserDetail?.email}
                    </span>
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href={ROUTES.SETTINGS_INTEGRATIONS.url}>
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setChangePassword(true)}>
                <LockIcon />
                Change Password
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
      <ChangePasswordForm
        open={changePassword}
        toggleModal={() => setChangePassword(!changePassword)}
      />
    </>
  );
}
