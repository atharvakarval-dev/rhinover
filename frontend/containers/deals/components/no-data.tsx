import React from 'react';

import { Text } from '@/components/common/text';
import { Card } from '@/components/ui/card';

interface NoDataProps {
  message: string
}

export const NoData = (props: NoDataProps) => {
    return (
        <Card className='mb-2'>
            <div className="flex justify-center">
                <div><Text>{props.message}</Text></div>
            </div>
        </Card>
    )
}