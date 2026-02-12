"use client";

import { useState, useEffect, useRef } from 'react';
import { Button } from './button';
import { cn } from '@/lib/utils';
import { Textarea } from './textarea';
import ReactMarkdown from 'react-markdown';
import { Card, CardContent } from './card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';

interface MarkdownEditorProps {
  initialValue?: string;
  onChange?: (markdown: string) => void;
  placeholder?: string;
  className?: string;
  minHeight?: number;
}

export default function MarkdownEditor({
  initialValue = '',
  onChange,
  placeholder = 'Start typing in markdown...',
  className,
  minHeight = 500,
}: MarkdownEditorProps) {
  const [content, setContent] = useState(initialValue);
  const [activeTab, setActiveTab] = useState('edit');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  useEffect(() => {
    setContent(initialValue);
  }, [initialValue]);

  const handleChange = (value: string) => {
    setContent(value);
    onChange?.(value);
  };

  const insertFormat = (startChars: string, endChars: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    
    const selectionStart = textarea.selectionStart;
    const selectionEnd = textarea.selectionEnd;
    const textBefore = content.substring(0, selectionStart);
    const textAfter = content.substring(selectionEnd);
    const selectedText = content.substring(selectionStart, selectionEnd);
    
    const newText = textBefore + startChars + selectedText + endChars + textAfter;
    handleChange(newText);
    
    // Focus back on textarea and set cursor position after formatting
    setTimeout(() => {
      textarea.focus();
      const cursorPosition = selectionStart + startChars.length + selectedText.length;
      textarea.setSelectionRange(cursorPosition, cursorPosition);
    }, 0);
  };

  const buttons = [
    { 
      label: 'H1', 
      action: () => insertFormat('# ', '\n'),
      title: 'Heading 1'
    },
    { 
      label: 'H2', 
      action: () => insertFormat('## ', '\n'),
      title: 'Heading 2'
    },
    { 
      label: 'B', 
      action: () => insertFormat('**', '**'),
      title: 'Bold'
    },
    { 
      label: 'I', 
      action: () => insertFormat('*', '*'),
      title: 'Italic'
    },
    { 
      label: 'Link', 
      action: () => insertFormat('[', '](https://example.com)'),
      title: 'Insert Link'
    },
    { 
      label: 'List', 
      action: () => insertFormat('\n- '),
      title: 'Bulleted List'
    },
    { 
      label: '1.', 
      action: () => insertFormat('\n1. '),
      title: 'Numbered List'
    },
    { 
      label: 'Code', 
      action: () => insertFormat('\n```\n', '\n```\n'),
      title: 'Code Block'
    },
  ];

  return (
    <div className={cn("w-full border rounded-md overflow-hidden", className)}>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex flex-col">
          <TabsList className="w-full justify-start rounded-none border-b">
            <TabsTrigger value="edit">Edit</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
          </TabsList>
          
          {activeTab === 'edit' && (
            <div className="flex flex-wrap gap-1 p-1 bg-muted/20 border-b">
              {buttons.map((button, index) => (
            <Button 
                  key={index}
                  type="button"
              variant="outline" 
              size="sm" 
                  onClick={(e) => {
                    e.preventDefault();
                    button.action();
                  }}
                  title={button.title}
                  className="h-8 px-2 min-w-[2rem]"
                >
                  {button.label}
            </Button>
              ))}
          </div>
          )}
        </div>

        <TabsContent value="edit" className="p-0 m-0">
          <Textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => handleChange(e.target.value)}
            placeholder={placeholder}
            className="border-0 rounded-none min-h-[300px] font-mono resize-none focus-visible:ring-0"
            style={{ minHeight }}
          />
        </TabsContent>
        
        <TabsContent value="preview" className="p-4">
          <div className="prose max-w-none dark:prose-invert">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
} 