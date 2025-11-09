'use client';
import type {Chat} from '@/lib/data';
import {cn} from '@/lib/utils';
import {UserAvatar} from './user-avatar';
import {format} from 'date-fns';

interface ChatListProps {
  chats: Chat[];
  selectedChatId: string | null;
  onSelectChat: (chat: Chat) => void;
}

export function ChatList({chats, selectedChatId, onSelectChat}: ChatListProps) {
  if (!chats || chats.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-lg font-semibold text-muted-foreground">No chats yet</h2>
          <p className="text-sm text-muted-foreground">Start a new conversation!</p>
        </div>
      </div>
    );
  }

  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate();
    return format(date, 'p');
  };


  return (
    <div className="flex-1 overflow-y-auto">
      {chats.map(chat => (
        <button
          key={chat.id}
          className={cn(
            'flex w-full items-center gap-3 px-3 py-2.5 transition-colors hover:bg-muted/50',
            selectedChatId === chat.id && 'bg-muted'
          )}
          onClick={() => onSelectChat(chat)}
        >
          <UserAvatar user={chat} className="h-10 w-10" />
          <div className="flex-1 text-left">
            <div className="font-bold">{chat.name}</div>
            <div className="truncate text-sm text-muted-foreground">
              {chat.lastMessage}
            </div>
          </div>
          <div className="flex flex-col items-end text-xs text-muted-foreground">
            <span>{formatTimestamp(chat.lastMessageTimestamp)}</span>
            {chat.unreadCount > 0 && (
              <span className="mt-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                {chat.unreadCount}
              </span>
            )}
          </div>
        </button>
      ))}
    </div>
  );
}
