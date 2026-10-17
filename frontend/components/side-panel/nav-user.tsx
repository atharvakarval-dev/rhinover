"use client";

import { ChevronsUpDown, LogOut, LockIcon, Settings, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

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
  const router = useRouter();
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
        <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
          <DropdownMenu>
            {isLoading ? (
              <Spinner />
            ) : (
              <DropdownMenuTrigger className="cursor-pointer" asChild>
                <SidebarMenuButton
                  size="lg"
                  tooltip={{
                    children: (
                      <div className="flex flex-col gap-0.5 py-0.5">
                        <span className="font-semibold text-pure-white text-xs">
                          {`${currentUserDetail?.firstName || ''} ${currentUserDetail?.lastName || ''}`.trim() || 'User Account'}
                        </span>
                        <span className="text-[10px] text-spruce-200">
                          {currentUserDetail?.email || ''}
                        </span>
                      </div>
                    ),
                  }}
                  className="rounded-[2px] bg-spruce-800/40 hover:bg-spruce-700/60 border border-spruce-700/50 text-spruce-200 hover:text-white transition-colors p-2 group group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:mx-auto"
                >
                  <Avatar className="h-8 w-8 rounded-[2px] border border-verdant-400/30 shrink-0">
                    <AvatarImage
                      src={currentUserDetail?.avatar}
                      alt={`${currentUserDetail?.firstName} ${currentUserDetail?.lastName}`}
                    />
                    <AvatarFallback className="rounded-[2px] bg-gradient-to-br from-spruce-700 to-spruce-800 text-verdant-300 font-semibold text-xs">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight min-w-0 group-data-[collapsible=icon]:hidden">
                    <span className="truncate font-medium text-pure-white text-[12.5px]">
                      {`${currentUserDetail?.firstName || ''} ${currentUserDetail?.lastName || ''}`.trim() || 'User Account'}
                    </span>
                    <span className="truncate text-[10.5px] text-spruce-200/80">
                      {currentUserDetail?.email || ''}
                    </span>
                  </div>
                  <ChevronsUpDown className="ml-auto size-3.5 text-spruce-200 group-hover:text-pure-white transition-colors shrink-0 group-data-[collapsible=icon]:hidden" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
            )}
            <DropdownMenuContent
              className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-[2px] border border-charcoal-100 bg-pure-white text-spruce-900 shadow-xl z-50 p-1"
              side={isMobile ? "bottom" : "right"}
              align="end"
              sideOffset={8}
            >
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2.5 px-3 py-2.5 text-left text-sm bg-charcoal-mist border-b border-charcoal-100 rounded-t-[2px]">
                  <Avatar className="h-8 w-8 rounded-[2px] border border-charcoal-100 shrink-0">
                    <AvatarImage
                      src={currentUserDetail?.avatar}
                      alt={`${currentUserDetail?.firstName} ${currentUserDetail?.lastName}`}
                    />
                    <AvatarFallback className="rounded-[2px] bg-spruce-900 text-verdant-300 font-semibold text-xs">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight min-w-0">
                    <span className="truncate font-semibold text-spruce-900 text-[13px]">
                      {`${currentUserDetail?.firstName || ''} ${currentUserDetail?.lastName || ''}`.trim() || 'User Account'}
                    </span>
                    <span className="truncate text-xs text-spruce-500 font-normal">
                      {currentUserDetail?.email || ''}
                    </span>
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-charcoal-100 my-1" />
              <DropdownMenuItem
                onClick={() => router.push(ROUTES.SETTINGS_BILLING.url)}
                className="flex items-center gap-2.5 px-2.5 py-2 text-sm text-emerald-800 hover:bg-emerald-50 hover:text-emerald-950 font-medium cursor-pointer rounded-[2px] transition-colors"
              >
                <Zap className="size-4 text-emerald-600" />
                <span>Plans & Billing (YOUPI UPI)</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push(ROUTES.SETTINGS.url)}
                className="flex items-center gap-2.5 px-2.5 py-2 text-sm text-spruce-900 hover:bg-charcoal-mist hover:text-spruce-950 font-medium cursor-pointer rounded-[2px] transition-colors"
              >
                <Settings className="size-4 text-spruce-500" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setChangePassword(true)}
                className="flex items-center gap-2.5 px-2.5 py-2 text-sm text-spruce-900 hover:bg-charcoal-mist hover:text-spruce-950 font-medium cursor-pointer rounded-[2px] transition-colors"
              >
                <LockIcon className="size-4 text-spruce-500" />
                <span>Change Password</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-charcoal-100 my-1" />
              <DropdownMenuItem
                onClick={handleLogout}
                className="flex items-center gap-2.5 px-2.5 py-2 text-sm text-zest-700 hover:bg-zest-blush font-medium cursor-pointer rounded-[2px] transition-colors"
              >
                <LogOut className="size-4 text-zest-700" />
                <span>Logout</span>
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
