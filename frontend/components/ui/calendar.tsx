"use client"

import * as React from "react"

import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react"
import { DayButton, DayPicker, getDefaultClassNames } from "react-day-picker"

import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  formatters,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"]
}) {
  const defaultClassNames = getDefaultClassNames()

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "bg-pure-white group/calendar p-3 [--cell-size:2rem] select-none text-spruce-950 font-sans",
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className
      )}
      captionLayout={captionLayout}
      formatters={{
        formatMonthDropdown: (date) =>
          date.toLocaleString("default", { month: "short" }),
        ...formatters,
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn(
          "flex gap-4 flex-col md:flex-row relative",
          defaultClassNames.months
        ),
        month: cn("flex flex-col w-full gap-3", defaultClassNames.month),
        nav: cn(
          "flex items-center gap-1 w-full absolute top-0 inset-x-0 justify-between px-0.5 pointer-events-none",
          defaultClassNames.nav
        ),
        button_previous: cn(
          "pointer-events-auto size-7 rounded-[6px] border border-charcoal-200 bg-pure-white text-spruce-700 hover:text-spruce-950 hover:bg-charcoal-100 hover:border-charcoal-300 flex items-center justify-center p-0 transition-all shadow-2xs active:scale-95 disabled:opacity-30 disabled:pointer-events-none cursor-pointer",
          defaultClassNames.button_previous
        ),
        button_next: cn(
          "pointer-events-auto size-7 rounded-[6px] border border-charcoal-200 bg-pure-white text-spruce-700 hover:text-spruce-950 hover:bg-charcoal-100 hover:border-charcoal-300 flex items-center justify-center p-0 transition-all shadow-2xs active:scale-95 disabled:opacity-30 disabled:pointer-events-none cursor-pointer",
          defaultClassNames.button_next
        ),
        month_caption: cn(
          "flex items-center justify-center h-7 w-full px-8 text-spruce-950 font-semibold text-xs tracking-tight",
          defaultClassNames.month_caption
        ),
        dropdowns: cn(
          "w-full flex items-center text-xs font-semibold justify-center h-7 gap-1.5",
          defaultClassNames.dropdowns
        ),
        dropdown_root: cn(
          "relative has-focus:border-spruce-600 border border-charcoal-200 shadow-2xs has-focus:ring-spruce-600/30 has-focus:ring-2 rounded-[6px] bg-pure-white",
          defaultClassNames.dropdown_root
        ),
        dropdown: cn(
          "absolute bg-pure-white inset-0 opacity-0",
          defaultClassNames.dropdown
        ),
        caption_label: cn(
          "select-none font-semibold text-xs text-spruce-950",
          captionLayout === "label"
            ? "text-xs"
            : "rounded-[6px] pl-2 pr-1 flex items-center gap-1 text-xs h-7 [&>svg]:text-spruce-600 [&>svg]:size-3",
          defaultClassNames.caption_label
        ),
        table: "w-full border-collapse space-y-1",
        weekdays: cn("flex my-1", defaultClassNames.weekdays),
        weekday: cn(
          "text-spruce-mist rounded-[4px] flex-1 font-semibold text-[10.5px] uppercase tracking-wider text-center select-none",
          defaultClassNames.weekday
        ),
        week: cn("flex w-full mt-1", defaultClassNames.week),
        week_number_header: cn(
          "select-none w-(--cell-size)",
          defaultClassNames.week_number_header
        ),
        week_number: cn(
          "text-[0.75rem] select-none text-spruce-mist",
          defaultClassNames.week_number
        ),
        day: cn(
          "relative w-full h-full p-0 text-center group/day aspect-square select-none flex items-center justify-center",
          defaultClassNames.day
        ),
        range_start: cn(
          "rounded-l-[6px] bg-spruce-100/60",
          defaultClassNames.range_start
        ),
        range_middle: cn("rounded-none bg-spruce-100/60 text-spruce-950", defaultClassNames.range_middle),
        range_end: cn("rounded-r-[6px] bg-spruce-100/60", defaultClassNames.range_end),
        today: cn(
          "font-bold text-spruce-950 bg-spruce-50/80 border border-spruce-300 rounded-[6px]",
          defaultClassNames.today
        ),
        outside: cn(
          "text-charcoal-400 opacity-35 hover:opacity-70",
          defaultClassNames.outside
        ),
        disabled: cn(
          "text-charcoal-300 opacity-25 cursor-not-allowed pointer-events-none",
          defaultClassNames.disabled
        ),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }) => {
          return (
            <div
              data-slot="calendar"
              ref={rootRef}
              className={cn(className)}
              {...props}
            />
          )
        },
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === "left") {
            return (
              <ChevronLeftIcon className={cn("size-3.5 stroke-[2.2] text-spruce-800", className)} {...props} />
            )
          }

          if (orientation === "right") {
            return (
              <ChevronRightIcon
                className={cn("size-3.5 stroke-[2.2] text-spruce-800", className)}
                {...props}
              />
            )
          }

          return (
            <ChevronDownIcon className={cn("size-3.5 stroke-[2.2] text-spruce-800", className)} {...props} />
          )
        },
        DayButton: CalendarDayButton,
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div className="flex size-(--cell-size) items-center justify-center text-center">
                {children}
              </div>
            </td>
          )
        },
        ...components,
      }}
      {...props}
    />
  )
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames()

  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) {ref.current?.focus()}
  }, [modifiers.focused])

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString()}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        "size-8 text-xs font-normal text-spruce-950 rounded-[6px] transition-all cursor-pointer flex items-center justify-center leading-none p-0",
        "hover:bg-charcoal-100 hover:text-spruce-950",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spruce-700 focus-visible:ring-offset-1",
        "data-[selected-single=true]:bg-spruce-900 data-[selected-single=true]:text-pure-white data-[selected-single=true]:font-semibold data-[selected-single=true]:shadow-xs hover:data-[selected-single=true]:bg-spruce-800 hover:data-[selected-single=true]:text-pure-white",
        "data-[range-start=true]:bg-spruce-900 data-[range-start=true]:text-pure-white data-[range-start=true]:font-semibold data-[range-start=true]:rounded-l-[6px] data-[range-start=true]:rounded-r-none",
        "data-[range-end=true]:bg-spruce-900 data-[range-end=true]:text-pure-white data-[range-end=true]:font-semibold data-[range-end=true]:rounded-r-[6px] data-[range-end=true]:rounded-l-none",
        "data-[range-middle=true]:bg-spruce-100/70 data-[range-middle=true]:text-spruce-950 data-[range-middle=true]:rounded-none data-[range-middle=true]:hover:bg-spruce-200/80",
        className
      )}
      {...props}
    />
  )
}

export { Calendar, CalendarDayButton }
