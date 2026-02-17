"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { ChatStatus } from "ai";
import {
  Loader2Icon,
  SendIcon,
  SquareIcon,
  XIcon,
  PaperclipIcon,
  MicIcon,
  MicOffIcon,
  GlobeIcon,
  PlusIcon,
  FileIcon,
  ImageIcon,
  X,
} from "lucide-react";
import type {
  ComponentProps,
  HTMLAttributes,
  KeyboardEventHandler,
  RefObject,
} from "react";
import {
  Children,
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";

// ============================================================================
// Types
// ============================================================================

export interface PromptInputMessage {
  text: string;
  files?: PromptInputAttachmentData[];
}

export interface PromptInputAttachmentData {
  id: string;
  file: File;
  preview?: string;
  type: "image" | "document" | "other";
}

interface PromptInputContextValue {
  // Text input
  input: string;
  setInput: (value: string) => void;
  // Attachments
  attachments: PromptInputAttachmentData[];
  addAttachment: (file: File) => void;
  removeAttachment: (id: string) => void;
  clearAttachments: () => void;
  // Speech
  isListening: boolean;
  setIsListening: (value: boolean) => void;
  // Submit
  onSubmit?: (message: PromptInputMessage) => void;
}

const PromptInputContext = createContext<PromptInputContextValue | undefined>(
  undefined
);

// ============================================================================
// Provider
// ============================================================================

export interface PromptInputProviderProps {
  children: React.ReactNode;
  onSubmit?: (message: PromptInputMessage) => void;
}

export const PromptInputProvider = ({
  children,
  onSubmit,
}: PromptInputProviderProps) => {
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<PromptInputAttachmentData[]>(
    []
  );
  const [isListening, setIsListening] = useState(false);

  const addAttachment = useCallback((file: File) => {
    const id = `attachment-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const type: PromptInputAttachmentData["type"] = file.type.startsWith(
      "image/"
    )
      ? "image"
      : file.type.includes("pdf") ||
          file.type.includes("document") ||
          file.type.includes("text")
        ? "document"
        : "other";

    // Create preview for images
    let preview: string | undefined;
    if (type === "image") {
      preview = URL.createObjectURL(file);
    }

    setAttachments((prev) => [...prev, { id, file, preview, type }]);
  }, []);

  const removeAttachment = useCallback((id: string) => {
    setAttachments((prev) => {
      const attachment = prev.find((a) => a.id === id);
      if (attachment?.preview) {
        URL.revokeObjectURL(attachment.preview);
      }
      return prev.filter((a) => a.id !== id);
    });
  }, []);

  const clearAttachments = useCallback(() => {
    setAttachments((prev) => {
      prev.forEach((a) => {
        if (a.preview) URL.revokeObjectURL(a.preview);
      });
      return [];
    });
  }, []);

  return (
    <PromptInputContext.Provider
      value={{
        input,
        setInput,
        attachments,
        addAttachment,
        removeAttachment,
        clearAttachments,
        isListening,
        setIsListening,
        onSubmit,
      }}
    >
      {children}
    </PromptInputContext.Provider>
  );
};

export const usePromptInputContext = () => {
  const context = useContext(PromptInputContext);
  if (!context) {
    throw new Error(
      "usePromptInputContext must be used within PromptInputProvider"
    );
  }
  return context;
};

// Controller hook for external control
export const usePromptInputController = () => {
  const context = usePromptInputContext();

  return {
    textInput: {
      value: context.input,
      setInput: context.setInput,
      clear: () => context.setInput(""),
    },
    attachments: {
      items: context.attachments,
      add: context.addAttachment,
      remove: context.removeAttachment,
      clear: context.clearAttachments,
    },
    speech: {
      isListening: context.isListening,
      setIsListening: context.setIsListening,
    },
  };
};

export type PromptInputProps = HTMLAttributes<HTMLFormElement>;

export const PromptInput = ({ className, ...props }: PromptInputProps) => (
  <form
    className={cn(
      "w-full divide-y rounded-xl border border-gray-200 dark:border-[#3a3a3a] bg-white dark:bg-transparent shadow-sm",
      className
    )}
    {...props}
  />
);

export type PromptInputTextareaProps = ComponentProps<typeof Textarea> & {
  minHeight?: number;
  maxHeight?: number;
};

import { forwardRef } from "react";

export const PromptInputTextarea = forwardRef<
  HTMLTextAreaElement,
  PromptInputTextareaProps
>(function PromptInputTextarea(
  {
    onChange,
    onKeyDown,
    className,
    placeholder = "What would you like to know?",
    ...props
  },
  ref
) {
  const handleKeyDown: KeyboardEventHandler<HTMLTextAreaElement> = (e) => {
    // Call custom onKeyDown first
    onKeyDown?.(e);

    // If prevented, don't handle Enter
    if (e.defaultPrevented) return;

    if (e.key === "Enter") {
      // Don't submit if IME composition is in progress
      if (e.nativeEvent.isComposing) {
        return;
      }

      if (e.shiftKey) {
        // Allow newline
        return;
      }

      // Submit on Enter (without Shift)
      e.preventDefault();
      const form = e.currentTarget.form;
      if (form) {
        form.requestSubmit();
      }
    }
  };

  return (
    <Textarea
      ref={ref}
      className={cn(
        "w-full resize-none rounded-none border-none p-3 shadow-none outline-none ring-0",
        "field-sizing-content max-h-[6lh] bg-transparent dark:bg-transparent",
        "focus-visible:ring-0",
        className
      )}
      name="message"
      onChange={(e) => {
        onChange?.(e);
      }}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      {...props}
    />
  );
});

export type PromptInputToolbarProps = HTMLAttributes<HTMLDivElement>;

export const PromptInputToolbar = ({
  className,
  ...props
}: PromptInputToolbarProps) => (
  <div
    className={cn("flex items-center justify-between p-1", className)}
    {...props}
  />
);

export type PromptInputToolsProps = HTMLAttributes<HTMLDivElement>;

export const PromptInputTools = ({
  className,
  ...props
}: PromptInputToolsProps) => (
  <div
    className={cn(
      "flex items-center gap-1",
      "[&_button:first-child]:rounded-bl-xl",
      className
    )}
    {...props}
  />
);

export type PromptInputButtonProps = ComponentProps<typeof Button>;

export const PromptInputButton = ({
  variant = "ghost",
  className,
  size,
  ...props
}: PromptInputButtonProps) => {
  const newSize =
    size ?? Children.count(props.children) > 1 ? "default" : "icon";

  return (
    <Button
      className={cn(
        "shrink-0 gap-1.5 rounded-lg",
        variant === "ghost" && "text-muted-foreground",
        newSize === "default" && "px-3",
        className
      )}
      size={newSize}
      type="button"
      variant={variant}
      {...props}
    />
  );
};

export type PromptInputSubmitProps = ComponentProps<typeof Button> & {
  status?: ChatStatus;
};

export const PromptInputSubmit = ({
  className,
  variant = "default",
  size = "icon",
  status,
  children,
  ...props
}: PromptInputSubmitProps) => {
  let Icon = <SendIcon className="size-4" />;

  if (status === "submitted") {
    Icon = <Loader2Icon className="size-4 animate-spin" />;
  } else if (status === "streaming") {
    Icon = <SquareIcon className="size-4" />;
  } else if (status === "error") {
    Icon = <XIcon className="size-4" />;
  }

  return (
    <Button
      className={cn("gap-1.5 rounded-lg", className)}
      size={size}
      type="submit"
      variant={variant}
      {...props}
    >
      {children ?? Icon}
    </Button>
  );
};

export type PromptInputModelSelectProps = ComponentProps<typeof Select>;

export const PromptInputModelSelect = (props: PromptInputModelSelectProps) => (
  <Select {...props} />
);

export type PromptInputModelSelectTriggerProps = ComponentProps<
  typeof SelectTrigger
>;

export const PromptInputModelSelectTrigger = ({
  className,
  ...props
}: PromptInputModelSelectTriggerProps) => (
  <SelectTrigger
    className={cn(
      "border-none bg-transparent font-medium text-muted-foreground shadow-none transition-colors",
      'hover:bg-accent hover:text-foreground [&[aria-expanded="true"]]:bg-accent [&[aria-expanded="true"]]:text-foreground',
      className
    )}
    {...props}
  />
);

export type PromptInputModelSelectContentProps = ComponentProps<
  typeof SelectContent
>;

export const PromptInputModelSelectContent = ({
  className,
  ...props
}: PromptInputModelSelectContentProps) => (
  <SelectContent className={cn(className)} {...props} />
);

export type PromptInputModelSelectItemProps = ComponentProps<typeof SelectItem>;

export const PromptInputModelSelectItem = ({
  className,
  ...props
}: PromptInputModelSelectItemProps) => (
  <SelectItem className={cn(className)} {...props} />
);

export type PromptInputModelSelectValueProps = ComponentProps<
  typeof SelectValue
>;

export const PromptInputModelSelectValue = ({
  className,
  ...props
}: PromptInputModelSelectValueProps) => (
  <SelectValue className={cn(className)} {...props} />
);

// ============================================================================
// Body & Footer (structural wrappers)
// ============================================================================

export type PromptInputBodyProps = HTMLAttributes<HTMLDivElement>;

export const PromptInputBody = ({
  className,
  ...props
}: PromptInputBodyProps) => (
  <div className={cn("flex-1", className)} {...props} />
);

export type PromptInputFooterProps = HTMLAttributes<HTMLDivElement>;

export const PromptInputFooter = ({
  className,
  ...props
}: PromptInputFooterProps) => (
  <div
    className={cn("flex items-center justify-between p-1 border-t border-gray-200 dark:border-[#3a3a3a]", className)}
    {...props}
  />
);

// ============================================================================
// Attachments
// ============================================================================

export type PromptInputAttachmentsProps = HTMLAttributes<HTMLDivElement> & {
  attachments?: PromptInputAttachmentData[];
  onRemove?: (id: string) => void;
};

export const PromptInputAttachments = ({
  className,
  attachments,
  onRemove,
  ...props
}: PromptInputAttachmentsProps) => {
  if (!attachments || attachments.length === 0) return null;

  return (
    <div
      className={cn(
        "flex flex-wrap gap-2 p-2 border-b border-gray-200 dark:border-[#3a3a3a]",
        className
      )}
      {...props}
    >
      {attachments.map((attachment) => (
        <PromptInputAttachment
          key={attachment.id}
          data={attachment}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
};

export type PromptInputAttachmentProps = {
  data: PromptInputAttachmentData;
  onRemove?: (id: string) => void;
  className?: string;
};

export const PromptInputAttachment = ({
  data,
  onRemove,
  className,
}: PromptInputAttachmentProps) => {
  return (
    <div
      className={cn(
        "relative group flex items-center gap-2 px-2 py-1.5 rounded-lg bg-gray-100 dark:bg-[#3a3a3a] text-xs",
        className
      )}
    >
      {data.type === "image" && data.preview ? (
        <img
          src={data.preview}
          alt={data.file.name}
          className="w-8 h-8 rounded object-cover"
        />
      ) : (
        <div className="w-8 h-8 rounded bg-gray-200 dark:bg-[#4a4a4a] flex items-center justify-center">
          {data.type === "document" ? (
            <FileIcon className="w-4 h-4 text-gray-500" />
          ) : (
            <FileIcon className="w-4 h-4 text-gray-500" />
          )}
        </div>
      )}
      <span className="max-w-[100px] truncate text-gray-700 dark:text-[#e5e5e5]/80">
        {data.file.name}
      </span>
      {onRemove && (
        <button
          type="button"
          onClick={() => onRemove(data.id)}
          className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gray-500 dark:bg-gray-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </div>
  );
};

// ============================================================================
// Action Menu (for attachments dropdown)
// ============================================================================

export type PromptInputActionMenuProps = {
  children: React.ReactNode;
};

export const PromptInputActionMenu = ({ children }: PromptInputActionMenuProps) => {
  return <Popover>{children}</Popover>;
};

export type PromptInputActionMenuTriggerProps = ComponentProps<typeof Button>;

export const PromptInputActionMenuTrigger = ({
  className,
  children,
  ...props
}: PromptInputActionMenuTriggerProps) => {
  return (
    <PopoverTrigger asChild>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(
          "shrink-0 rounded-lg text-muted-foreground hover:text-foreground",
          className
        )}
        {...props}
      >
        {children ?? <PlusIcon className="w-4 h-4" />}
      </Button>
    </PopoverTrigger>
  );
};

export type PromptInputActionMenuContentProps = ComponentProps<
  typeof PopoverContent
>;

export const PromptInputActionMenuContent = ({
  className,
  children,
  ...props
}: PromptInputActionMenuContentProps) => {
  return (
    <PopoverContent
      align="start"
      side="top"
      sideOffset={8}
      className={cn("w-48 p-1", className)}
      {...props}
    >
      {children}
    </PopoverContent>
  );
};

// ============================================================================
// Add Attachments Button
// ============================================================================

export type PromptInputAddAttachmentsProps = {
  onFilesSelected?: (files: FileList) => void;
  accept?: string;
  multiple?: boolean;
  className?: string;
};

export const PromptInputAddAttachments = ({
  onFilesSelected,
  accept = "image/*,.pdf,.doc,.docx,.txt,.csv,.xlsx",
  multiple = true,
  className,
}: PromptInputAddAttachmentsProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected?.(e.target.files);
      // Reset input so same file can be selected again
      e.target.value = "";
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        className="hidden"
      />
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          "w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-gray-100 dark:hover:bg-[#3a3a3a] transition-colors",
          className
        )}
      >
        <PaperclipIcon className="w-4 h-4" />
        <span>Add attachment</span>
      </button>
    </>
  );
};

// ============================================================================
// Attachment Button (inline in toolbar)
// ============================================================================

export type PromptInputAttachmentButtonProps = {
  onFilesSelected?: (files: FileList) => void;
  accept?: string;
  multiple?: boolean;
  className?: string;
};

export const PromptInputAttachmentButton = ({
  onFilesSelected,
  accept = "image/*,.pdf,.doc,.docx,.txt,.csv,.xlsx",
  multiple = true,
  className,
}: PromptInputAttachmentButtonProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected?.(e.target.files);
      e.target.value = "";
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        className="hidden"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={handleClick}
        className={cn(
          "shrink-0 rounded-lg text-muted-foreground hover:text-foreground",
          className
        )}
        title="Add attachment"
      >
        <PaperclipIcon className="w-4 h-4" />
      </Button>
    </>
  );
};

// ============================================================================
// Speech Button (microphone)
// ============================================================================

export type PromptInputSpeechButtonProps = {
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
  onTranscript?: (transcript: string) => void;
  className?: string;
};

export const PromptInputSpeechButton = ({
  textareaRef,
  onTranscript,
  className,
}: PromptInputSpeechButtonProps) => {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check if speech recognition is supported
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const win = window as any;
    const SpeechRecognition =
      win.SpeechRecognition || win.webkitSpeechRecognition;
    setIsSupported(Boolean(SpeechRecognition));
  }, []);

  const toggleListening = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const win = window as any;
    const SpeechRecognition =
      win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    if (isListening) {
      // Stop listening
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    // Start listening
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .map((result: any) => result[0].transcript)
        .join("");

      if (event.results[event.results.length - 1].isFinal) {
        onTranscript?.(transcript);
        if (textareaRef?.current) {
          const currentValue = textareaRef.current.value;
          const newValue = currentValue
            ? `${currentValue} ${transcript}`
            : transcript;
          // Trigger input change
          const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
            window.HTMLTextAreaElement.prototype,
            "value"
          )?.set;
          nativeInputValueSetter?.call(textareaRef.current, newValue);
          textareaRef.current.dispatchEvent(
            new Event("input", { bubbles: true })
          );
        }
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  }, [isListening, textareaRef, onTranscript]);

  if (!isSupported) {
    return null;
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggleListening}
      className={cn(
        "shrink-0 rounded-lg transition-colors",
        isListening
          ? "text-red-500 hover:text-red-600 bg-red-50 dark:bg-red-500/10"
          : "text-muted-foreground hover:text-foreground",
        className
      )}
      title={isListening ? "Stop listening" : "Voice input"}
    >
      {isListening ? (
        <MicOffIcon className="w-4 h-4" />
      ) : (
        <MicIcon className="w-4 h-4" />
      )}
    </Button>
  );
};

// ============================================================================
// Search Button (web search toggle)
// ============================================================================

export type PromptInputSearchButtonProps = {
  enabled?: boolean;
  onToggle?: (enabled: boolean) => void;
  className?: string;
};

export const PromptInputSearchButton = ({
  enabled = true,
  onToggle,
  className,
}: PromptInputSearchButtonProps) => {
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={() => onToggle?.(!enabled)}
      className={cn(
        "shrink-0 gap-1.5 rounded-lg text-xs px-2 h-8 transition-colors",
        enabled
          ? "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 hover:bg-blue-100 dark:hover:bg-blue-500/20"
          : "text-muted-foreground hover:text-foreground",
        className
      )}
      title={enabled ? "Web search enabled" : "Web search disabled"}
    >
      <GlobeIcon className="w-3.5 h-3.5" />
      <span className="hidden sm:inline">Search</span>
    </Button>
  );
};

// Note: Web Speech API types are handled with 'any' to avoid TypeScript issues
// The SpeechRecognition API is checked at runtime for browser support
