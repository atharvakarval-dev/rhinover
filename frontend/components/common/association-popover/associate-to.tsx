import React from "react";

import { Check } from 'lucide-react';

import { Icon } from '@/components/common/icon';
import { Text } from "@/components/common/text";

interface AssociateToProps {
  onClick: () => void;
  label: string;
  selected?: boolean;
}

export const AssociateTo = ({ onClick, label, selected = false }: AssociateToProps) => {
  return (
    <div onClick={onClick} className="flex justify-between items-center px-2 py-2 pr-4 cursor-pointer hover:bg-primary/10">
      <Text>{label}</Text>
      {selected && <Icon icon={Check} size="sm" className="text-primary" />}
    </div>
  );
}
