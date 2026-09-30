import { Button } from "@/components/ui/button";
import { EmailActivityCard } from "./email-activity-card"
import { FilterDrawer } from "@/components/common/filter-drawer";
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

const EmailsTab = () => {
    return (
        <>
            <div className="flex justify-end mb-4">
                {/* <Button variant="outline" className="mr-2">
                    Create Email
                </Button>
                <FilterDrawer
                    filters={filters}
                    onApply={() => {}}
                /> */}
            </div>
            <NoData message="Emails not Available" />
            {/* <EmailActivityCard />
            <EmailActivityCard />
            <EmailActivityCard /> */}
        </>
    )
}

export default EmailsTab;