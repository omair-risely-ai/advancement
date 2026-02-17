declare module 'react-mentions' {
  import { ComponentType, CSSProperties, ReactNode, Ref } from 'react';

  export interface SuggestionDataItem {
    id: string | number;
    display?: string;
  }

  export interface MentionProps {
    type?: string;
    trigger: string | RegExp;
    data: SuggestionDataItem[] | ((query: string, callback: (data: SuggestionDataItem[]) => void) => void);
    renderSuggestion?: (
      suggestion: SuggestionDataItem,
      search: string,
      highlightedDisplay: ReactNode,
      index: number,
      focused: boolean
    ) => ReactNode;
    markup?: string;
    displayTransform?: (id: string | number, display: string) => string;
    regex?: RegExp;
    onAdd?: (id: string | number, display: string) => void;
    appendSpaceOnAdd?: boolean;
    style?: CSSProperties;
    className?: string;
  }

  export interface MentionsInputProps {
    value: string;
    onChange: (event: any, newValue: string, newPlainTextValue: string, mentions: any[]) => void;
    placeholder?: string;
    style?: any;
    className?: string;
    singleLine?: boolean;
    onBlur?: (event: any, clickedSuggestion: boolean) => void;
    onFocus?: (event: any) => void;
    onKeyDown?: (event: any) => void;
    children?: ReactNode;
    disabled?: boolean;
    suggestionsPortalHost?: HTMLElement;
    inputRef?: Ref<any>;
    allowSuggestionsAboveCursor?: boolean;
    forceSuggestionsAboveCursor?: boolean;
    a11ySuggestionsListLabel?: string;
    [key: string]: any;
  }

  export const MentionsInput: ComponentType<MentionsInputProps>;
  export const Mention: ComponentType<MentionProps>;
}
