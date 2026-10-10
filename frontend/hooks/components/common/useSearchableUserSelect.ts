import { useEffect, useMemo, useRef, useState } from "react";

import { SearchableUserProps } from "@/components/common/searchable-user-select";
import { useCurrentUserDetailsApi } from "@/hooks/http-api/users/useCurrentUserDetailsFetchApi";
import { useUsersSearchApi } from "@/hooks/http-api/users/useUsersSearchApi";

export const useSearchableUserSelect = (props: SearchableUserProps) => {
  const { enabled, selected, onSelectionChange } = props;
  const [searchQuery, setSearchQuery] = useState("");

  const { data, isLoading: isSearching } = useUsersSearchApi(
    { query: searchQuery },
    enabled,
  );

  const { data: currentUserDetail } = useCurrentUserDetailsApi();

  const onSelectionChangeRef = useRef(onSelectionChange);
  useEffect(() => {
    onSelectionChangeRef.current = onSelectionChange;
  });

  const hasAutoSelectedRef = useRef(false);

  useEffect(() => {
    if (
      !hasAutoSelectedRef.current &&
      selected.length === 0 &&
      currentUserDetail &&
      currentUserDetail.id
    ) {
      hasAutoSelectedRef.current = true;
      onSelectionChangeRef.current([
        {
          value: currentUserDetail.id,
          label: `${currentUserDetail.firstName} ${currentUserDetail.lastName}`,
        },
      ]);
    }
  }, [currentUserDetail, selected.length]);

  const usersSearchResult = useMemo(() => {
    if (data?.users && data.users.length > 0) {
      return data.users.map((user) => ({
        value: user.id,
        label: `${user.firstName} ${user.lastName}`,
      }));
    }
    return [];
  }, [data]);

  return { setSearchQuery, usersSearchResult, isSearching };
};
