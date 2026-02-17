import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Typography, Badge } from '@/components/ui-elements';
import type { PriorityLevel } from '@/components/ui-elements';
import { TEXT_TRUNCATION } from '@/constants';
import { getValidContent } from '@/utils';
import { cn } from '@/lib/utils';
import MarkdownChat from '@/components/layout/MarkdownChat';

export interface AlertBannerProps {
  content: string;
  priority: PriorityLevel;
  className?: string;
}

const AlertCard: React.FC<AlertBannerProps> = ({ content, priority, className }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showButton, setShowButton] = useState(false);
  const [truncatedText, setTruncatedText] = useState('');
  const contentRef = useRef<HTMLDivElement>(null);

  // Find how much text fits within the height limit
  const findTruncatedText = useCallback(() => {
    if (!contentRef.current || !content) {
      setShowButton(false);
      setTruncatedText('');
      return;
    }

    const element = contentRef.current;
    const idealHeight = TEXT_TRUNCATION.IDEAL_HEIGHT;

    // Create a temporary element for measurement
    const tempElement = document.createElement('div');
    tempElement.style.position = 'absolute';
    tempElement.style.visibility = 'hidden';
    tempElement.style.width = element.offsetWidth + 'px';
    tempElement.style.font = window.getComputedStyle(element).font;
    tempElement.style.lineHeight = window.getComputedStyle(element).lineHeight;
    tempElement.style.padding = window.getComputedStyle(element).padding;

    document.body.appendChild(tempElement);

    // Test if full text fits
    tempElement.textContent = content;
    const fullHeight = tempElement.scrollHeight;

    if (fullHeight <= idealHeight) {
      // Text fits completely
      setShowButton(false);
      setTruncatedText('');
      document.body.removeChild(tempElement);
      return;
    }

    // Binary search to find the longest text that fits
    let start = 0;
    let end = content.length;
    let bestFit = '';

    while (start <= end) {
      const mid = Math.floor((start + end) / 2);
      const testText = content.substring(0, mid) + '...';

      tempElement.textContent = testText;
      const testHeight = tempElement.scrollHeight;

      if (testHeight <= idealHeight) {
        bestFit = content.substring(0, mid);
        start = mid + 1;
      } else {
        end = mid - 1;
      }
    }

    document.body.removeChild(tempElement);

    if (bestFit.length < content.length) {
      setTruncatedText(bestFit + '...');
      setShowButton(true);
    } else {
      setTruncatedText('');
      setShowButton(false);
    }
  }, [content]);

  // Check truncation on content change and window resize
  useEffect(() => {
    findTruncatedText();

    window.addEventListener('resize', findTruncatedText);
    return () => window.removeEventListener('resize', findTruncatedText);
  }, [findTruncatedText]);

  // Toggle between expanded and collapsed states
  const handleToggleExpansion = useCallback(() => {
    setIsExpanded(!isExpanded);
  }, [isExpanded]);

  return (
    <div
      className={cn(
        "flex items-center justify-between rounded-lg p-3 gap-3 w-full box-border",
        "max-md:flex-col max-md:items-start max-md:gap-2",
        "max-[480px]:p-2 max-[480px]:gap-1.5",
        className
      )}
      style={{ background: 'var(--warning-bg)' }}
    >
      <div className="flex-1 flex flex-col gap-2">
        <div ref={contentRef} style={{ color: 'var(--text-primary)' }}>
          <MarkdownChat
            content={getValidContent(isExpanded ? content : truncatedText || content)}
          />
        </div>
        {showButton && (
          <button
            className="bg-transparent border-none py-1 px-0 cursor-pointer self-start transition-opacity duration-200 hover:opacity-70"
            onClick={handleToggleExpansion}
            type="button"
          >
            <Typography variant="p5" weight="medium" style={{ color: 'var(--primary-purple)' }}>
              {isExpanded ? 'See less' : 'See more'}
            </Typography>
          </button>
        )}
      </div>
      <div className="shrink-0">
        <Badge priority={priority} />
      </div>
    </div>
  );
};

export default AlertCard;
