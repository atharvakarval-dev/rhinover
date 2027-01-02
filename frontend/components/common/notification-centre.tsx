"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, X } from "lucide-react";
import { api } from "@/config/http-api/http-api";
import { getOrganisationDetail } from "@/store/local-storage";
import { useCurrentUserDetailsApi } from "@/hooks/http-api/users/useCurrentUserDetailsFetchApi";

type Inbox = {
  notifications: { id: number; title: string; message: string; isRead: boolean; createdAt: string }[];
  unreadCount: number;
  total: number;
};

export function NotificationCentre() {
  const { data: user } = useCurrentUserDetailsApi();
  const org = typeof window === "undefined" ? null : getOrganisationDetail()?.id;
  const dialog = useRef<HTMLDialogElement>(null);
  const [skip, setSkip] = useState(0);
  const [badge, setBadge] = useState(true);
  const preference = "notifications:badge:" + org + ":" + user?.id;
  useEffect(() => {
    setBadge(localStorage.getItem(preference) !== "off");
    setSkip(0);
  }, [preference]);
  const client = useQueryClient();
  const key = ["notifications", org, user?.id];
  const { data, isError, refetch } = useQuery({
    queryKey: [...key, skip],
    enabled: !!user?.id,
    queryFn: async () => (await api.get<Inbox>("notifications", { params: { skip, take: 20 } })).data,
    refetchInterval: 60000,
  });
  const mark = useMutation({
    mutationFn: (id: number | null) => api.patch(id === null ? "notifications/read-all" : "notifications/" + id + "/read"),
    onSuccess: () => client.invalidateQueries({ queryKey: key }),
  });
  return <>
    <button type="button" aria-label="Notifications" className="flex items-center gap-2 p-2 text-xs text-white hover:bg-white/10"
      onClick={() => { dialog.current?.showModal(); void refetch(); }}>
      <Bell size={16}/><span className="group-data-[collapsible=icon]:hidden">Notifications</span>
      {badge && !!data?.unreadCount && <strong>{data.unreadCount}</strong>}
    </button>
    <dialog ref={dialog} className="m-auto max-h-[80vh] w-[min(92vw,440px)] rounded-xl bg-white p-5 text-sm text-spruce-900 shadow-xl backdrop:bg-black/30">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Notifications</h2>
        <button aria-label="Close" onClick={() => dialog.current?.close()}><X size={18}/></button>
      </div>
      <label className="my-3 flex items-center gap-2 text-xs">
        <input type="checkbox" checked={badge} onChange={e => {
          setBadge(e.target.checked);
          localStorage.setItem(preference, e.target.checked ? "on" : "off");
        }}/> Show unread count on this device
      </label>
      {isError ? <button onClick={() => void refetch()}>Could not load notifications. Retry</button> :
        !data ? "Loading…" : <>
          {!!data.unreadCount && <button disabled={mark.isPending} onClick={() => mark.mutate(null)}>Mark all as read</button>}
          {mark.isError && <p role="alert">Could not update. Please retry.</p>}
          {!data.total && <p>No notifications yet.</p>}
          {data.notifications.map(item => <article key={item.id} className="my-2 border-t py-3">
            <h3 className={item.isRead ? "font-normal" : "font-bold"}>{item.title}</h3>
            <p>{item.message}</p>
            <small>{new Date(item.createdAt).toLocaleString()}</small>
            {!item.isRead && <button className="ml-3 underline" disabled={mark.isPending} onClick={() => mark.mutate(item.id)}>Mark read</button>}
          </article>)}
          <div className="flex justify-between">
            <button disabled={!skip} onClick={() => setSkip(skip-20)}>Previous</button>
            <button disabled={skip+20 >= data.total} onClick={() => setSkip(skip+20)}>Next</button>
          </div>
        </>}
    </dialog>
  </>;
}
