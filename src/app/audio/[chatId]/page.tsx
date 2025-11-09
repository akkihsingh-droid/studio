'use client';
import {UserAvatar} from '@/components/chat/user-avatar';
import {Button} from '@/components/ui/button';
import type {Chat, User} from '@/lib/data';
import {
  Mic,
  MicOff,
  Phone,
  UserPlus,
  Video,
  ChevronLeft,
} from 'lucide-react';
import {useParams, useRouter} from 'next/navigation';
import {useEffect, useState} from 'react';
import {useFirebase} from '@/firebase/providers';
import {doc, getDoc, collection, getDocs} from 'firebase/firestore';
import {AddParticipant} from '@/components/chat/add-participant';
import {Sheet, SheetContent, SheetTrigger} from '@/components/ui/sheet';
import Link from 'next/link';

export default function AudioCallPage() {
  const [chat, setChat] = useState<Chat | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [participants, setParticipants] = useState<User[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const router = useRouter();
  const params = useParams();
  const {chatId} = params;
  const {db} = useFirebase();

  useEffect(() => {
    if (!db || !chatId) return;

    const fetchUsers = async () => {
      const usersSnapshot = await getDocs(collection(db, 'users'));
      setAllUsers(usersSnapshot.docs.map(doc => doc.data() as User));
    };
    fetchUsers();

    const fetchChat = async () => {
      const chatDocRef = doc(db, 'chats', chatId as string);
      const chatDoc = await getDoc(chatDocRef);
      if (chatDoc.exists()) {
        const chatData = chatDoc.data();
        const usersInChat = (chatData.users || []).map((userId: string) =>
          allUsers.find(u => u.id === userId)
        ).filter(Boolean) as User[];
        
        setParticipants(usersInChat);
        setChat({id: chatDoc.id, ...chatData, participants: usersInChat} as Chat);
      }
    };

    if (allUsers.length > 0) {
      fetchChat();
    }
  }, [db, chatId, allUsers]);

  if (!chat) {
    return <div>Loading...</div>;
  }

  const handleAddParticipant = (user: User) => {
    if (!participants.some(p => p.id === user.id)) {
      setParticipants([...participants, user]);
    }
  };


  return (
    <div className="flex flex-col h-screen bg-background text-foreground items-center justify-between p-6">
      <div className="absolute top-4 left-4">
        <Button asChild variant="ghost" size="icon">
           <Link href={`/`}>
            <ChevronLeft />
          </Link>
        </Button>
      </div>

      <div className="flex flex-col items-center gap-4 text-center mt-12">
        <h1 className="text-3xl font-bold">{chat.name}</h1>
        <p className="text-muted-foreground">Audio Call in Progress...</p>
        <div className="relative mt-8">
          <UserAvatar user={chat.participants[0]} className="w-40 h-40" />
          <div className="absolute inset-0 rounded-full border-4 border-primary animate-pulse"></div>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-4 my-8">
        {participants.map(p => (
          <div key={p.id} className="flex flex-col items-center gap-2">
            <UserAvatar user={p} className="w-16 h-16" />
            <span className="text-sm">{p.name}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-4 mt-auto">
        <Button
          variant={isMuted ? 'destructive' : 'secondary'}
          size="icon"
          className="w-16 h-16 rounded-full"
          onClick={() => setIsMuted(!isMuted)}
        >
          {isMuted ? <MicOff /> : <Mic />}
        </Button>
        <Button asChild variant="secondary" size="icon" className="w-16 h-16 rounded-full">
          <Link href={`/video/${chatId}`}>
            <Video />
          </Link>
        </Button>
        
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="secondary" size="icon" className="w-16 h-16 rounded-full">
              <UserPlus />
            </Button>
          </SheetTrigger>
          <SheetContent>
            <AddParticipant 
              allUsers={allUsers}
              currentParticipants={participants}
              onAddParticipant={handleAddParticipant}
            />
          </SheetContent>
        </Sheet>
        
        <Button
          variant="destructive"
          size="icon"
          className="w-16 h-16 rounded-full"
          onClick={() => router.push('/')}
        >
          <Phone />
        </Button>
      </div>
    </div>
  );
}
