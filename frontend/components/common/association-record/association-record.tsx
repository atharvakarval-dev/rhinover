import Link from 'next/link';

import { Text } from '@/components/common/text';
import { ROUTES } from '@/constants/routes';
import { AssociationRecord as AssociatedRecord } from '@/services/deals/ideals-service';

interface AssociationRecordProps {
  associations: {
    deals?: AssociatedRecord[];
    contacts?: AssociatedRecord[];
    companies?: AssociatedRecord[];
  };
}

export const AssociationRecord = ({ associations }: AssociationRecordProps) => {
  const deal = associations.deals?.[0];
  const contact = associations.contacts?.[0];
  const company = associations.companies?.[0];

  if (deal) {
    return (
      <div className="flex">
        <Text className="mr-1">Deal</Text>
        <Link href={`${ROUTES.DEALS.url}/${deal.id}`}>
          <Text weight="light" color="primary">{deal.name ?? ''}</Text>
        </Link>
      </div>
    );
  }

  if (contact) {
    return (
      <div className="flex">
        <Text className="mr-1">Contact</Text>
        <Text>{`${contact.firstName ?? ''} ${contact.lastName ?? ''}`.trim()}</Text>
      </div>
    );
  }

  if (company) {
    return (
      <div className="flex">
        <Text className="mr-1">Company</Text>
        <Text>{company.name ?? ''}</Text>
      </div>
    );
  }

  return <Text>-</Text>;
};
