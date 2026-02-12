declare module 'react-draft-wysiwyg' {
  import * as React from 'react';
  import { EditorState } from 'draft-js';
  
  export interface EditorProps {
    editorState?: EditorState;
    onEditorStateChange?: (editorState: EditorState) => void;
    toolbarClassName?: string;
    wrapperClassName?: string;
    editorClassName?: string;
    toolbar?: any;
    placeholder?: string;
    ariaLabel?: string;
    onContentStateChange?: (contentState: any) => void;
    spellCheck?: boolean;
    stripPastedStyles?: boolean;
    editorStyle?: React.CSSProperties;
    toolbarHidden?: boolean;
    toolbarOnFocus?: boolean;
    toolbarStyle?: React.CSSProperties;
    mention?: any;
    hashtag?: any;
    textAlignment?: 'left' | 'center' | 'right' | 'justify';
    readOnly?: boolean;
    customStyleMap?: any;
    customBlockRenderFunc?: any;
    handlePastedText?: (text: string, html: string | undefined, editorState: EditorState) => boolean;
    customDecorators?: any[];
    localization?: any;
    customToolbar?: any;
    wrapperId?: string;
    customStyleFn?: (style: any, block: any) => any;
    toolbarCustomButtons?: React.ReactNode[];
    toolbarOptions?: any;
  }
  
  export class Editor extends React.Component<EditorProps> {}
}

declare module 'draftjs-to-html' {
  import { RawDraftContentState } from 'draft-js';

  export default function draftToHtml(contentState: RawDraftContentState): string;
}

declare module 'html-to-draftjs' {
  import { ContentBlock } from 'draft-js';
  
  interface ContentBlocksResponse {
    contentBlocks: ContentBlock[];
    entityMap: any;
  }
  
  export default function htmlToDraft(html: string): ContentBlocksResponse;
} 