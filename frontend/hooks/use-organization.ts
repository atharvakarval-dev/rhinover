import { useSyncExternalStore } from 'react';

import { OrganizationSummary } from '@/services/auth-service/iauth-service';
import { getOrganisationDetail, setOrganisationDetail } from '@/store/local-storage';

const ORGANIZATION_CHANGE_EVENT = 'rhinover:organization-change';

const subscribeToOrganization = (onChange: () => void) => {
  window.addEventListener('storage', onChange);
  window.addEventListener(ORGANIZATION_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(ORGANIZATION_CHANGE_EVENT, onChange);
  };
};

const getOrganizationSnapshot = () => {
  const organization = getOrganisationDetail();
  return organization ? JSON.stringify(organization) : null;
};

export const useOrganization = () => {
  const organizationSnapshot = useSyncExternalStore(
    subscribeToOrganization,
    getOrganizationSnapshot,
    () => null,
  );
  const organization = organizationSnapshot
    ? JSON.parse(organizationSnapshot) as OrganizationSummary
    : null;

  const switchOrganization = (newOrg: OrganizationSummary) => {
    setOrganisationDetail(newOrg);
    window.dispatchEvent(new Event(ORGANIZATION_CHANGE_EVENT));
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
