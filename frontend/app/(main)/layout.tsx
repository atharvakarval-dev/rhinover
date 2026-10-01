import React, { FC, PropsWithChildren } from 'react';

import MainLayout from '@/components/layout/main-layout';

const layout: FC<PropsWithChildren> = ({ children }) => <MainLayout>{children}</MainLayout>;

export default layout;
