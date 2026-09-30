import { ColumnDef } from "@tanstack/react-table"
import Link from "next/link"

import { DataTableColumnHeader } from "@/components/common/data-table/column-header"
import { Text } from "@/components/common/text";
import { ROUTES } from "@/constants/routes"
import { DATE_TIME_FORMAT } from "@/constants/utils"
import { NoteDetailType } from "@/services/notes/inotes-service";
import { formatDateAndTime } from "@/utils/date"

interface AssociatedTo {
  link: string | null;
  linkText: string | null;
  label: string | null;
  text:  string | null;
}

export const columns: ColumnDef<NoteDetailType>[] = [
  {
    accessorKey: "note",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Note" />
    ),
    cell: ({ row }) => {
      return row.getValue("note");
    },
    enableSorting: false,
  },
  {
    accessorKey: "associations",
    header: "Associated To",
    cell: ({ row }) => {
      const { deals, contacts, companies } = row.original.associations;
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
          {cellData.label && <Text className="mr-1" weight="semibold">{cellData.label}</Text>}
          {cellData.link && (
            <Link
              className="text-primary"
              href={cellData.link}
            >
              {cellData.linkText}
            </Link>
          )}
          <Text>{cellData.text}</Text>
        </div>
      );
    },
  },
  {
    accessorKey: "createdAt",
    header: "Created At",
    cell: ({ row }) => {
      return formatDateAndTime(row.getValue("createdAt"), DATE_TIME_FORMAT.dateTime12h);
    },
  }

]
