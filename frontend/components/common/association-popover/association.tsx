import React from "react";

import { Text } from "@/components/common/text";
import { cn } from "@/lib/utils";

export const Association = ({ label, count, active = false, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={cn(
        "flex justify-between items-center px-2 py-2 pr-4 cursor-pointer hover:bg-primary/10",
        active && 'bg-primary/10 border-l-3 border-l-primary',
      )}
    >
      <Text>{label}</Text>
      <Text>{count}</Text>
    </div>
  );
}