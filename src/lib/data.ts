export type User = {
  id: string;
  name: string;
  avatar: string;
  email?: string;
};

export type Attachment = {
  type: 'image' | 'video' | 'audio' | 'file' | 'location' | 'contact';
  url?: string;
  fileName?: string;
  size?: number;
  location?: {
    latitude: number;
    longitude: number;
  };
  contact?: User;
  description?: string;
};

export type Message = {
  id: string;
  content: string;
  senderId: string;
  timestamp: any;
  attachment?: Attachment;
};

export type Chat = {
  id: string;
  name: string;
  avatar: string;
  messages: Message[];
  unreadCount: number;
  isGroup?: boolean;
  participants: User[];
  lastMessage?: string;
  lastMessageTimestamp?: any;
};

export type Call = {
  id: string;
  partner: User;
  type: 'incoming' | 'outgoing' | 'missed';
  callType: 'audio' | 'video';
  timestamp: string;
  duration?: string; // e.g., "5:23"
};

export type Status = {
  id: string;
  type: 'image' | 'video' | 'text';
  content: string; // URL for image/video, text for text status
  duration: number; // in seconds
  timestamp: string; // ISO 8601 format
  header?: {
    heading: string;
    subheading: string;
    profileImage: string;
  };
  url?: string;
};

export type Story = {
  userId: string;
  stories: Status[];
};
