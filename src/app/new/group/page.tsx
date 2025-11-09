'use client';

import {UserAvatar} from '@/components/chat/user-avatar';
import {Button} from '@/components/ui/button';
import {Checkbox} from '@/components/ui/checkbox';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {useAuth, useFirebase} from '@/firebase/providers';
import type {User} from '@/lib/data';
import {
  addDoc,
  collection,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import {ArrowLeft, Camera} from 'lucide-react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {useEffect, useState} from 'react';

export default function NewGroupPage() {
  const {db, auth} = useFirebase();
  const {user: currentUser} = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [groupName, setGroupName] = useState('');
  const [groupAvatar, setGroupAvatar] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!db) return;
    const fetchUsers = async () => {
      const usersCollection = collection(db, 'users');
      const usersSnapshot = await getDocs(usersCollection);
      const usersList = usersSnapshot.docs
        .map(doc => doc.data() as User)
        .filter(u => u.id !== currentUser?.uid);
      setUsers(usersList);
    };
    fetchUsers();
  }, [db, currentUser]);

  const handleUserSelect = (user: User) => {
    setSelectedUsers(prev =>
      prev.some(u => u.id === user.id)
        ? prev.filter(u => u.id !== user.id)
        : [...prev, user]
    );
  };

  const handleCreateGroup = async () => {
    if (selectedUsers.length === 0 || !groupName.trim() || !currentUser?.uid) {
      return;
    }
    if (!db) return;

    try {
      const participantIds = [currentUser.uid, ...selectedUsers.map(u => u.id)];
      await addDoc(collection(db, 'chats'), {
        name: groupName,
        avatar: groupAvatar || `https://i.pravatar.cc/150?u=${Date.now()}`,
        isGroup: true,
        users: participantIds,
        createdBy: currentUser.uid,
        createdAt: serverTimestamp(),
      });
      router.push('/');
    } catch (error) {
      console.error('Error creating group:', error);
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <header className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/">
              <ArrowLeft />
            </Link>
          </Button>
          <h1 className="text-xl font-bold">New Group</h1>
        </div>
      </header>
      <div className="flex flex-col gap-4 p-4">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            className="h-20 w-20 rounded-full flex-shrink-0 relative"
          >
            {groupAvatar ? (
              <img
                src={groupAvatar}
                alt="Group Avatar"
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <Camera className="h-8 w-8" />
            )}
            <input
              type="file"
              accept="image/*"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) {
                  setGroupAvatar(URL.createObjectURL(file));
                }
              }}
            />
          </Button>
          <Input
            placeholder="Group Name"
            value={groupName}
            onChange={e => setGroupName(e.target.value)}
            className="text-lg"
          />
        </div>
        <div className="space-y-2">
          <Label>Select participants</Label>
          <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
            {users.map(user => (
              <div
                key={user.id}
                className="flex items-center gap-3 p-2 rounded-md hover:bg-muted cursor-pointer"
                onClick={() => handleUserSelect(user)}
              >
                <Checkbox
                  checked={selectedUsers.some(u => u.id === user.id)}
                  onCheckedChange={() => handleUserSelect(user)}
                />
                <UserAvatar user={user} className="h-8 w-8" />
                <span>{user.name}</span>
              </div>
            ))}
          </div>
        </div>
        <Button onClick={handleCreateGroup} disabled={!groupName.trim() || selectedUsers.length === 0}>
          Create Group
        </Button>
      </div>
    </div>
  );
}
