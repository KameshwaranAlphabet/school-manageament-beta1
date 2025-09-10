
"use client"

import * as React from "react"
import {
  addMonths,
  subMonths,
  format,
  getDaysInMonth,
  startOfMonth,
  setDate,
  getYear,
  getMonth,
  isSameDay,
  isToday as isTodayDateFns,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

export type CalendarProps = {
  selected?: Date;
  onSelect?: (date: Date) => void;
  initialFocus?: boolean;
  className?: string;
  classNames?: Record<string, string>;
  mode?: "single"; // To maintain compatibility with existing props
  showOutsideDays?: boolean;
};

const years = Array.from({ length: 100 }, (_, i) => getYear(new Date()) - i);
const months = Array.from({ length: 12 }, (_, i) => ({
  value: i,
  label: format(new Date(2021, i), "MMMM"),
}));

function Calendar({
  className,
  selected,
  onSelect,
  ...props
}: CalendarProps) {
  const [displayDate, setDisplayDate] = React.useState(selected || new Date());

  const handleMonthChange = (monthValue: string) => {
    const newDate = new Date(displayDate);
    newDate.setMonth(parseInt(monthValue, 10));
    setDisplayDate(newDate);
  }

  const handleYearChange = (yearValue: string) => {
    const newDate = new Date(displayDate);
    newDate.setFullYear(parseInt(yearValue, 10));
    setDisplayDate(newDate);
  }

  const handlePrevMonth = () => setDisplayDate(subMonths(displayDate, 1));
  const handleNextMonth = () => setDisplayDate(addMonths(displayDate, 1));

  const firstDayOfMonth = startOfMonth(displayDate);
  const daysInMonth = getDaysInMonth(displayDate);
  const startingDayOfWeek = firstDayOfMonth.getDay();

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const placeholders = Array.from({ length: startingDayOfWeek }, (_, i) => i);


  return (
    <div className={cn("p-3", className)}>
        <div className="flex justify-between items-center mb-4">
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={handlePrevMonth}>
                <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex gap-2">
                 <Select
                    value={getMonth(displayDate).toString()}
                    onValueChange={handleMonthChange}
                >
                    <SelectTrigger className="w-[120px] focus:ring-0">
                        <SelectValue placeholder="Month" />
                    </SelectTrigger>
                    <SelectContent>
                        {months.map(month => (
                            <SelectItem key={month.value} value={month.value.toString()}>{month.label}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                 <Select
                    value={getYear(displayDate).toString()}
                    onValueChange={handleYearChange}
                >
                    <SelectTrigger className="w-[80px] focus:ring-0">
                        <SelectValue placeholder="Year" />
                    </SelectTrigger>
                    <SelectContent>
                        {years.map(year => (
                            <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={handleNextMonth}>
                <ChevronRight className="h-4 w-4" />
            </Button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-sm">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(day => (
                <div key={day} className="font-medium text-muted-foreground">{day}</div>
            ))}
            {placeholders.map(i => <div key={`placeholder-${i}`} />)}
            {days.map(day => {
                const dayDate = setDate(displayDate, day);
                const isSelected = selected && isSameDay(dayDate, selected);
                const isToday = isTodayDateFns(dayDate);

                return (
                    <Button
                        key={day}
                        variant="ghost"
                        size="icon"
                        className={cn(
                            "h-9 w-9 p-0 font-normal",
                            isSelected && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                            isToday && !isSelected && "bg-accent text-accent-foreground"
                        )}
                        onClick={() => onSelect?.(dayDate)}
                    >
                        {day}
                    </Button>
                )
            })}
        </div>
    </div>
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
