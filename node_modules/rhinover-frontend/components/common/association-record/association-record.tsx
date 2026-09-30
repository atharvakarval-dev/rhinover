import Link from "next/link";

import { Text } from "@/components/common/text";
import { ROUTES } from "@/constants/routes";

interface AssociatedTo {
  link: string | null;
  linkText: string | null;
  label: string | null;
  text:  string | null;
}

interface AssociationRecordProps {
  associations: {
    deals?: Array<{
      id: number;
      name: string;
    }>,
    contacts?: Array<{
      id: number;
      firstName: string;
      lastName: string;
    }>,
    companies?: Array<{
      id: number;
      name: string;
    }>;
  }
}

export const AssociationRecord = ({ associations }: AssociationRecordProps) => {
  const { deals, contacts, companies } = associations;

  const cellData: AssociatedTo = {
    label: null,
    link: null,
    linkText: null,
    text: null,
  }

  if(deals) {
    cellData.label = 'Deal';
    cellData.link = `${ROUTES.DEALS.url}/${deals[0].id}`;
    cellData.linkText = deals[0].name;
  } else if (contacts){
    cellData.label = 'Contact';
    cellData.text = `${contacts[0].firstName} ${contacts[0].lastName}`;
  } else if(companies) {
    cellData.label = 'Company';
    cellData.text = companies[0].name;
  } else {
    cellData.text = '-';
  }

  return (
    <div className="flex">
      {cellData.label && <Text className="mr-1">{cellData.label}</Text>}
      {cellData.link && (
        <Link
          href={cellData.link}
        >
          <Text weight="light" color="primary">
            {cellData.linkText}
          </Text>
        </Link>
      )}
      <Text>{cellData.text}</Text>
    </div>
  );
}