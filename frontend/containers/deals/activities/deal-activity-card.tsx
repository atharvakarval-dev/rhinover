import React from 'react';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/common/text';

export const DealActivityCard = () => {
    return (
        <Card className='mb-2'>
            <div className="flex-1 ml-2">
                <div className="flex">
                    <div className="flex-1 flex">
                        <Text weight="medium">Deal Activity</Text>
                    </div>
                    <div>
                        <Text variant="caption">30 Apr 2025 at 11:14 AM</Text>
                    </div>
                </div>
                <div className='mt-2'>
                    <Text variant="caption">
                        Sachin Moved deal from Pre Sales to Proposal Made stage
                    </Text>
                </div>
            </div>
        </Card>
    )
}
