import React from 'react';

import { Text } from '@/components/common/text';
import { Card } from '@/components/ui/card';
import { ActivityType } from '@/services/activities/iactivities-service';

interface DealActivityCardProps {
    activity: ActivityType;
}

export const DealActivityCard = ({ activity }: DealActivityCardProps) => {
    return (
        <Card className='mb-2'>
            <div className="flex-1 ml-2">
                <div className="flex">
                    <div className="flex-1 flex">
                        <Text weight="medium">{activity.action}</Text>
                    </div>
                    <div>
                        <Text variant="caption">{new Date(activity.createdAt).toLocaleString()}</Text>
                    </div>
                </div>
                <div className='mt-2'>
                    <Text variant="caption">
                        {activity.message ?? `${activity.owner?.firstName ?? ''} ${activity.owner?.lastName ?? ''}`.trim()}
                    </Text>
                </div>
            </div>
        </Card>
    )
}
