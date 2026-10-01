import { useCallback, useEffect, useMemo, useState } from "react";

import { useParams } from "next/navigation";

import { SelectPanenlOption } from "@/components/common/searchable-select-panel";
import { DEAL_COMPANY_ASSIGN_TAB_IDS } from "@/constants/deals";
import { useCompanySearchApi } from "@/hooks/http-api/companies/useCompanySearchApi";
import { useDealCompanyAssignApi } from "@/hooks/http-api/deals/useDealCompanyAssignApi";
import { useDealCompanyRemoveApi } from "@/hooks/http-api/deals/useDealCompanyRemoveApi";
import { useFetchDealDetailApi } from "@/hooks/http-api/deals/useFetchDealDetailApi";
import { CreateCompanyResponseType } from "@/services/companies/icompanies-service";

const defaultSearchParams = { take: 10, skip: 0, filter: { query: "" } };

export const useDealCompanyUpdate = () => {
  const { id: routeId } = useParams<{ id: string }>();
  const id = Number(routeId);
  const [open, setOpen] = useState(false);
  const { data: dealDetail } = useFetchDealDetailApi(id);
  const [activeTab, setActiveTab] = useState(
    DEAL_COMPANY_ASSIGN_TAB_IDS.assign,
  );
  const [companiesList, setCompaniesList] = useState<
    { value: number; label: string }[]
  >([]);
  const [searchParams, setSearchParams] = useState(defaultSearchParams);

  const { data, isLoading, refetch } = useCompanySearchApi(searchParams, open);
  const { mutate: handleDealCompanyAssign } = useDealCompanyAssignApi();
  const { mutate: handleDealCompanyRemove } = useDealCompanyRemoveApi();

  useEffect(() => {
    if (data?.companies) {
      const list = data.companies.map((company) => ({
        value: company.id,
        label: `${company.name} (${company.domain})`,
      }));
      // Search pages are accumulated so the selector can load more results.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCompaniesList((prev) => [...prev, ...list]);
    }
  }, [data]);

  const selectedCompanies = useMemo(() => {
    if (!dealDetail?.companies || dealDetail.companies.length === 0) {
      return [];
    }
    return dealDetail.companies.map((company) => ({
      value: company.id,
      label: company.name,
    }));
  }, [dealDetail]);

  const handleUpdate = (
    _selectedOptions: SelectPanenlOption[],
    selectedOption?: SelectPanenlOption,
  ) => {
    if (!selectedOption) {return;}
    const companyId = Number(selectedOption.value);
    const assignedCompany = dealDetail?.companies.find(
      (company) => company.id === companyId,
    );
    if (assignedCompany) {
      handleDealCompanyRemove({ dealId: id, companyId });
    } else {
      handleDealCompanyAssign({ dealId: id, companyIds: [companyId] });
    }
  };

  const handleRemove = (company: SelectPanenlOption) => {
    handleDealCompanyRemove({ dealId: id, companyId: Number(company.value) });
  };

  const handleOpenChange = (value: boolean) => {
    if (!value) {
      setSearchParams(defaultSearchParams);
    }
    setOpen(value);
  };

  const handleSearchQueryParams = useCallback(
    ({ query = "", loadMore = false }) => {
      const totalRecords = data?.total || 0;
      setSearchParams((prev) => {
        if (loadMore) {
          if (totalRecords && prev.skip + prev.take > totalRecords) {
            return prev;
          }
          return { ...prev, skip: prev.skip + prev.take };
        } else if (prev.filter.query !== query) {
          setCompaniesList([]);
          return { ...defaultSearchParams, filter: { query } };
        }
        return prev;
      });
    },
    [data],
  );

  const handleCompanyCreate = (data: CreateCompanyResponseType) => {
    handleDealCompanyAssign({ dealId: id, companyIds: [data.company.id] });
    setActiveTab(DEAL_COMPANY_ASSIGN_TAB_IDS.assign);
    setCompaniesList([]);
    refetch();
  };

  return {
    data,
    handleCompanyCreate,
    handleSearchQueryParams,
    companiesList,
    isLoading,
    selectedCompanies,
    handleUpdate,
    open,
    handleOpenChange,
    activeTab,
    setActiveTab,
    handleRemove,
  };
};
