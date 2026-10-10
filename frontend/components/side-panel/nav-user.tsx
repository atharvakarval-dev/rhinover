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

  const initials = `${currentUserDetail?.firstName?.[0] || 'U'}${currentUserDetail?.lastName?.[0] || ''}`;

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
                  className="rounded-[2px] bg-spruce-800/40 hover:bg-spruce-700/60 border border-spruce-700/50 text-spruce-200 hover:text-white transition-colors p-2 group"
                >
                  <Avatar className="h-8 w-8 rounded-[2px] border border-verdant-400/30">
                    <AvatarImage
                      src={currentUserDetail?.avatar}
                      alt={`${currentUserDetail?.firstName} ${currentUserDetail?.lastName}`}
                    />
                    <AvatarFallback className="rounded-[2px] bg-gradient-to-br from-spruce-700 to-spruce-800 text-verdant-300 font-semibold text-xs">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight min-w-0">
                    <span className="truncate font-medium text-pure-white text-[12.5px]">
                      {`${currentUserDetail?.firstName || ''} ${currentUserDetail?.lastName || ''}`.trim() || 'User Account'}
                    </span>
                    <span className="truncate text-[10.5px] text-spruce-300/80">
                      {currentUserDetail?.email || ''}
                    </span>
                  </div>
                  <ChevronsUpDown className="ml-auto size-3.5 text-spruce-300 group-hover:text-pure-white transition-colors shrink-0" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
            )}
            <DropdownMenuContent
              className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-[2px] border border-charcoal-100 bg-pure-white text-spruce-900 shadow-none"
              side={isMobile ? "bottom" : "right"}
              align="end"
              sideOffset={4}
            >
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-2 py-2 text-left text-sm bg-charcoal-mist border-b border-charcoal-100">
                  <Avatar className="h-8 w-8 rounded-[2px] border border-charcoal-100">
                    <AvatarImage
                      src={currentUserDetail?.avatar}
                      alt={`${currentUserDetail?.firstName} ${currentUserDetail?.lastName}`}
                    />
                    <AvatarFallback className="rounded-[2px] bg-spruce-900 text-verdant-300 font-[475] text-xs">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-[475] text-spruce-900">
                      {`${currentUserDetail?.firstName || ''} ${currentUserDetail?.lastName || ''}`.trim() || 'User Account'}
                    </span>
                    <span className="truncate text-xs text-spruce-mist">
                      {currentUserDetail?.email}
                    </span>
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-charcoal-100" />
              <DropdownMenuItem asChild>
                <Link href={ROUTES.SETTINGS.url} className="cursor-pointer">
                  <Settings className="mr-2 h-4 w-4 text-spruce-mist" />
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setChangePassword(true)} className="cursor-pointer">
                <LockIcon className="mr-2 h-4 w-4 text-spruce-mist" />
                Change Password
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-charcoal-100" />
              <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-zest-700 hover:text-zest-700">
                <LogOut className="mr-2 h-4 w-4" />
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
