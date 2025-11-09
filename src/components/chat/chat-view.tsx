'use client';

import {useRef, useState, useTransition, useEffect} from 'react';
import type {User, Chat, Message, Attachment} from '@/lib/data';
import {UserAvatar} from './user-avatar';
import {Button} from '@/components/ui/button';
import {
  ArrowLeft,
  MoreVertical,
  Phone,
  Trash2,
  UserX,
  Video,
  Lock,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {ChatInput} from './chat-input';
import {MessageList} from './message-list';
import Link from 'next/link';
import {useToast} from '@/hooks/use-toast';
import {
  generateSmartReplies,
  describeImage,
} from '@/app/(actions)/ai-actions';
import {useAuth, useFirebase} from '@/firebase/providers';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  doc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';

interface ChatViewProps {
  chat: Chat;
  onBack: () => void;
}

export function ChatView({chat, onBack}: ChatViewProps) {
  const {user} = useAuth();
  const {db} = useFirebase();
  const {toast} = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();

  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    if (!chat.id || !db) return;

    const messagesCollection = collection(db, 'chats', chat.id, 'messages');
    const q = query(messagesCollection, orderBy('timestamp', 'asc'));

    const unsubscribe = onSnapshot(q, snapshot => {
      const newMessages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as Message[];
      setMessages(newMessages);

      // Generate smart replies for the last message
      if (
        newMessages.length > 0 &&
        newMessages[newMessages.length - 1].senderId !== user?.uid
      ) {
        startTransition(async () => {
          const res = await generateSmartReplies({
            messageContent: newMessages[newMessages.length - 1].content,
          });
          if (res?.suggestions) {
            setSuggestions(res.suggestions);
          }
        });
      } else {
        setSuggestions([]);
      }
    });

    return () => unsubscribe();
  }, [chat.id, db, user?.uid]);

  const handleSendMessage = async (
    content: string,
    attachment?: Attachment
  ) => {
    if (!user || (!content.trim() && !attachment)) return;

    const newMessage: Omit<Message, 'id'> = {
      senderId: user.uid,
      content,
      timestamp: serverTimestamp(),
      ...(attachment && {attachment}),
    };

    try {
      const messagesCollection = collection(db, 'chats', chat.id, 'messages');
      await addDoc(messagesCollection, newMessage);

      const chatDocRef = doc(db, 'chats', chat.id);
      await updateDoc(chatDocRef, {
        lastMessage: content || attachment?.type || 'Attachment',
        lastMessageTimestamp: serverTimestamp(),
      });

      setSuggestions([]); // Clear suggestions after sending a message
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: 'Error',
        description: 'Failed to send message.',
        variant: 'destructive',
      });
    }
  };

  const handleBlock = () => {
    setIsBlocked(!isBlocked);
    toast({
      title: isBlocked ? 'User Unblocked' : 'User Blocked',
      description: isBlocked
        ? `You have unblocked ${chat.name}.`
        : `You have blocked ${chat.name}.`,
    });
  };

  const handleClearChat = async () => {
    if (!db) return;
    try {
      const messagesCollection = collection(db, 'chats', chat.id, 'messages');
      const messagesSnapshot = await onSnapshot(messagesCollection, snapshot => {
        snapshot.docs.forEach(async messageDoc => {
          await deleteDoc(doc(db, 'chats', chat.id, 'messages', messageDoc.id));
        });
      });
      toast({
        title: 'Chat Cleared',
        description: 'All messages have been deleted.',
      });
    } catch (error) {
      console.error('Error clearing chat:', error);
    }
  };

  const partner = chat.participants?.[0];

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center justify-between p-3 border-b bg-card">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={onBack}>
            <ArrowLeft />
          </Button>
          <div className="flex items-center gap-3">
            <UserAvatar user={partner || chat} />
            <div className="flex flex-col">
              <span className="font-bold">{chat.name}</span>
              {chat.isGroup ? (
                <span className="text-xs text-muted-foreground">
                  {chat.participants.map(p => p.name).join(', ')}
                </span>
              ) : (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Lock className="w-3 h-3" />
                  <span>End-to-end encrypted</span>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Link href={`/video/${chat.id}`}>
            <Button variant="ghost" size="icon">
              <Video className="h-5 w-5 text-muted-foreground" />
            </Button>
          </Link>
          <Link href={`/audio/${chat.id}`}>
            <Button variant="ghost" size="icon">
              <Phone className="h-5 w-5 text-muted-foreground" />
            </Button>
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreVertical className="h-5 w-5 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleClearChat}>
                <Trash2 className="mr-2 h-4 w-4" />
                Clear Chat
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleBlock}>
                <UserX className="mr-2 h-4 w-4" />
                {isBlocked ? 'Unblock' : 'Block'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto p-4">
        <MessageList messages={messages} />
      </div>
      <div className="p-3 border-t bg-card">
        {isBlocked ? (
          <div className="text-center text-sm text-muted-foreground">
            You have blocked this user.
          </div>
        ) : (
          <ChatInput
            onSendMessage={handleSendMessage}
            suggestions={suggestions}
            isPending={isPending}
            describeImage={describeImage}
          />
        )}
      </div>
    </div>
  );
}
