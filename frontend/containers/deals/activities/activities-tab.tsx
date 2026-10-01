
import { useParams } from 'next/navigation';

import { Spinner } from '@/components/ui/spinner';
import { useActivitiesListApi } from '@/hooks/http-api/activities/useActivitiesListApi';

import { DealActivityCard } from './deal-activity-card';
import { NoData } from '../components/no-data';

const ActivitiesTab = () => {
    const { id } = useParams<{ id: string }>();
    const dealId = Number(id);
    const { data, isLoading, isError } = useActivitiesListApi({
        take: 100,
        skip: 0,
        filter: { trackableId: dealId, trackableType: 'Deal' },
    });

    if (isLoading) {return <Spinner variant="center" />;}
    if (isError) {return <NoData message="Activities could not be loaded." />;}
    if (!data?.activities.length) {return <NoData message="No activities yet." />;}

    return (
        <div>
            {data.activities.map((activity) => (
                <DealActivityCard key={activity.id} activity={activity} />
            ))}
        </div>
    )
}

export default ActivitiesTab;
