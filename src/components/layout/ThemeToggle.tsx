import * as React from "react";
import { useTheme } from "next-themes";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  return (
    <div className="flex items-center space-x-2">
      <Switch id="theme-toggle" checked={theme === "dark"} onCheckedChange={toggleTheme} />
      <Label htmlFor="theme-toggle">Dark Mode</Label>
    </div>
  );
}
