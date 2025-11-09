'use client';

import {useState, useRef} from 'react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Paperclip, Send, Loader2, Image as ImageIcon} from 'lucide-react';
import type {Attachment} from '@/lib/data';
import {Textarea} from '../ui/textarea';

interface ChatInputProps {
  onSendMessage: (content: string, attachment?: Attachment) => void;
  suggestions: string[];
  isPending: boolean;
  describeImage: (input: {imageData: string}) => Promise<{description: string}>;
}

export function ChatInput({
  onSendMessage,
  suggestions,
  isPending,
  describeImage,
}: ChatInputProps) {
  const [content, setContent] = useState('');
  const [isAiDescPending, setIsAiDescPending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSendMessage = () => {
    if (content.trim()) {
      onSendMessage(content);
      setContent('');
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    onSendMessage(suggestion);
  };

  const handleAttachment = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async event => {
        const result = event.target?.result as string;

        if (file.type.startsWith('image/')) {
          setIsAiDescPending(true);
          try {
            const {description} = await describeImage({imageData: result});
            const attachment: Attachment = {
              type: 'image',
              url: result,
              fileName: file.name,
              size: file.size,
              description: description,
            };
            onSendMessage('', attachment);
          } catch (error) {
            console.error('Error describing image:', error);
            // send without description
             const attachment: Attachment = {
              type: 'image',
              url: result,
              fileName: file.name,
              size: file.size,
            };
            onSendMessage('', attachment);
          } finally {
            setIsAiDescPending(false);
          }
        } else {
          // Handle other file types
          const attachment: Attachment = {
            type: 'file',
            url: result,
            fileName: file.name,
            size: file.size,
          };
          onSendMessage('', attachment);
        }
      };
      reader.readAsDataURL(file);
    }
     if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {suggestions.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {suggestions.map((s, i) => (
            <Button
              key={i}
              size="sm"
              variant="outline"
              onClick={() => handleSuggestionClick(s)}
              disabled={isPending}
            >
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {s}
            </Button>
          ))}
        </div>
      )}
      <div className="relative flex items-center">
        <Textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage();
            }
          }}
          placeholder="Type a message..."
          className="pr-24 resize-none"
          rows={1}
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
           <input
            type="file"
            ref={fileInputRef}
            onChange={handleAttachment}
            className="hidden"
          />
          <Button
            size="icon"
            variant="ghost"
            onClick={() => fileInputRef.current?.click()}
            disabled={isAiDescPending}
          >
            {isAiDescPending ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Paperclip className="h-5 w-5" />
            )}
          </Button>
          <Button size="icon" variant="ghost" onClick={handleSendMessage}>
            <Send className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
