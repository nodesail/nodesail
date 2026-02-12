"use client";

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css';
import { EditorState, ContentState, convertToRaw } from 'draft-js';
import draftToHtml from 'draftjs-to-html';
import htmlToDraft from 'html-to-draftjs';
import { Button } from './button';
import { cn } from '@/lib/utils';

// Import editor dynamically to prevent SSR issues
const Editor = dynamic(
  () => import('react-draft-wysiwyg').then(mod => mod.Editor),
  { ssr: false }
);

interface RichTextEditorProps {
  initialValue?: string;
  onChange?: (html: string) => void;
  placeholder?: string;
  className?: string;
  minHeight?: number;
  toolbarClassName?: string;
  editorClassName?: string;
  wrapperClassName?: string;
}

export default function RichTextEditor({
  initialValue = '',
  onChange,
  placeholder = 'Start typing...',
  className,
  minHeight = 500,
  toolbarClassName,
  editorClassName,
  wrapperClassName,
}: RichTextEditorProps) {
  const [editorState, setEditorState] = useState<EditorState | null>(null);
  const [isReady, setIsReady] = useState(false);
  
  useEffect(() => {
    const getInitialState = () => {
      try {
        // Convert HTML to Draft.js content state
        const contentBlock = htmlToDraft(initialValue || '');
        if (contentBlock) {
          const contentState = ContentState.createFromBlockArray(contentBlock.contentBlocks);
          return EditorState.createWithContent(contentState);
        } else {
          return EditorState.createEmpty();
        }
      } catch (error) {
        console.error('Error converting HTML to Draft.js:', error);
        return EditorState.createEmpty();
      }
    };

    setEditorState(getInitialState());
    setIsReady(true);
  }, [initialValue]);

  const handleEditorStateChange = (state: EditorState) => {
    setEditorState(state);
    
    if (onChange) {
      // Convert current content to HTML and call onChange
      const rawContentState = convertToRaw(state.getCurrentContent());
      const htmlContent = draftToHtml(rawContentState);
      onChange(htmlContent);
    }
  };

  if (!isReady) {
    return (
      <div className="flex items-center justify-center p-4" style={{ minHeight }}>
        <p className="text-muted-foreground">Loading editor...</p>
      </div>
    );
  }

  return (
    <div className={cn("rich-text-editor", className)}>
      {editorState && (
        <Editor
          editorState={editorState}
          onEditorStateChange={handleEditorStateChange}
          placeholder={placeholder}
          toolbar={{
            options: ['inline', 'blockType', 'fontSize', 'list', 'textAlign', 'link', 'emoji', 'image', 'remove', 'history'],
            inline: {
              options: ['bold', 'italic', 'underline', 'strikethrough'],
            },
            blockType: {
              options: ['Normal', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'Blockquote'],
            },
            fontSize: {
              options: [8, 9, 10, 11, 12, 14, 16, 18, 24, 30, 36, 48],
            },
            list: {
              options: ['unordered', 'ordered'],
            },
            textAlign: {
              options: ['left', 'center', 'right', 'justify'],
            },
          }}
          toolbarClassName={cn("sticky top-0 z-10 bg-background border-b", toolbarClassName)}
          wrapperClassName={cn("w-full", wrapperClassName)}
          editorClassName={cn("px-4 py-2", editorClassName)}
          editorStyle={{ minHeight, maxHeight: '800px', overflowY: 'auto' }}
        />
      )}
    </div>
  );
} 