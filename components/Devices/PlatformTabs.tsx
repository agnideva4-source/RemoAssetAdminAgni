"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FaApple, FaWindows, FaAndroid, FaLinux, FaHeadphones } from "react-icons/fa";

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
        <TabsTrigger value="apple">
          <FaApple className="h-5 w-5" />
        </TabsTrigger>
        <TabsTrigger value="windows">
          <FaWindows className="h-5 w-5" />
        </TabsTrigger>
        <TabsTrigger value="android">
          <FaAndroid className="h-5 w-5" />
        </TabsTrigger>
        <TabsTrigger value="linux">
          <FaLinux className="h-5 w-5" />
        </TabsTrigger>
        <TabsTrigger value="accessories">
          <FaHeadphones className="h-5 w-5" />
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}

