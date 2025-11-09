'use client';

import type {Call} from '@/lib/data';
import {cn} from '@/lib/utils';
import {Phone, Video, ArrowUpRight, ArrowDownLeft} from 'lucide-react';
import {UserAvatar} from './user-avatar';

interface CallListProps {
  calls: Call[];
}

export function CallList({calls}: CallListProps) {
  const CallIcon = ({callType}: {callType: 'audio' | 'video'}) =>
    callType === 'audio' ? (
      <Phone className="h-5 w-5" />
    ) : (
      <Video className="h-5 w-5" />
    );

  const StatusIcon = ({type}: {type: 'incoming' | 'outgoing' | 'missed'}) => {
    const className = cn(
      'h-3 w-3',
      type === 'missed' && 'text-red-500',
      type === 'incoming' && 'text-green-500',
      type === 'outgoing' && 'text-blue-500'
    );
    return type === 'incoming' ? (
      <ArrowDownLeft className={className} />
    ) : (
      <ArrowUpRight className={className} />
    );
  };

  return (
    <div className="p-4 space-y-4">
      {calls.map(call => (
        <div key={call.id} className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <UserAvatar user={call.partner} />
            <div className="flex flex-col">
              <span
                className={cn(
                  'font-semibold',
                  call.type === 'missed' && 'text-red-500'
                )}
              >
                {call.partner.name}
              </span>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <StatusIcon type={call.type} />
                <span>{call.timestamp}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {call.duration}
            </span>
            <button>
              <CallIcon callType={call.callType} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
