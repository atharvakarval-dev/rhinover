import { useState } from "react";

import { Eye, EyeOff } from "lucide-react";
import { FieldValues } from "react-hook-form";

import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/common/form";
import { Text } from "@/components/common/text";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface IProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "form"
> {
  form: FieldValues;
  label: string;
  name: string;
  withRulesInfo?: boolean;
}

const FormPasswordInputField: React.FC<IProps> = ({
  form,
  label,
  name,
  withRulesInfo,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="relative">
          <Text>
            {label}
            {props.required ? (
              <Text color="danger" as="span">
                {" "}
                *
              </Text>
            ) : null}
          </Text>
          <div className="relative my-1">
            <FormControl>
              <Input
                type={showPassword ? "text" : "password"}
                {...props}
                {...field}
              />
            </FormControl>
            <Button
              variant="ghost"
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer hover:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 focus:ring-0"
              onClick={() => setShowPassword(!showPassword)}
              tabIndex={-1}
            >
              {showPassword ? (
                <EyeOff size={20} strokeWidth={1.7} />
              ) : (
                <Eye size={20} strokeWidth={1.7} />
              )}
            </Button>
          </div>
          <FormMessage className="text-xs text-destructive" />
        </FormItem>
      )}
    />
  );
};

export default FormPasswordInputField;
