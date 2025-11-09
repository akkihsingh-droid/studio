'use client';
import {useState, useEffect, useMemo} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {
  MoreVertical,
  Palette,
  Phone,
  Search,
  Send,
  Settings,
  Star,
  Users,
  UserPlus,
  LogOut,
  MessageSquare,
  CircleDashed,
} from 'lucide-react';
import {
  collection,
  query,
  where,
  onSnapshot,
  getDocs,
  doc,
  getDoc,
} from 'firebase/firestore';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type {Chat, User, Story} from '@/lib/data';
import {cn} from '@/lib/utils';
import {Button} from '../ui/button';
import {ChatList} from './chat-list';
import {ChatView} from './chat-view';
import {UserAvatar} from './user-avatar';
import {Input} from '../ui/input';
import {ThemeSubMenu} from '../theme-toggle';
import {Tabs, TabsContent, TabsList, TabsTrigger} from '@/components/ui/tabs';
import {StatusView} from './status-view';
import {useAuth, useFirebase} from '@/firebase/providers';

function LeftPanel({
  onSelectChat,
  selectedChatId,
  chats,
  statuses,
  me,
}: {
  onSelectChat: (chat: Chat) => void;
  selectedChatId: string | null;
  chats: Chat[];
  statuses: Story[];
  me: User | null;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();
  const {auth} = useFirebase();

  const handleLogout = () => {
    auth.signOut();
    router.push('/login');
  };

  const filteredChats = useMemo(() => {
    if (!searchQuery) return chats;
    return chats.filter(chat =>
      chat.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [chats, searchQuery]);

  return (
    <>
      <header className="flex items-center justify-between border-b bg-card p-3">
        {me && <UserAvatar user={me} />}
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold">Connect Now</h1>
        </div>
        <div className="flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreVertical className="h-5 w-5 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href="/new/group">
                  <UserPlus className="mr-2 h-4 w-4" />
                  <span>New Group</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/avatar-studio">
                  <Star className="mr-2 h-4 w-4" />
                  <span>Avatar Studio</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/calls">
                  <Phone className="mr-2 h-4 w-4" />
                  <span>Calls</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/contacts">
                  <Users className="mr-2 h-4 w-4" />
                  <span>Contacts</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Palette className="mr-2 h-4 w-4" />
                  <span>Theme</span>
                </DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent>
                    <ThemeSubMenu />
                  </DropdownMenuSubContent>
                </DropdownMenuPortal>
              </DropdownMenuSub>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <Tabs defaultValue="chats" className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="grid w-full grid-cols-2 h-14 p-1">
          <TabsTrigger value="chats">
            <MessageSquare />
          </TabsTrigger>
          <TabsTrigger value="status">
            <CircleDashed />
          </TabsTrigger>
        </TabsList>
        <TabsContent value="chats" className="flex-1 flex flex-col overflow-hidden">
          <div className="p-3">
            <div className="relative">
              <Input
                placeholder="Search chats or contacts..."
                className="pl-10"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            </div>
          </div>
          <ChatList
            chats={filteredChats}
            selectedChatId={selectedChatId}
            onSelectChat={onSelectChat}
          />
        </TabsContent>
        <TabsContent value="status" className="flex-1 overflow-y-auto">
          {/* Status feature is using mock data for now */}
          <StatusView statuses={[]} users={[]} />
        </TabsContent>
      </Tabs>
    </>
  );
}

export function ChatLayout() {
  const {user} = useAuth();
  const {db} = useFirebase();
  const [usersMap, setUsersMap] = useState<Map<string, User>>(new Map());
  const [me, setMe] = useState<User | null>(null);
  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);

  useEffect(() => {
    if (!db) return;
    const fetchUsers = async () => {
      const usersCollection = collection(db, 'users');
      const usersSnapshot = await getDocs(usersCollection);
      const newUsersMap = new Map<string, User>();
      usersSnapshot.forEach(doc => {
        newUsersMap.set(doc.id, doc.data() as User);
      });
      setUsersMap(newUsersMap);
      if (user) {
        setMe(newUsersMap.get(user.uid) || null);
      }
    };
    fetchUsers();
  }, [db, user]);

  useEffect(() => {
    if (!user?.uid || !db || usersMap.size === 0) return;

    const q = query(
      collection(db, 'chats'),
      where('users', 'array-contains', user.uid)
    );

    const unsubscribe = onSnapshot(q, async querySnapshot => {
      const userChatsPromises = querySnapshot.docs.map(async docSnapshot => {
        const chatData = docSnapshot.data();
        let name = chatData.name;
        let avatar = chatData.avatar;
        let participants: User[] = [];

        if (!chatData.isGroup) {
          const otherUserId = chatData.users.find(
            (id: string) => id !== user.uid
          );
          if (otherUserId) {
            const otherUser = usersMap.get(otherUserId);
            if (otherUser) {
              name = otherUser.name;
              avatar = otherUser.avatar;
              participants = [otherUser];
            }
          }
        } else {
          participants = chatData.users
            .map((id: string) => usersMap.get(id))
            .filter((u: User | undefined): u is User => !!u);
        }

        return {
          id: docSnapshot.id,
          name,
          avatar,
          isGroup: chatData.isGroup,
          unreadCount: 0, // Simplified for now
          messages: [], // Fetched in ChatView
          participants,
          lastMessage: chatData.lastMessage,
          lastMessageTimestamp: chatData.lastMessageTimestamp,
        };
      });

      let userChats = await Promise.all(userChatsPromises);

      // Sort chats by last message timestamp
      userChats.sort((a, b) => {
        const timeA = a.lastMessageTimestamp?.toMillis() || 0;
        const timeB = b.lastMessageTimestamp?.toMillis() || 0;
        return timeB - timeA;
      });

      setChats(userChats);

      if (!selectedChat && userChats.length > 0) {
        setSelectedChat(userChats[0]);
      } else if (selectedChat) {
        const updatedSelectedChat = userChats.find(c => c.id === selectedChat.id);
        if (updatedSelectedChat) {
          setSelectedChat(updatedSelectedChat);
        } else {
          setSelectedChat(userChats[0] || null);
        }
      }
    });

    return () => unsubscribe();
  }, [user?.uid, db, usersMap]);

  const handleSelectChat = (chat: Chat) => {
    setSelectedChat(chat);
  };

  return (
    <div className="flex h-screen w-full bg-background font-body text-sm">
      <div
        className={cn(
          'flex h-full flex-col border-r md:flex md:w-[380px]',
          selectedChat ? 'hidden' : 'w-full'
        )}
      >
        <LeftPanel
          onSelectChat={handleSelectChat}
          selectedChatId={selectedChat?.id || null}
          chats={chats}
          statuses={[]}
          me={me}
        />
      </div>
      <div
        className={cn(
          'h-full flex-1 flex-col',
          selectedChat ? 'flex' : 'hidden md:flex'
        )}
      >
        {selectedChat ? (
          <ChatView chat={selectedChat} onBack={() => setSelectedChat(null)} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-4 bg-secondary/50 text-center">
            <div className="rounded-full bg-primary/20 p-6">
              <div className="rounded-full bg-primary/30 p-4">
                <Send className="h-16 w-16 text-primary" />
              </div>
            </div>
            <h2 className="text-2xl font-bold">Welcome to Connect Now</h2>
            <p className="max-w-sm text-muted-foreground">
              Select a chat to start messaging. Your conversations are secure
              and private.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
