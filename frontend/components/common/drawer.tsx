import React, { useState } from 'react';
import { Drawer as UIDrawer, DrawerContent, DrawerTitle } from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';

type IProps = React.ComponentPropsWithoutRef<typeof UIDrawer> & {
  className?: string;
  title?: string;
};

export const Drawer = ({ children, className, title, ...props }: IProps) => {
    return (
        <UIDrawer {...props} >
            <DrawerTitle hidden={!title}>{title}</DrawerTitle>
            <DrawerContent className={className}>{children}</DrawerContent>
        </UIDrawer>
    );
};
