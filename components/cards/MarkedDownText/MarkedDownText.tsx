import React from 'react';
import ReactMarkdown from 'react-markdown';
import { cn } from '@/lib/utils';

export interface MarkedDownTextProps {
  /**
   * The markdown text content to render
   */
  text: string;
  /**
   * Additional CSS class name
   */
  className?: string;
}

const MarkedDownText: React.FC<MarkedDownTextProps> = ({ text, className = '' }) => {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 box-border",
        "[&_p]:m-0 [&_p]:mb-3 [&_p]:leading-[1.6] [&_p:last-child]:mb-0",
        "[&_h1]:mt-4 [&_h1]:mb-2 [&_h1]:font-semibold [&_h1:first-child]:mt-0",
        "[&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:font-semibold [&_h2:first-child]:mt-0",
        "[&_h3]:mt-4 [&_h3]:mb-2 [&_h3]:font-semibold [&_h3:first-child]:mt-0",
        "[&_h4]:mt-4 [&_h4]:mb-2 [&_h4]:font-semibold [&_h4:first-child]:mt-0",
        "[&_h5]:mt-4 [&_h5]:mb-2 [&_h5]:font-semibold [&_h5:first-child]:mt-0",
        "[&_h6]:mt-4 [&_h6]:mb-2 [&_h6]:font-semibold [&_h6:first-child]:mt-0",
        "[&_ul]:my-2 [&_ul]:pl-6",
        "[&_ol]:my-2 [&_ol]:pl-6",
        "[&_li]:my-1",
        "[&_code]:py-[2px] [&_code]:px-[6px] [&_code]:rounded [&_code]:font-mono [&_code]:text-[0.9em]",
        "[&_pre]:p-3 [&_pre]:rounded-md [&_pre]:overflow-x-auto",
        "[&_pre_code]:p-0 [&_pre_code]:bg-transparent",
        "[&_strong]:font-semibold",
        "[&_em]:italic",
        "[&_a]:no-underline hover:[&_a]:underline",
        "[&_blockquote]:my-3 [&_blockquote]:pl-4 [&_blockquote]:border-l-4",
        className
      )}
      style={{
        color: 'var(--text-primary)'
      }}
    >
      <ReactMarkdown
        components={{
          p: ({ node, ...props }) => <p style={{ color: 'var(--text-primary)' }} {...props} />,
          h1: ({ node, ...props }) => <h1 style={{ color: 'var(--text-primary)' }} {...props} />,
          h2: ({ node, ...props }) => <h2 style={{ color: 'var(--text-primary)' }} {...props} />,
          h3: ({ node, ...props }) => <h3 style={{ color: 'var(--text-primary)' }} {...props} />,
          h4: ({ node, ...props }) => <h4 style={{ color: 'var(--text-primary)' }} {...props} />,
          h5: ({ node, ...props }) => <h5 style={{ color: 'var(--text-primary)' }} {...props} />,
          h6: ({ node, ...props }) => <h6 style={{ color: 'var(--text-primary)' }} {...props} />,
          li: ({ node, ...props }) => <li style={{ color: 'var(--text-primary)' }} {...props} />,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          code: ({ inline, ...props }: any) =>
            inline ? <code style={{ background: 'var(--surface-secondary)' }} {...props} /> : <code {...props} />,
          pre: ({ node, ...props }) => <pre style={{ background: 'var(--surface-secondary)' }} {...props} />,
          a: ({ node, ...props }) => <a style={{ color: 'var(--primary)' }} {...props} />,
          blockquote: ({ node, ...props }) => <blockquote style={{ borderLeftColor: 'var(--stroke)', color: 'var(--text-secondary)' }} {...props} />,
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
};

export default MarkedDownText;
