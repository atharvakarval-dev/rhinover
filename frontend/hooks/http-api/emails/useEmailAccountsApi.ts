import { useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getEmailAccountsService,
  getEmailOAuthUrlService,
  detectEmailProviderService,
  registerSmtpAccountService,
  testEmailAccountService,
  deleteEmailAccountService,
} from "@/services/emails/email-accounts-service";
import {
  ListEmailAccountsResponse,
  RegisterSmtpAccountRequest,
} from "@/services/emails/iemail-accounts-service";
import { toast } from "sonner";

export const useEmailAccountsApi = () => {
  const queryClient = useQueryClient();

  const query = useQuery<ListEmailAccountsResponse, Error>({
    queryKey: ["connected-email-accounts"],
    queryFn: () => getEmailAccountsService(),
  });

  const refetch = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["connected-email-accounts"] });
  }, [queryClient]);

  // Listen for popup OAuth completions
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "RHINOVER_EMAIL_AUTH_SUCCESS") {
        toast.success("Email account successfully connected & synchronized!", {
          id: "email-connect-status",
        });
        refetch();
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [refetch]);

  // Connect via 1-click OAuth
  const connectOAuth = async (provider: "google" | "microsoft") => {
    const toastId = "email-oauth-init";
    try {
      toast.loading(`Preparing secure ${provider === "google" ? "Google Workspace" : "Microsoft 365"} authorization...`, { id: toastId });
      const { authUrl } = await getEmailOAuthUrlService(provider);
      if (!authUrl) {
        throw new Error("No authorization URL returned from server.");
      }

      toast.dismiss(toastId);

      // Open OAuth popup with centered coordinates
      const width = 600;
      const height = 700;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;
      const popup = window.open(
        authUrl,
        `Connect_${provider}_Inbox`,
        `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no,location=yes,status=no`
      );

      if (!popup || popup.closed || typeof popup.closed === "undefined") {
        // If popup was blocked by browser, redirect current window
        window.location.href = authUrl;
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to initiate OAuth flow";
      toast.error(msg, { id: toastId });
    }
  };

  // Register SMTP/IMAP
  const registerSmtpMutation = useMutation({
    mutationFn: (data: RegisterSmtpAccountRequest) => registerSmtpAccountService(data),
    onSuccess: () => {
      toast.success("Custom SMTP/IMAP email account verified & connected!", {
        id: "smtp-connect-status",
      });
      refetch();
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "Failed to verify SMTP/IMAP connection.",
        { id: "smtp-connect-status" }
      );
    },
  });

  // Test Connection
  const testMutation = useMutation({
    mutationFn: (id: number) => testEmailAccountService(id),
    onSuccess: (data) => {
      toast.success(data.message || "Connection active and healthy!", {
        id: "email-test-status",
      });
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "Connection test failed. Please reconnect.",
        { id: "email-test-status" }
      );
    },
  });

  // Disconnect / Delete Account
  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteEmailAccountService(id),
    onSuccess: () => {
      toast.success("Email account disconnected successfully.", {
        id: "email-delete-status",
      });
      refetch();
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "Failed to disconnect email account.",
        { id: "email-delete-status" }
      );
    },
  });

  return {
    accounts: query.data?.accounts || [],
    isLoading: query.isLoading,
    isRefetching: query.isRefetching,
    refetch,
    connectOAuth,
    registerSmtp: registerSmtpMutation.mutateAsync,
    isRegisteringSmtp: registerSmtpMutation.isPending,
    testConnection: testMutation.mutateAsync,
    isTesting: testMutation.isPending,
    testingAccountId: testMutation.variables,
    disconnectAccount: deleteMutation.mutateAsync,
    isDisconnecting: deleteMutation.isPending,
    disconnectingAccountId: deleteMutation.variables,
    detectEmailProvider: detectEmailProviderService,
  };
};
