'use client';
import {CallList} from '@/components/chat/call-list';
import {Button} from '@/components/ui/button';
import type {User, Call} from '@/lib/data';
import {ArrowLeft, Phone} from 'lucide-react';
import Link from 'next/link';

const users: User[] = [
  {
    id: '1',
    name: 'Alice',
    avatar: `https://i.pravatar.cc/150?u=alice`,
  },
  {
    id: '2',
    name: 'Bob',
    avatar: `https://i.pravatar.cc/150?u=bob`,
  },
  {
    id: '3',
    name: 'Charlie',
    avatar: `https://i.pravatar.cc/150?u=charlie`,
  },
  {
    id: '4',
    name: 'David',
    avatar: `https://i.pravatar.cc/150?u=david`,
  },
];

const calls: Call[] = [
  {
    id: '1',
    partner: users[0],
    type: 'missed',
    callType: 'video',
    timestamp: 'Yesterday, 10:30 PM',
  },
  {
    id: '2',
    partner: users[1],
    type: 'outgoing',
    callType: 'audio',
    timestamp: 'Yesterday, 5:00 PM',
    duration: '12:34',
  },
  {
    id: '3',
    partner: users[2],
    type: 'incoming',
    callType: 'video',
    timestamp: '2 days ago, 8:15 AM',
    duration: '02:59',
  },
  {
    id: '4',
    partner: users[0],
    type: 'missed',
    callType: 'audio',
    timestamp: '3 days ago, 9:00 PM',
  },
  {
    id: '5',
    partner: users[3],
    type: 'outgoing',
    callType: 'audio',
    timestamp: '3 days ago, 11:00 AM',
    duration: '25:00',
  },
];

export default function CallsPage() {
  return (
    <div className="flex flex-col h-screen">
      <header className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/">
              <ArrowLeft />
            </Link>
          </Button>
          <h1 className="text-xl font-bold">Call History</h1>
        </div>
        <Button variant="ghost" size="icon">
          <Phone />
        </Button>
      </header>
      <div className="flex-1 overflow-y-auto">
        <CallList calls={calls} />
      </div>
    </div>
  );
}
