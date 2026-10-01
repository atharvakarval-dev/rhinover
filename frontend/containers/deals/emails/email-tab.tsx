
import { NoData } from "../components/no-data";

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
