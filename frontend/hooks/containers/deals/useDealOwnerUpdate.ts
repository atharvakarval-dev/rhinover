import { useMemo, useState } from "react";

import { useParams } from "next/navigation";

import { useDealUpdateApi } from "@/hooks/http-api/deals/useDealUpdateApi";
import { useFetchDealDetailApi } from "@/hooks/http-api/deals/useFetchDealDetailApi";
import { useUsersSearchApi } from "@/hooks/http-api/users/useUsersSearchApi";
import { SelectPanenlOption } from "@/components/common/searchable-select-panel";

export const useDealOwnerUpdate = () => {
  const { id: routeId } = useParams<{ id: string }>();
  const id = Number(routeId);
  const [open, setOpen] = useState(false);
  const { data: dealDetail } = useFetchDealDetailApi(id);
  const [searchQuery, setSearchQuery] = useState("");
  const { mutate: handleDealUpdate } = useDealUpdateApi({
    onSuccess: () => {
      setOpen(false);
    },
  });

  const { data, isLoading: isSearching } = useUsersSearchApi(
    { query: searchQuery },
    open,
  );

  const usersList = useMemo(() => {
    if (data?.users && data.users.length > 0) {
      return data.users.map((user) => ({
        value: user.id,
        label: `${user.firstName} ${user.lastName}`,
      }));
    }
    return [];
  }, [data]);

  const selectedOwner = useMemo(() => {
    if (!dealDetail?.owner) {
      return [];
    }
    return [
      {
        value: dealDetail?.owner.id,
        label: `${dealDetail?.owner.firstName} ${dealDetail?.owner.lastName}`,
      },
    ];
  }, [dealDetail]);

  const handleUpdate = (values: SelectPanenlOption[]) => {
    const ownerId = values[0]?.value;
    if (typeof ownerId !== "number") {return;}
    handleDealUpdate({ ownerId, id });
  };

  return {
    setSearchQuery,
    usersList,
    isSearching,
    selectedOwner,
    handleUpdate,
    open,
    setOpen,
  };
};
