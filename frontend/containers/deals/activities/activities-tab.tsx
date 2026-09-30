import { DealActivityCard } from "./deal-activity-card"
import { EmailActivityCard } from "../emails/email-activity-card"
import { DealNoteCard } from "../notes/deal-note-card"
import { FilterDrawer } from "@/components/common/filter-drawer"
import { NoData } from "../components/no-data";

const filters: any = [
  {
    label: 'Created between',
    type: 'daterange',
    name: 'created_between',
    props: {
      placeholder: 'Selected created date range'
    }
  },
];

const ActivitiesTab = () => {
    return (
        <>
            <div className="flex justify-end mb-4">
                {/* <FilterDrawer
                    filters={filters}
                    onApply={() => {}}
                /> */}
            </div>
            <NoData message="Activities not Available" />
            {/* <DealActivityCard />
            <NoteActivityCard />
            <EmailActivityCard /> */}
        </>
    )
}

export default ActivitiesTab;
