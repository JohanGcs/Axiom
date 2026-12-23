import { House, CalendarDays, SquareCheck, Layers, Target, ChartNoAxesColumn,
  Settings, CalendarRange } from "lucide-react";

export const primary = ["today", "calendar", "tasks", "projects"] as const;
export const secondary = ["focus", "insights", "settings"] as const;
export const icons = {
  today: House, calendar: CalendarDays, tasks: SquareCheck, projects: Layers,
  focus: Target, insights: ChartNoAxesColumn, settings: Settings, planner: CalendarRange,
};
export type Section = keyof typeof icons;

export function activeSection(path: string) {
  return (Object.keys(icons) as Section[]).find(key => path.split("/")[1] === key);
}
