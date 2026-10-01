import React from 'react';

import { Text } from '@/components/common/text';
import { Card } from '@/components/ui/card';

export const EmailActivityCard = () => {
    return (
        <Card className='mb-2'>
            <div className="flex-1 ml-2">
                <div className="flex">
                    <div className="flex-1 flex">
                        <Text weight="medium" className='mr-1'>Email - </Text>
                        <Text>Great connecting over a call for data analytics solution!</Text>
                    </div>
                    <div>
                        <Text variant="caption">30 Apr 2025 at 11:14 AM</Text>
                    </div>
                </div>
                <div className='mt-2'>
                    <Text variant="caption">
                        Hi Rahul,
                        Following up on our previous conversation about a face-to-face meeting at your Pune office.
                    </Text>
                </div>
            </div>
        </Card>
    )
}