
"use client";

import { useTheme } from "@/components/theme-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Moon, Sun, Monitor, Palette, BellRing, Shapes, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/use-auth";
import { CategoryManager } from "@/components/settings/category-manager";
import { StockOptionManager } from "@/components/settings/stock-option-manager";

const themes = [
  { name: 'Default Blue', class: 'theme-default-blue', color: 'hsl(217 91% 60%)' },
  { name: 'Rose Quartz', class: 'theme-rose-quartz', color: 'hsl(350 83% 71%)' },
  { name: 'Emerald Green', class: 'theme-emerald-green', color: 'hsl(145 58% 50%)' },
  { name: 'Golden Sand', class: 'theme-golden-sand', color: 'hsl(43 94% 69%)' },
  { name: 'Amethyst Purple', class: 'theme-amethyst-purple', color: 'hsl(271 76% 54%)' },
  { name: 'Slate Gray', class: 'theme-slate-gray', color: 'hsl(215 28% 47%)' },
  { name: 'Ruby Red', class: 'theme-ruby-red', color: 'hsl(0 72% 51%)' },
  { name: 'Forest Green', class: 'theme-forest-green', color: 'hsl(120 39% 49%)' },
  { name: 'Cinnamon Brown', class: 'theme-cinnamon-brown', color: 'hsl(28 65% 52%)' },
];

export default function SettingsPage() {
  const { theme, setTheme, color, setColor } = useTheme();
  const { user } = useAuth();

  return (
    <div className="p-4 md:p-8 space-y-8">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Settings</CardTitle>
          <CardDescription>
            Manage your account and application preferences.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Appearance</h3>
            <p className="text-sm text-muted-foreground">
              Customize the look and feel of the application.
            </p>
            <RadioGroup
              value={theme}
              onValueChange={setTheme}
              className="grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <div>
                <RadioGroupItem value="light" id="light" className="peer sr-only" />
                <Label
                  htmlFor="light"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  <Sun className="mb-2 h-6 w-6" />
                  Light
                </Label>
              </div>
              <div>
                <RadioGroupItem value="dark" id="dark" className="peer sr-only" />
                <Label
                  htmlFor="dark"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  <Moon className="mb-2 h-6 w-6" />
                  Dark
                </Label>
              </div>
              <div>
                <RadioGroupItem value="system" id="system" className="peer sr-only" />
                <Label
                  htmlFor="system"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  <Monitor className="mb-2 h-6 w-6" />
                  System
                </Label>
              </div>
            </RadioGroup>
          </div>
           <div className="space-y-4">
            <h3 className="text-lg font-medium flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Color
            </h3>
            <p className="text-sm text-muted-foreground">
                Select a color theme for the application.
            </p>
             <div className="flex flex-wrap gap-4">
               {themes.map((t) => (
                    <Button
                        key={t.name}
                        variant={color === t.class ? "default" : "outline"}
                        onClick={() => setColor(t.class)}
                        className="flex items-center gap-2"
                    >
                       <span className="h-4 w-4 rounded-full" style={{ backgroundColor: t.color }} />
                       {t.name}
                    </Button>
                ))}
            </div>
          </div>
           <Separator />
           <div className="space-y-4">
            <h3 className="text-lg font-medium flex items-center gap-2">
                <BellRing className="h-5 w-5" />
                Notifications
            </h3>
            <p className="text-sm text-muted-foreground">
                Configure how you receive notifications.
            </p>
            <div className="space-y-4">
                <div className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                        <Label htmlFor="email-notifications" className="text-base">Email Notifications</Label>
                        <p className="text-sm text-muted-foreground">Receive notifications via your registered email.</p>
                    </div>
                    <Switch id="email-notifications" defaultChecked />
                </div>
                 <div className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                        <Label htmlFor="announcement-notifications" className="text-base">New Announcement Alerts</Label>
                        <p className="text-sm text-muted-foreground">Get notified immediately when a new announcement is posted.</p>
                    </div>
                    <Switch id="announcement-notifications" defaultChecked />
                </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {user?.role === 'admin' && (
        <>
          <Card className="max-w-2xl mx-auto">
              <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                      <Shapes className="h-5 w-5" />
                      Calendar Event Categories
                  </CardTitle>
                  <CardDescription>
                      Manage the categories and colors for calendar events.
                  </CardDescription>
              </CardHeader>
              <CardContent>
                  <CategoryManager />
              </CardContent>
          </Card>
           <Card className="max-w-2xl mx-auto">
              <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                      <Package className="h-5 w-5" />
                      Indent Management Options
                  </CardTitle>
                  <CardDescription>
                      Manage categories, units, and locations for stock items.
                  </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                 <div>
                    <h4 className="font-medium mb-2">Stock Categories</h4>
                    <StockOptionManager optionType="category" />
                 </div>
                  <Separator />
                 <div>
                    <h4 className="font-medium mb-2">Stock Units</h4>
                    <StockOptionManager optionType="unit" />
                 </div>
                  <Separator />
                 <div>
                    <h4 className="font-medium mb-2">Stock Locations</h4>
                    <StockOptionManager optionType="location" />
                 </div>
              </CardContent>
          </Card>
        </>
      )}

    </div>
  );
}
