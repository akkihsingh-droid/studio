import type {User} from '@/lib/data';
import {Avatar, AvatarFallback, AvatarImage} from '@/components/ui/avatar';
import {cn} from '@/lib/utils';

interface UserAvatarProps {
  user: Partial<User>;
  className?: string;
}

export function UserAvatar({user, className}: UserAvatarProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('');
  };

  return (
    <Avatar className={cn('border', className)}>
      <AvatarImage src={user.avatar} alt={user.name} />
      <AvatarFallback>{user.name ? getInitials(user.name) : 'U'}</AvatarFallback>
    </Avatar>
  );
}
