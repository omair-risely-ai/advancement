"use client";

import { useState, useMemo } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import {
  advisorPrompts,
  advisorPromptCategories,
  searchPrompts,
  getPromptsByCategory,
  type PromptItem,
} from "@/lib/prompts/advisor-prompts";
import {
  Users,
  Search,
  AlertTriangle,
  GraduationCap,
  Shuffle,
  Calendar,
  LifeBuoy,
  ChevronRight,
  Sparkles,
  BookOpen,
  DollarSign,
  LayoutGrid,
} from "lucide-react";

interface PromptLibraryDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectPrompt: (prompt: string) => void;
  agentType?: 'advisor' | 'advancement';
}

/**
 * Get icon component for a category
 */
function getCategoryIcon(iconName: string) {
  const icons: Record<string, React.ReactNode> = {
    users: <Users className="h-4 w-4" />,
    search: <Search className="h-4 w-4" />,
    "alert-triangle": <AlertTriangle className="h-4 w-4" />,
    "graduation-cap": <GraduationCap className="h-4 w-4" />,
    shuffle: <Shuffle className="h-4 w-4" />,
    calendar: <Calendar className="h-4 w-4" />,
    "life-buoy": <LifeBuoy className="h-4 w-4" />,
    "book-open": <BookOpen className="h-4 w-4" />,
    "dollar-sign": <DollarSign className="h-4 w-4" />,
  };
  return icons[iconName] || <Sparkles className="h-4 w-4" />;
}

export function PromptLibraryDrawer({
  open,
  onOpenChange,
  onSelectPrompt,
  agentType = 'advisor',
}: PromptLibraryDrawerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Define advancement category IDs
  const advancementCategories = useMemo(() => [
    "donor-lookup",
    "gift-analysis",
    "major-gifts",
    "campaign-tracking",
    "stewardship",
    "portfolio-management",
    "revenue-assurance",
    "prospect-research",
    "email-outreach",
    "reporting",
    "board-alumni",
    "data-management",
    "special-queries",
    "quick-actions",
    "industry-terms"
  ], []);

  // Filter categories and prompts based on agent type
  const filteredCategories = useMemo(() => {
    if (agentType === 'advancement') {
      return advisorPromptCategories.filter(cat => advancementCategories.includes(cat.id));
    }
    // For advisor, exclude advancement categories
    return advisorPromptCategories.filter(cat => !advancementCategories.includes(cat.id));
  }, [agentType, advancementCategories]);

  const allFilteredPrompts = useMemo(() => {
    if (agentType === 'advancement') {
      return advisorPrompts.filter(prompt => advancementCategories.includes(prompt.category));
    }
    // For advisor, exclude advancement prompts
    return advisorPrompts.filter(prompt => !advancementCategories.includes(prompt.category));
  }, [agentType, advancementCategories]);

  // Filter prompts based on search and category
  const filteredPrompts = useMemo(() => {
    if (searchQuery) {
      // Search within the agent-type filtered prompts
      const normalizedQuery = searchQuery.toLowerCase().trim();
      return allFilteredPrompts.filter(
        (p) =>
          p.title.toLowerCase().includes(normalizedQuery) ||
          p.description.toLowerCase().includes(normalizedQuery) ||
          p.tags.some((tag) => tag.includes(normalizedQuery))
      );
    }
    if (selectedCategory) {
      return getPromptsByCategory(selectedCategory);
    }
    return allFilteredPrompts;
  }, [searchQuery, selectedCategory, allFilteredPrompts]);

  // Get current category info
  const currentCategory = selectedCategory
    ? filteredCategories.find((c) => c.id === selectedCategory)
    : null;

  const handlePromptClick = (prompt: PromptItem) => {
    onSelectPrompt(prompt.prompt);
    onOpenChange(false);
    setSearchQuery("");
    setSelectedCategory(null);
  };

  const handleBack = () => {
    setSelectedCategory(null);
    setSearchQuery("");
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-lg">
        <SheetHeader className="pb-4">
          <SheetTitle className="flex items-center gap-2 text-black dark:text-white">
            <Sparkles className="h-5 w-5 text-blue-400" />
            Prompt Library
          </SheetTitle>
          <SheetDescription className="text-black dark:text-white">
            Pre-built prompts to help you work with the AI {agentType === 'advancement' ? 'Advancement' : 'Advisor'}
          </SheetDescription>
        </SheetHeader>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: 'var(--text-tertiary)' }} />
          <Input
            placeholder="Search prompts..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (e.target.value) setSelectedCategory(null);
            }}
            className="pl-9 border-[var(--stroke)]"
            style={{ background: 'var(--surface)', color: 'var(--text-primary)' }}
          />
        </div>

        <ScrollArea className="h-[calc(100vh-200px)]">
          {/* Show categories when no search and no category selected */}
          {!searchQuery && !selectedCategory && (
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: 'var(--text-tertiary)' }}>
                Categories
              </p>
              {filteredCategories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-lg text-left",
                    "hover:opacity-90 transition-colors",
                    "border border-transparent hover:border-[var(--stroke)]"
                  )}
                  style={{ background: 'var(--surface)' }}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ background: 'var(--white)', color: 'var(--text-secondary)' }}>
                    {getCategoryIcon(category.icon)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium" style={{ color: 'var(--text-primary)' }}>{category.name}</p>
                    <p className="text-xs truncate" style={{ color: 'var(--text-tertiary)' }}>
                      {category.description}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4" style={{ color: 'var(--text-tertiary)' }} />
                </button>
              ))}
            </div>
          )}

          {/* Show prompts when category is selected or searching */}
          {(selectedCategory || searchQuery) && (
            <div className="space-y-2">
              {/* Back button for category view */}
              {selectedCategory && !searchQuery && (
                <button
                  onClick={handleBack}
                  className="flex items-center gap-2 text-sm mb-3 hover:opacity-80"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <ChevronRight className="h-4 w-4 rotate-180" />
                  Back to categories
                </button>
              )}

              {/* Category header */}
              {currentCategory && !searchQuery && (
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: 'var(--surface)', color: 'var(--text-secondary)' }}>
                    {getCategoryIcon(currentCategory.icon)}
                  </div>
                  <div>
                    <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
                      {currentCategory.name}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                      {filteredPrompts.length} prompts
                    </p>
                  </div>
                </div>
              )}

              {/* Search results header */}
              {searchQuery && (
                <p className="text-xs mb-3" style={{ color: 'var(--text-tertiary)' }}>
                  {filteredPrompts.length} result
                  {filteredPrompts.length !== 1 ? "s" : ""} for &quot;{searchQuery}&quot;
                </p>
              )}

              {/* Prompt list */}
              {filteredPrompts.length === 0 ? (
                <div className="text-center py-8">
                  <p style={{ color: 'var(--text-tertiary)' }}>No prompts found</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredPrompts.map((prompt) => (
                    <button
                      key={prompt.id}
                      onClick={() => handlePromptClick(prompt)}
                      className={cn(
                        "w-full text-left p-3 rounded-lg",
                        "hover:opacity-90 transition-colors",
                        "border border-transparent hover:border-[var(--stroke)]",
                        "group"
                      )}
                      style={{ background: 'var(--surface)' }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-medium group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                            {prompt.title}
                            {prompt.hasCanvas && (
                              <span className="inline-flex items-center gap-1 rounded bg-blue-500/20 px-1.5 py-0.5 text-[10px] font-medium text-blue-600 dark:text-blue-400">
                                <LayoutGrid className="h-3 w-3" />
                                Canvas
                              </span>
                            )}
                          </p>
                          <p className="text-sm mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
                            {prompt.description}
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 mt-1" style={{ color: 'var(--text-tertiary)' }} />
                      </div>
                      <p className="text-xs mt-2 line-clamp-2" style={{ color: 'var(--text-tertiary)', opacity: 0.7 }}>
                        {prompt.prompt}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
