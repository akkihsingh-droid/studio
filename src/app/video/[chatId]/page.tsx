'use client';
import {UserAvatar} from '@/components/chat/user-avatar';
import {Button} from '@/components/ui/button';
import type {Chat, User} from '@/lib/data';
import {
  Mic,
  MicOff,
  Phone,
  UserPlus,
  VideoOff,
  MessageSquare,
  ChevronLeft,
} from 'lucide-react';
import {useParams, useRouter} from 'next/navigation';
import {useEffect, useState} from 'react';
import {useFirebase} from '@/firebase/providers';
import {doc, getDoc, collection, getDocs} from 'firebase/firestore';
import {AddParticipant} from '@/components/chat/add-participant';
import {Sheet, SheetContent, SheetTrigger} from '@/components/ui/sheet';
import Link from 'next/link';

export default function VideoCallPage() {
  const [chat, setChat] = useState<Chat | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [participants, setParticipants] = useState<User[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const router = useRouter();
  const params = useParams();
  const {chatId} = params;
  const {db} = useFirebase();

  useEffect(() => {
    if (!db || !chatId) return;
  
    const fetchUsersAndChat = async () => {
      // Fetch all users first
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const usersData = usersSnapshot.docs.map(doc => doc.data() as User);
      setAllUsers(usersData);
  
      // Then fetch the chat
      const chatDocRef = doc(db, 'chats', chatId as string);
      const chatDoc = await getDoc(chatDocRef);
  
      if (chatDoc.exists()) {
        const chatData = chatDoc.data();
        const usersInChat = (chatData.users || [])
          .map((userId: string) => usersData.find(u => u.id === userId))
          .filter(Boolean) as User[];
        
        setParticipants(usersInChat);
        setChat({ id: chatDoc.id, ...chatData, participants: usersInChat } as Chat);
      }
    };
  
    fetchUsersAndChat();
  }, [db, chatId]);

  if (!chat) {
    return <div>Loading...</div>;
  }
  
  const handleAddParticipant = (user: User) => {
    if (!participants.some(p => p.id === user.id)) {
      setParticipants([...participants, user]);
    }
  };


  return (
    <div className="flex flex-col h-screen bg-black text-white">
      <header className="flex items-center justify-between p-4 absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/50 to-transparent">
        <Button asChild variant="ghost" size="icon">
          <Link href="/">
            <ChevronLeft />
          </Link>
        </Button>
        <h1 className="text-xl font-bold">{chat.name}</h1>
        <div></div>
      </header>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-2 p-2 pt-20">
        {participants.map(p => (
          <div key={p.id} className="relative bg-muted rounded-lg flex items-center justify-center">
            <UserAvatar user={p} className="w-24 h-24" />
            <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded-md text-sm">
              {p.name}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-center gap-4 p-4 bg-black/50">
        <Button
          variant={isMuted ? 'destructive' : 'secondary'}
          size="icon"
          className="w-16 h-16 rounded-full"
          onClick={() => setIsMuted(!isMuted)}
        >
          {isMuted ? <MicOff /> : <Mic />}
        </Button>
        <Button
          variant={isVideoOff ? 'destructive' : 'secondary'}
          size="icon"
          className="w-16 h-16 rounded-full"
          onClick={() => setIsVideoOff(!isVideoOff)}
        >
          <VideoOff />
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

        <Button asChild variant="secondary" size="icon" className="w-16 h-16 rounded-full">
          <Link href="/">
            <MessageSquare />
          </Link>
        </Button>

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
