'use client';

import {useRef, useEffect} from 'react';
import type {Message} from '@/lib/data';
import {useAuth} from '@/firebase/providers';
import {cn} from '@/lib/utils';
import {format} from 'date-fns';
import {Check, CheckCheck} from 'lucide-react';
import Image from 'next/image';

interface MessageListProps {
  messages: Message[];
}

export function MessageList({messages}: MessageListProps) {
  const {user} = useAuth();
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [messages]);

  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return '';
    try {
      const date = timestamp.toDate();
      return format(date, 'p');
    } catch (e) {
      return '';
    }
  };

  return (
    <div className="space-y-4">
      {messages.map((message, index) => {
        const isSender = message.senderId === user?.uid;
        const showAvatar =
          index === 0 || messages[index - 1].senderId !== message.senderId;

        return (
          <div
            key={message.id}
            className={cn(
              'flex items-end gap-2',
              isSender ? 'justify-end' : 'justify-start'
            )}
          >
            <div
              className={cn(
                'max-w-md rounded-lg p-3',
                isSender
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-foreground'
              )}
            >
              {message.attachment?.type === 'image' && message.attachment.url && (
                <div className="mb-2">
                  <Image
                    src={message.attachment.url}
                    alt={message.attachment.description || 'Attached image'}
                    width={300}
                    height={200}
                    className="rounded-md object-cover"
                  />
                  {message.attachment.description && (
                    <p className="text-sm opacity-80 mt-1 italic">
                      {message.attachment.description}
                    </p>
                  )}
                </div>
              )}
              {message.content && <p>{message.content}</p>}
              <div className="mt-1 flex items-center justify-end gap-2 text-xs opacity-70">
                <span>{formatTimestamp(message.timestamp)}</span>
                {isSender && (
                  <>
                    {/* Simplified read receipt logic */}
                    {Math.random() > 0.5 ? (
                      <CheckCheck className="h-4 w-4 text-blue-400" />
                    ) : (
                      <Check className="h-4 w-4" />
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })}
      <div ref={endOfMessagesRef} />
    </div>
  );
}
