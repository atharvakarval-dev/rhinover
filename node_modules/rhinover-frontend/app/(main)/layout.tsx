import MainLayout from '@/components/layout/main-layout';
import React, { FC, PropsWithChildren } from 'react';

const layout: FC<PropsWithChildren> = ({ children }) => <MainLayout>{children}</MainLayout>;

export default layout;
