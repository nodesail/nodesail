"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export type CalendarProps = {
  mode?: "single" | "range"
  selected?: Date
  onSelect?: (date: Date | undefined) => void
  className?: string
  disabled?: (date: Date) => boolean
}

function Calendar({
  mode = "single",
  selected,
  onSelect,
  className,
  disabled,
}: CalendarProps) {
  const [currentMonth, setCurrentMonth] = React.useState(selected || new Date())

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ]

  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 100 }, (_, i) => currentYear - 50 + i)

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    return { daysInMonth, startingDayOfWeek }
  }

  const handleMonthChange = (monthIndex: string) => {
    const newDate = new Date(currentMonth)
    newDate.setMonth(parseInt(monthIndex))
    setCurrentMonth(newDate)
  }

  const handleYearChange = (year: string) => {
    const newDate = new Date(currentMonth)
    newDate.setFullYear(parseInt(year))
    setCurrentMonth(newDate)
  }

  const handleDateClick = (day: number) => {
    const newDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
    if (disabled && disabled(newDate)) return
    onSelect?.(newDate)
  }

  const isSelected = (day: number) => {
    if (!selected) return false
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
    return (
      date.getDate() === selected.getDate() &&
      date.getMonth() === selected.getMonth() &&
      date.getFullYear() === selected.getFullYear()
    )
  }

  const isToday = (day: number) => {
    const today = new Date()
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    )
  }

  const isDisabled = (day: number) => {
    if (!disabled) return false
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
    return disabled(date)
  }

  const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentMonth)

  // Create array of days with empty slots for alignment
  const days = []
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(null)
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i)
  }

  return (
    <div className={cn("p-3", className)}>
      {/* Header with Month/Year Dropdowns */}
      <div className="flex items-center justify-center gap-3 mb-4">
        <Select value={currentMonth.getMonth().toString()} onValueChange={handleMonthChange}>
          <SelectTrigger className="h-9 text-sm w-[130px] font-medium border-2 hover:border-primary/50 transition-colors">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="max-h-[300px]" onWheel={(e) => e.stopPropagation()}>
            {months.map((m, i) => (
              <SelectItem 
                key={i} 
                value={i.toString()} 
                className="text-sm font-medium cursor-pointer hover:bg-accent"
              >
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Select value={currentMonth.getFullYear().toString()} onValueChange={handleYearChange}>
          <SelectTrigger className="h-9 text-sm w-[95px] font-medium border-2 hover:border-primary/50 transition-colors">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="max-h-[300px]" onWheel={(e) => e.stopPropagation()}>
            {years.map((y) => (
              <SelectItem 
                key={y} 
                value={y.toString()} 
                className="text-sm font-medium cursor-pointer hover:bg-accent"
              >
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => (
          <div key={index} className="flex items-center justify-center">
            {day === null ? (
              <div className="h-8 w-8" />
            ) : (
              <button
                onClick={() => handleDateClick(day)}
                disabled={isDisabled(day)}
                className={cn(
                  "h-8 w-8 rounded-md text-sm font-normal transition-all duration-200",
                  "hover:bg-primary/10 hover:text-primary hover:scale-105",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected(day) && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground hover:scale-100",
                  isToday(day) && !isSelected(day) && "bg-accent text-accent-foreground font-semibold border-2 border-primary/20",
                  isDisabled(day) && "text-muted-foreground opacity-50 cursor-not-allowed hover:bg-transparent hover:scale-100"
                )}
              >
                {day}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

Calendar.displayName = "Calendar"

export { Calendar }
