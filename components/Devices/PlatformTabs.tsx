"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface PlatformTabsProps {
  activeTab: string;
  onTabChange: (value: string) => void;
}

export default function PlatformTabs({
  activeTab,
  onTabChange,
}: PlatformTabsProps) {
  return (
    <Tabs value={activeTab} onValueChange={onTabChange}>
      <TabsList className="grid w-full grid-cols-5">
        <TabsTrigger value="apple">Apple</TabsTrigger>
        <TabsTrigger value="windows">Windows</TabsTrigger>
        <TabsTrigger value="android">Android</TabsTrigger>
        <TabsTrigger value="linux">Linux</TabsTrigger>
        <TabsTrigger value="accessories">Accessories</TabsTrigger>
      </TabsList>
    </Tabs>
  );
}

