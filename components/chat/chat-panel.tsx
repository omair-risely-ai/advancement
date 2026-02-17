"use client";

import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
  ConversationAutoScroller,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  PromptInputAttachments,
  PromptInputAttachmentButton,
  PromptInputSpeechButton,
  PromptInputSearchButton,
  type PromptInputAttachmentData,
} from "@/components/ai-elements/prompt-input";
import { useState, useEffect, useRef, useCallback } from "react";
import { Response } from "@/components/ai-elements/response";
import {
  Source,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from "@/components/ai-elements/source";
import { ChevronDownIcon } from "lucide-react";
import {
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
} from "@/components/ai-elements/reasoning";
import { ChainOfThoughtWrapper } from "@/components/ai-elements/chain-of-thought-wrapper";
import { Loader } from "@/components/ai-elements/loader";
import { DataSources, extractDataSources } from "@/components/ai-elements/data-sources";
import { useSharedChatContext } from "../chat-provider";
import DocumentCard from "./document-card";
import CanvasCard from "./canvas-card";
import ToolCardRenderer from "./tool-card-renderer";
import VisualArtifactCard from "@/components/advancement/artifacts/VisualArtifactCard";
import { PromptSettingsMenu } from "@/components/ai-elements/prompt-settings-menu";
import {
  InlineMentionsInput,
  parseStudentMentions,
  parseDonorMentions,
  parseFileMentionsFromText,
  mentionsToPlainText,
} from "@/components/ai-elements/inline-mentions-input";
import { analyzeMessageComplexity } from "@/lib/chat/message-complexity";
import type { MentionableStudent, MentionableFile, MentionableDonor } from "@/lib/types";
import Image from "next/image";
import { InlineAdvancementDashboard } from "@/components/dashboard/inline-advancement-dashboard";

/**
 * Check if a message part is a tool part (follows AI SDK v5 pattern)
 * Tool parts have type starting with "tool-"
 * Note: Tool parts are hidden from users for a cleaner experience
 */
function isToolPart(part: { type: string }): boolean {
  return part.type.startsWith("tool-");
}

/**
 * Get the appropriate icon for a KB source based on filename extension
 */
function getKBSourceIcon(filename: string): React.ReactNode {
  const ext = filename.split('.').pop()?.toLowerCase();

  switch (ext) {
    case 'pdf':
      return <Image src="/integrations/pdf.webp" alt="PDF" width={16} height={16} className="h-4 w-4 object-contain" />;
    case 'doc':
    case 'docx':
      return <Image src="/integrations/googledocs.svg" alt="Document" width={16} height={16} className="h-4 w-4" />;
    case 'xls':
    case 'xlsx':
    case 'csv':
      return <Image src="/integrations/googlesheets.svg" alt="Spreadsheet" width={16} height={16} className="h-4 w-4" />;
    default:
      return null; // Will use default BookIcon
  }
}

/**
 * Get total text content length from the last assistant message
 * Includes both regular text and reasoning content for scroll tracking
 */
function getStreamingContentLength(
  messages: Array<{ role: string; parts: Array<{ type: string; text?: string }> }>,
  status: string
): number {
  if (status !== 'streaming' || messages.length === 0) return 0;

  const lastMessage = messages[messages.length - 1];
  if (lastMessage.role !== 'assistant') return 0;

  return lastMessage.parts.reduce((total, part) => {
    if (part.type === 'text' && part.text) {
      return total + part.text.length;
    }
    if (part.type === 'reasoning' && part.text) {
      return total + part.text.length;
    }
    return total;
  }, 0);
}

export interface ChatPanelProps {
  onOpenIntegrations?: () => void;
  isMinimized?: boolean;
  mentionType?: 'student' | 'donor';
  /** Use wider layout for advancement cards */
  wideLayout?: boolean;
  /** Visual artifact state for advancement dashboards */
  openedVisualArtifactId?: string | null;
  setOpenedVisualArtifactId?: (id: string | null) => void;
  /** Callback to open prompt library drawer */
  onOpenPromptLibrary?: () => void;
}

export const ChatPanel = ({ onOpenIntegrations, isMinimized = false, mentionType = 'student', wideLayout = false, openedVisualArtifactId, setOpenedVisualArtifactId, onOpenPromptLibrary }: ChatPanelProps) => {
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<PromptInputAttachmentData[]>([]);
  // Get chat state directly from context (single useChat in provider)
  const { messages, sendMessage, status, openedDocumentId, openedCanvasId, advisorId, pendingPrompt, setPendingPrompt, webSearchEnabled, setWebSearchEnabled } = useSharedChatContext();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Compute streaming content length for scroll tracking
  const streamingContentLength = getStreamingContentLength(messages, status);

  // Handle file attachments
  const handleFilesSelected = useCallback((files: FileList) => {
    const newAttachments: PromptInputAttachmentData[] = Array.from(files).map(
      (file) => {
        const id = `attachment-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const type: PromptInputAttachmentData["type"] = file.type.startsWith("image/")
          ? "image"
          : file.type.includes("pdf") || file.type.includes("document") || file.type.includes("text")
            ? "document"
            : "other";
        const preview = type === "image" ? URL.createObjectURL(file) : undefined;
        return { id, file, preview, type };
      }
    );
    setAttachments((prev) => [...prev, ...newAttachments]);
  }, []);

  const handleRemoveAttachment = useCallback((id: string) => {
    setAttachments((prev) => {
      const attachment = prev.find((a) => a.id === id);
      if (attachment?.preview) {
        URL.revokeObjectURL(attachment.preview);
      }
      return prev.filter((a) => a.id !== id);
    });
  }, []);

  // Watch for pending prompt from prompt library
  useEffect(() => {
    if (pendingPrompt) {
      setInput(pendingPrompt);
      setPendingPrompt(null);
      // Focus the textarea
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 100);
    }
  }, [pendingPrompt, setPendingPrompt]);

  // Listen for keyboard shortcut to focus prompt input
  useEffect(() => {
    const handleFocusPrompt = () => {
      textareaRef.current?.focus();
    };
    document.addEventListener("focus-prompt-input", handleFocusPrompt);
    return () => document.removeEventListener("focus-prompt-input", handleFocusPrompt);
  }, []);

  // Fetch students for mentions
  const [students, setStudents] = useState<MentionableStudent[]>([]);
  useEffect(() => {
    if (advisorId && mentionType === 'student') {
      fetch(`/api/students/caseload?advisorId=${advisorId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setStudents(data.students);
          }
        })
        .catch(console.error);
    }
  }, [advisorId, mentionType]);

  // Fetch donors for mentions (advancement chat)
  const [donors, setDonors] = useState<MentionableDonor[]>([]);
  useEffect(() => {
    if (mentionType === 'donor') {
      fetch(`/api/donors/caseload?advisorId=${advisorId || 'all'}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setDonors(data.donors);
          }
        })
        .catch(console.error);
    }
  }, [advisorId, mentionType]);

  // Fetch KB documents for file mentions
  const [kbDocuments, setKbDocuments] = useState<MentionableFile[]>([]);
  useEffect(() => {
    fetch("/api/knowledge-base?schoolId=default-school")
      .then((res) => res.json())
      .then((data) => {
        if (data.documents) {
          setKbDocuments(data.documents);
        }
      })
      .catch(console.error);
  }, []);

  // Handle input change from InlineMentionsInput
  const handleInputChange = useCallback((value: string) => {
    setInput(value);
  }, []);

  const handleSubmit = useCallback((e?: React.FormEvent) => {
    e?.preventDefault();
    if (input.trim() || attachments.length > 0) {
      // Parse mentions directly from the input text (inline mentions format)
      const mentionedStudents = mentionType === 'student' ? parseStudentMentions(input) : [];
      const mentionedDonors = mentionType === 'donor' ? parseDonorMentions(input) : [];
      const mentionedFiles = parseFileMentionsFromText(input);

      // Convert to plain text for display (removes the (id) part from mentions)
      const displayText = mentionsToPlainText(input);

      // Donor IDs are available in metadata for the AI to use
      // Tools can access metadata.mentionedDonors for precise donor lookup
      sendMessage({
        text: displayText,
        metadata: {
          documentId: openedDocumentId || undefined,
          canvasId: openedCanvasId || undefined,
          mentionedStudents: mentionedStudents.length > 0 ? mentionedStudents : undefined,
          mentionedDonors: mentionedDonors.length > 0 ? mentionedDonors : undefined,
          mentionedFiles: mentionedFiles.length > 0 ? mentionedFiles : undefined,
        },
      });

      // Reset state
      setInput("");
      attachments.forEach(a => {
        if (a.preview) URL.revokeObjectURL(a.preview);
      });
      setAttachments([]);
    }
  }, [input, attachments, openedDocumentId, openedCanvasId, sendMessage, mentionType]);

  return (
    <div className={`${isMinimized ? 'max-w-md' : wideLayout ? 'max-w-6xl' : 'max-w-4xl'} mx-auto p-4 md:p-6 relative size-full h-full`}>
      <div className="flex flex-col h-full">
        <Conversation className="h-full">
          <ConversationContent className="h-full">
            {/* Auto-scroll during streaming - watches content length for reasoning/text */}
            <ConversationAutoScroller
              isStreaming={status === "streaming"}
              contentLength={streamingContentLength}
            />
            {messages.length === 0 && status !== "submitted" && (
              <div className="min-h-full grid place-items-center py-12">
                {/* Advancement chat: Show agent library dashboard */}
                {mentionType === 'donor' ? (
                  <div className="px-4 w-full">
                    <InlineAdvancementDashboard
                      onStartChat={(prompt) => sendMessage({
                        text: prompt,
                        metadata: {
                          documentId: openedDocumentId || undefined,
                        },
                      })}
                      onSetPrompt={(prompt) => {
                        setInput(prompt);
                        textareaRef.current?.focus();
                      }}
                      onOpenPromptLibrary={onOpenPromptLibrary}
                    />
                  </div>
                ) : (
                  /* Default advisor chat: Show quick action buttons */
                  <div className="text-center max-w-xl mx-auto px-4">
                    {/* Greeting */}
                    <h2 className="text-gray-900 dark:text-[#e5e5e5] text-2xl font-semibold mb-8">
                      Hello, what can I help you with today?
                    </h2>


                    {/* Quick Action Buttons */}
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      {[
                        { label: "Create advising brief", prompt: "Create an advising brief for my next meeting" },
                        { label: "Analyze my alerts", prompt: "Analyze my pending early alerts and recommend actions" },
                        { label: "Organize my notes", prompt: "Help me organize my advising notes from this week" },
                      ].map((action) => (
                        <button
                          key={action.label}
                          type="button"
                          onClick={() =>
                            sendMessage({
                              text: action.prompt,
                              metadata: {
                                documentId: openedDocumentId || undefined,
                              },
                            })
                          }
                          className="rounded-full border border-gray-200 dark:border-[#3a3a3a] bg-white dark:bg-[#2a2a2a] px-4 py-2 text-sm text-gray-700 dark:text-[#e5e5e5]/80 hover:bg-gray-50 dark:hover:bg-[#3a3a3a] hover:border-gray-300 dark:hover:border-[#4a4a4a] transition-colors shadow-sm dark:shadow-none"
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            {messages.map((message) => (
              <div key={message.id}>
                {/* Web Sources - only show if there are source-url parts (from Google Search) */}
                {message.role === "assistant" && (() => {
                  const sourceParts = message.parts.filter(
                    (part) => part.type === "source-url"
                  );
                  if (sourceParts.length === 0) return null;
                  return (
                    <Sources>
                      <SourcesTrigger count={sourceParts.length} />
                      <SourcesContent>
                        {sourceParts.map((part, i) => (
                          <Source
                            key={`${message.id}-source-${i}`}
                            href={(part as { url: string }).url}
                            title={(part as { title?: string; url: string }).title || (part as { url: string }).url}
                          />
                        ))}
                      </SourcesContent>
                    </Sources>
                  );
                })()}
                {/* Knowledge Base Sources - show sources from institutional documents */}
                {message.role === "assistant" && (() => {
                  const kbSourceParts = message.parts.filter(
                    (part) => part.type === "data-kbSources"
                  );
                  if (kbSourceParts.length === 0) return null;

                  // Collect all sources from all KB source parts
                  const allSources = kbSourceParts.flatMap((part) => {
                    const data = (part as { data: { sources: Array<{ title: string; filename: string; documentId: string; pageNumber?: number; sectionTitle?: string }> } }).data;
                    return data.sources || [];
                  });

                  if (allSources.length === 0) return null;

                  return (
                    <Sources>
                      <SourcesTrigger count={allSources.length}>
                        <p className="font-medium">Used {allSources.length} document{allSources.length !== 1 ? 's' : ''}</p>
                        <ChevronDownIcon className="h-4 w-4" />
                      </SourcesTrigger>
                      <SourcesContent>
                        {allSources.map((source, i) => (
                          <Source
                            key={`${message.id}-kb-source-${i}`}
                            title={`${source.title}${source.pageNumber ? ` (page ${source.pageNumber})` : ''}${source.sectionTitle ? ` - ${source.sectionTitle}` : ''}`}
                            icon={getKBSourceIcon(source.filename)}
                          />
                        ))}
                      </SourcesContent>
                    </Sources>
                  );
                })()}
                {/* Data Sources - show which systems were queried */}
                {message.role === "assistant" && (() => {
                  // Tool parts can have type "tool" OR type "tool-{toolName}" depending on SDK version
                  const toolParts = message.parts.filter(
                    (part) => {
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      const p = part as any;
                      const isToolType = p.type === "tool" || p.type?.startsWith("tool-");
                      const hasOutput = p.toolState === "output-available" || p.state === "output-available";
                      return isToolType && hasOutput;
                    }
                  );
                  if (toolParts.length === 0) return null;

                  const sources = extractDataSources(
                    toolParts.map(p => {
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      const part = p as any;
                      const toolName = part.toolName || part.type?.replace('tool-', '');
                      return {
                        type: `tool-${toolName}`,
                        state: part.toolState || part.state
                      };
                    })
                  );
                  if (sources.length === 0) return null;

                  return <DataSources sources={sources} />;
                })()}
                {/* Document and Canvas cards */}
                {message.role === "assistant" && message.parts.map((part, i) => {
                  if (part.type === "data-createDocument") {
                    return (
                      <DocumentCard
                        key={part.id || `doc-${i}`}
                        title={part.data.title}
                        status={part.data.status}
                        id={part.id || ""}
                      />
                    );
                  }
                  if (part.type === "data-createCanvas") {
                    return (
                      <CanvasCard
                        key={part.id || `canvas-${i}`}
                        title={part.data.title}
                        canvasType={part.data.canvasType}
                        status={part.data.status}
                        id={part.id || ""}
                      />
                    );
                  }
                  if (part.type === "data-createVisualArtifact") {
                    return (
                      <VisualArtifactCard
                        key={part.id || `artifact-${i}`}
                        title={part.data.title}
                        id={part.id || ""}
                        status={part.data.status}
                        artifactType={part.data.artifactType}
                        openedVisualArtifactId={openedVisualArtifactId}
                        setOpenedVisualArtifactId={setOpenedVisualArtifactId}
                      />
                    );
                  }
                  return null;
                })}
                <Message from={message.role} key={message.id}>
                  <MessageContent>
                    {(() => {
                      // In AI SDK v5, each part has a `state` property: 'streaming' | 'done'
                      // Check if any part in this message is currently streaming
                      const isMessageStreaming = status === "streaming" &&
                        message.parts.some((part) => {
                          // eslint-disable-next-line @typescript-eslint/no-explicit-any
                          const partState = (part as any).state;
                          return partState === 'streaming' || partState === undefined;
                        });

                      // Analyze message complexity to determine rendering mode
                      const complexity = analyzeMessageComplexity(message.parts);

                      // Check if message contains a document creation - if so, hide tool cards
                      // Check for both the data part AND the tool being called (to prevent flash during streaming)
                      const hasDocumentCreation = message.parts.some(p =>
                        p.type === "data-createDocument" ||
                        (isToolPart(p) && ((p as any).toolName === "createDocument" || p.type === "tool-createDocument"))
                      );

                      // Complex messages: Use ChainOfThought for unified timeline
                      if (complexity.shouldUseChainOfThought) {
                        // Filter parts by type
                        const textParts = message.parts.filter(p => p.type === "text");
                        const toolParts = message.parts.filter(p => isToolPart(p));
                        const reasoningParts = message.parts.filter(p => p.type === "reasoning");
                        const chainParts = reasoningParts; // Only reasoning in chain, tools rendered as cards

                        return (
                          <>
                            {/* ChainOfThought for reasoning only */}
                            {chainParts.length > 0 && (
                              <ChainOfThoughtWrapper
                                messageId={message.id}
                                parts={chainParts}
                                status={isMessageStreaming ? "streaming" : status}
                                className="mb-4"
                              />
                            )}
                            {/* Tool cards rendered separately - skip if document is being created */}
                            {!hasDocumentCreation && toolParts.map((part, i) => {
                              // eslint-disable-next-line @typescript-eslint/no-explicit-any
                              const toolPart = part as any;
                              const toolName = toolPart.toolName || part.type.replace('tool-', '');
                              const state = toolPart.toolState || toolPart.state;

                              return (
                                <ToolCardRenderer
                                  key={`${message.id}-tool-${i}`}
                                  toolName={toolName}
                                  state={state}
                                  input={toolPart.input}
                                  output={toolPart.output}
                                  errorText={toolPart.errorText}
                                  className="mb-3"
                                />
                              );
                            })}
                            {/* Text parts rendered normally */}
                            {textParts.map((part, i) => {
                              // eslint-disable-next-line @typescript-eslint/no-explicit-any
                              const partState = (part as any).state;
                              const isPartStreaming = partState === 'streaming' || (isMessageStreaming && partState === undefined);
                              return (
                                <Response
                                  key={`${message.id}-text-${i}`}
                                  isStreaming={isPartStreaming}
                                >
                                  {part.text}
                                </Response>
                              );
                            })}
                          </>
                        );
                      }

                      // Simple messages: Render parts individually
                      return message.parts.map((part, i) => {
                        // Get part-specific streaming state (AI SDK v5: each part has state)
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        const partState = (part as any).state;
                        const isPartStreaming = partState === 'streaming' || (isMessageStreaming && partState === undefined);

                        // Handle text parts
                        if (part.type === "text") {
                          return (
                            <Response
                              key={`${message.id}-${i}`}
                              isStreaming={isPartStreaming}
                            >
                              {part.text}
                            </Response>
                          );
                        }

                        // Handle reasoning parts (simple case - single block)
                        if (part.type === "reasoning") {
                          return (
                            <Reasoning
                              key={`${message.id}-${i}`}
                              className="w-full"
                              isStreaming={isPartStreaming}
                            >
                              <ReasoningTrigger />
                              <ReasoningContent isStreaming={isPartStreaming}>
                                {part.text || ""}
                              </ReasoningContent>
                            </Reasoning>
                          );
                        }

                        // Render tool parts as cards (generative UI pattern)
                        // Skip tool cards if message contains document creation
                        if (isToolPart(part) && !hasDocumentCreation) {
                          // eslint-disable-next-line @typescript-eslint/no-explicit-any
                          const toolPart = part as any;
                          const toolName = toolPart.toolName || part.type.replace('tool-', '');
                          const state = toolPart.toolState || toolPart.state;

                          return (
                            <ToolCardRenderer
                              key={`${message.id}-tool-${i}`}
                              toolName={toolName}
                              state={state}
                              input={toolPart.input}
                              output={toolPart.output}
                              errorText={toolPart.errorText}
                              className="mb-3"
                            />
                          );
                        }

                        return null;
                      });
                    })()}
                  </MessageContent>
                </Message>
              </div>
            ))}
            {status === "submitted" && <Loader />}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>

        <div className="relative mt-4">
          <PromptInput onSubmit={handleSubmit}>
            {/* Attachments Preview */}
            <PromptInputAttachments
              attachments={attachments}
              onRemove={handleRemoveAttachment}
            />

            {/* Inline Mentions Input with react-mentions */}
            <InlineMentionsInput
              ref={textareaRef}
              value={input}
              onChange={handleInputChange}
              onSubmit={handleSubmit}
              students={students}
              donors={donors}
              files={kbDocuments}
              mentionType={mentionType}
              placeholder={
                mentionType === 'donor'
                  ? "Type @ to mention a donor, # to reference a document..."
                  : "Type @ to mention a student, # to reference a document..."
              }
              disabled={status === "streaming" || status === "submitted"}
            />
            <PromptInputToolbar>
              <PromptInputTools>
                {/* Attachment button */}
                <PromptInputAttachmentButton
                  onFilesSelected={handleFilesSelected}
                />
                {/* Microphone for voice input */}
                <PromptInputSpeechButton textareaRef={textareaRef} />
                {/* Web search toggle */}
                <PromptInputSearchButton
                  enabled={webSearchEnabled}
                  onToggle={setWebSearchEnabled}
                />
                {/* Settings menu (extended thinking, connectors) */}
                <PromptSettingsMenu onOpenIntegrations={onOpenIntegrations} />
              </PromptInputTools>
              <PromptInputSubmit disabled={!input.trim() && attachments.length === 0} status={status} />
            </PromptInputToolbar>
          </PromptInput>
        </div>
      </div>
    </div>
  );
};
