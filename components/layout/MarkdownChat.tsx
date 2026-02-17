import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';

interface MarkdownChatProps {
  content: string | null | undefined;
}

interface CodeProps extends React.HTMLAttributes<HTMLElement> {
  className?: string;
  children?: React.ReactNode;
}

interface PreProps extends React.HTMLAttributes<HTMLPreElement> {
  children?: React.ReactNode;
}

interface ParagraphProps extends React.HTMLAttributes<HTMLParagraphElement> {
  children?: React.ReactNode;
}

function MarkdownChat({ content }: MarkdownChatProps) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeHighlight]}
      components={{
        code({ className, children, ...props }: CodeProps) {
          const match = /language-(\w+)/.exec(className || '');
          return match ? (
            <pre
              style={{
                overflowX: 'auto',
                maxWidth: '100%',
                minWidth: 0,
                width: '100%',
                whiteSpace: 'pre',
                wordWrap: 'normal',
                background: 'aliceblue',
                padding: '5px 10px',
                borderRadius: '6px',
                margin: '8px 0',
                boxSizing: 'border-box',
              }}
            >
              <code className={className} {...props}>
                {children}
              </code>
            </pre>
          ) : (
            <code className={className} {...props}>
              {children}
            </code>
          );
        },
        pre({ children, ...props }: PreProps) {
          return (
            <pre
              {...props}
              style={{
                overflowX: 'auto',
                width: '100%',
                maxWidth: '100%',
                minWidth: 0,
                whiteSpace: 'pre',
                wordWrap: 'normal',
                background: 'aliceblue',
                padding: '5px 10px',
                borderRadius: '6px',
                margin: '8px 0',
                boxSizing: 'border-box',
              }}
            >
              {children}
            </pre>
          );
        },
        p({ children, ...props }: ParagraphProps) {
          return (
            <p
              {...props}
              style={{
                margin: '0',
              }}
            >
              {children}
            </p>
          );
        },
      }}
    >
      {content}
    </ReactMarkdown>
  );
}

export default MarkdownChat;
