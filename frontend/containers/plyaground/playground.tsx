"use client";
import React, { useEffect, useState } from "react";

import {
  SearchableSelect,
  SelectOption,
} from "@/components/common/searchable-select";
import { TabLinks, TabItem } from "@/components/common/tab-links";
import { Text } from "@/components/common/text";
// import { LoginForm } from "@/components/forms/auth/login-form";

import { TextInputSearch } from "@/components/common/text-input-search";
import { Button } from "@/components/ui/button";

const Playground = () => {
  const [selectedOptions, setSelectedOptions] = useState<SelectOption[]>([]);
  const [asyncSelected, setAsyncSelected] = useState<SelectOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  // Tab configuration for demo
  const meetingTabs: TabItem[] = [
    { id: "requests", label: "Meeting Requests" },
    { id: "upcoming", label: "Upcoming Meetings" },
    { id: "history", label: "Meeting History" },
  ];

  const dashboardTabs: TabItem[] = [
    { id: "dashboard", label: "Dashboard" },
    { id: "analytics", label: "Analytics" },
    { id: "meetings", label: "Meetings" },
    { id: "queries", label: "Queries" },
    { id: "calendar", label: "Calendar" },
    { id: "files", label: "Files" },
    { id: "faqs", label: "FAQs" },
  ];

  const sampleOptions: SelectOption[] = [
    { value: "react", label: "React" },
    { value: "nextjs", label: "Next.js" },
    { value: "typescript", label: "TypeScript" },
    { value: "tailwind", label: "Tailwind CSS" },
    { value: "shadcn", label: "Shadcn/ui" },
    { value: "nodejs", label: "Node.js" },
    { value: "express", label: "Express.js" },
    { value: "mongodb", label: "MongoDB" },
    { value: "postgresql", label: "PostgreSQL" },
    { value: "prisma", label: "Prisma" },
  ];

  // Mock API data for different categories
  const mockApiData: Record<string, SelectOption[]> = {
    countries: [
      { value: "us", label: "United States" },
      { value: "ca", label: "Canada" },
      { value: "uk", label: "United Kingdom" },
      { value: "de", label: "Germany" },
      { value: "fr", label: "France" },
      { value: "jp", label: "Japan" },
      { value: "au", label: "Australia" },
      { value: "br", label: "Brazil" },
      { value: "in", label: "India" },
      { value: "cn", label: "China" },
    ],
    cities: [
      { value: "nyc", label: "New York City" },
      { value: "sf", label: "San Francisco" },
      { value: "la", label: "Los Angeles" },
      { value: "chicago", label: "Chicago" },
      { value: "miami", label: "Miami" },
      { value: "boston", label: "Boston" },
      { value: "seattle", label: "Seattle" },
      { value: "austin", label: "Austin" },
      { value: "denver", label: "Denver" },
      { value: "atlanta", label: "Atlanta" },
    ],
    skills: [
      { value: "javascript", label: "JavaScript" },
      { value: "python", label: "Python" },
      { value: "java", label: "Java" },
      { value: "csharp", label: "C#" },
      { value: "go", label: "Go" },
      { value: "rust", label: "Rust" },
      { value: "swift", label: "Swift" },
      { value: "kotlin", label: "Kotlin" },
      { value: "php", label: "PHP" },
      { value: "ruby", label: "Ruby" },
    ],
  };

  // Mock async search function
  const mockApiSearch = async (searchTerm: string): Promise<SelectOption[]> => {
    // Simulate API delay
    await new Promise((resolve) =>
      setTimeout(resolve, 500 + Math.random() * 300)
    );

    const allOptions = [
      ...mockApiData.countries,
      ...mockApiData.cities,
      ...mockApiData.skills,
    ];

    return allOptions.filter(
      (option) =>
        option.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
        option.value.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  useEffect(() => {
    setTimeout(() => {
      setIsLoading(true);
    }, 1000);
  }, []);

  return (
    <div className="flex flex-1 gap-8 p-6">
      <div className="flex flex-col gap-6 flex-1">
        <div className="space-y-4">
          <Text variant="heading">Component Playground</Text>
          <Text color="muted">Testing various UI components</Text>
        </div>

        <div className="space-y-4">
          <Text variant="title">Tabs Component</Text>
          <div className="space-y-6">
            {/* Meeting Tabs Example (matching the provided design) */}
            <div>
              <Text variant="label" className="mb-3">
                Meeting Tabs (From Design)
              </Text>
              <TabLinks
                tabs={meetingTabs}
                defaultTab="requests"
                urlParam="meeting"
                onTabChange={(tabId) =>
                  console.log("Meeting tab changed:", tabId)
                }
              />
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                <Text variant="caption" color="muted">
                  Content for the selected tab would go here. Check URL params
                  to see tab state.
                </Text>
              </div>
            </div>

            {/* Dashboard Navigation Example */}
            <div>
              <Text variant="label" className="mb-3">
                Dashboard Navigation
              </Text>
              <TabLinks
                tabs={dashboardTabs}
                defaultTab="dashboard"
                urlParam="section"
                className="mb-4"
                onTabChange={(tabId) =>
                  console.log("Dashboard tab changed:", tabId)
                }
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <Text variant="title">Buttons</Text>
          <div className="flex gap-2 flex-wrap">
            <Button>Default</Button>
            <Button>Primary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
          </div>
        </div>

        <div className="space-y-4">
          <Text variant="title">Searchable Select</Text>
          <div className="space-y-4 max-w-md">
            <TextInputSearch />
          </div>
        </div>

        <div className="space-y-4">
          <Text variant="title">Searchable Select Examples</Text>
          <div className="space-y-6 max-w-md">
            {/* Static Options Example */}
            <div>
              <Text variant="label" className="mb-2">
                Static Options (Technologies)
              </Text>
              <Text variant="caption" color="muted" className="mb-2 block">
                Traditional static list with client-side filtering
              </Text>
              <SearchableSelect
                options={sampleOptions}
                selected={selectedOptions}
                onSelectionChange={setSelectedOptions}
                placeholder="Select technologies..."
                searchPlaceholder="Search technologies..."
                maxVisibleTags={3}
              />
              {selectedOptions.length > 0 && (
                <div className="mt-2 p-3 bg-muted/50 rounded-md">
                  <Text variant="caption" className="mb-1 block font-medium">
                    Selected:
                  </Text>
                  {selectedOptions.map((option) => (
                    <Text key={option.value} variant="caption" color="muted">
                      • {option.label}
                    </Text>
                  ))}
                </div>
              )}
            </div>

            {/* Async Search Example */}
            <div>
              <Text variant="label" className="mb-2">
                Async Search API
              </Text>
              <Text variant="caption" color="muted" className="mb-2 block">
                Dynamic options loaded from API with debounced search
              </Text>
              <SearchableSelect
                selected={asyncSelected}
                onSelectionChange={setAsyncSelected}
                onSearch={mockApiSearch}
                placeholder="Search countries, cities, or skills..."
                searchPlaceholder="Type to search API..."
                maxVisibleTags={3}
                debounceMs={400}
              />
              {/* {asyncSelected.length > 0 && (
                <div className='mt-2 p-3 bg-muted/50 rounded-md'>
                  <Text variant='caption' className='mb-1 block font-medium'>API Selected:</Text>
                  {asyncSelected.map((option) => (
                    <Text key={option.value} variant='caption' color='muted'>
                      • {option.label} ({option.value})
                    </Text>
                  ))}
                </div>
              )} */}
            </div>

            {/* Hybrid Example */}
            {/* <div>
              <Text variant='label' className='mb-2'>Hybrid Mode</Text>
              <Text variant='caption' color='muted' className='mb-2 block'>
                Static options + async search when typing
              </Text>
              <SearchableSelect
                options={sampleOptions.slice(0, 3)} // Initial static options
                selected={selectedOptions}
                onSelectionChange={setSelectedOptions}
                onSearch={mockApiSearch} // Also enables async search
                placeholder="Static + API search..."
                searchPlaceholder="Type for more options..."
                maxVisibleTags={4}
              />
            </div> */}

            {/* Disabled State */}
            {/* <div>
              <Text variant='label' className='mb-2'>Disabled State</Text>
              <SearchableSelect
                options={sampleOptions}
                selected={selectedOptions.slice(0, 2)}
                onSelectionChange={() => {}}
                placeholder="This is disabled..."
                disabled={true}
              />
            </div> */}
          </div>
        </div>
      </div>

      {/* <div className="flex flex-1">
        <LoginForm />
      </div> */}
    </div>
  );
};

export default Playground;
