import { useState, useEffect } from 'react';

import { OrganizationSummary } from '@/services/auth-service/iauth-service';
import { getOrganisationDetail, setOrganisationDetail } from '@/store/local-storage';

export const useOrganization = () => {
  const [organization, setOrganization] = useState<OrganizationSummary | null>(null);

  useEffect(() => {
    const savedOrg = getOrganisationDetail();
    if (savedOrg) {
      setOrganization(savedOrg);
    }
  }, []);

  const switchOrganization = (newOrg: OrganizationSummary) => {
    setOrganization(newOrg);
    setOrganisationDetail(newOrg);
  };

  const getCurrentOrganization = () => organization;

  const hasOrganization = () => !!organization;

  return {
    organization,
    switchOrganization,
    getCurrentOrganization,
    hasOrganization
  };
};