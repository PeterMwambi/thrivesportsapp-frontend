"use client";

import type { ReactNode } from "react";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from "@/src/components/ui/tabs";

export interface ContentTab {
  value: string;
  label: string;
  content: ReactNode;
}

interface ContentTabsProps {
  tabs: ContentTab[];
  defaultValue?: string;
}

export default function ContentTabs({ tabs, defaultValue }: ContentTabsProps) {
  return (
    <Tabs
      defaultValue={defaultValue ?? tabs[0]?.value}
      className="w-full gap-5"
    >
      <TabsList className="mx-4 inline-flex h-auto w-fit items-center justify-start gap-2 bg-transparent p-0">
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className="min-w-24 rounded-lg border border-transparent bg-light px-5 py-2.5 text-sm font-medium text-muted-foreground shadow-none transition-all hover:bg-muted hover:text-foreground data-[state=active]:border-primary/20 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-sm"
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>

      {tabs.map((tab) => (
        <TabsContent
          key={tab.value}
          value={tab.value}
          className="mt-0 outline-none"
        >
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
