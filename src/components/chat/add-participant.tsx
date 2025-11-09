'use client';
import {Button} from '@/components/ui/button';
import type {User} from '@/lib/data';
import {SheetHeader, SheetTitle, SheetDescription} from '../ui/sheet';
import {UserAvatar} from './user-avatar';

interface AddParticipantProps {
  allUsers: User[];
  currentParticipants: User[];
  onAddParticipant: (user: User) => void;
}

export function AddParticipant({
  allUsers,
  currentParticipants,
  onAddParticipant,
}: AddParticipantProps) {

  const availableUsers = allUsers.filter(
    u => !currentParticipants.some(p => p.id === u.id)
  );

  return (
    <div>
      <SheetHeader>
        <SheetTitle>Add Participant</SheetTitle>
        <SheetDescription>
          Select users to add to the call.
        </SheetDescription>
      </SheetHeader>
      <div className="flex flex-col gap-4 py-4">
        {availableUsers.map(user => (
          <div
            key={user.id}
            className="flex items-center justify-between p-2 rounded-md hover:bg-muted"
          >
            <div className="flex items-center gap-3">
              <UserAvatar user={user} className="h-10 w-10" />
              <span>{user.name}</span>
            </div>
            <Button onClick={() => onAddParticipant(user)}>Add</Button>
          </div>
        ))}
        {availableUsers.length === 0 && (
            <p className="text-center text-muted-foreground">No other users to add.</p>
        )}
      </div>
    </div>
  );
}
