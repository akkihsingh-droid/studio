'use client';
import {ContactList} from '@/components/chat/contact-list';
import {Button} from '@/components/ui/button';
import {useFirebase} from '@/firebase/providers';
import type {User} from '@/lib/data';
import {collection, getDocs} from 'firebase/firestore';
import {ArrowLeft} from 'lucide-react';
import Link from 'next/link';
import {useEffect, useState} from 'react';

export default function ContactsPage() {
  const {db} = useFirebase();
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    if (!db) return;
    const fetchUsers = async () => {
      const usersCollection = collection(db, 'users');
      const usersSnapshot = await getDocs(usersCollection);
      const usersList = usersSnapshot.docs.map(doc => doc.data() as User);
      setUsers(usersList);
    };
    fetchUsers();
  }, [db]);

  return (
    <div className="flex flex-col h-screen">
      <header className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/">
              <ArrowLeft />
            </Link>
          </Button>
          <h1 className="text-xl font-bold">Contacts</h1>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto">
        <ContactList users={users} />
      </div>
    </div>
  );
}
