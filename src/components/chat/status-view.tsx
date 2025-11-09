'use client';
import {useState, useEffect} from 'react';
import type {Story, User} from '@/lib/data';
import {UserAvatar} from './user-avatar';
import {Progress} from '../ui/progress';
import {Button} from '../ui/button';
import {Plus, X} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';

interface StatusViewProps {
  statuses: Story[];
  users: User[];
}

export function StatusView({statuses, users}: StatusViewProps) {
  const [activeStory, setActiveStory] = useState<Story | null>(null);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);

  const getUserForStory = (story: Story) => {
    return users.find(u => u.id === story.userId);
  };
  
  const me = users.find(u => u.id === 'me'); // Replace with actual current user logic


  useEffect(() => {
    if (activeStory) {
      const timer = setTimeout(() => {
        if (currentStoryIndex < activeStory.stories.length - 1) {
          setCurrentStoryIndex(currentStoryIndex + 1);
        } else {
          setActiveStory(null);
          setCurrentStoryIndex(0);
        }
      }, activeStory.stories[currentStoryIndex].duration * 1000);
      return () => clearTimeout(timer);
    }
  }, [activeStory, currentStoryIndex]);

  return (
    <div className="p-4 space-y-4">
      {me && (
        <div className="flex items-center gap-3">
          <button className="relative">
            <UserAvatar user={me} />
            <div className="absolute bottom-0 right-0 bg-primary rounded-full p-0.5">
              <Plus className="w-3 h-3 text-primary-foreground" />
            </div>
          </button>
          <div >
            <p className="font-semibold">My Status</p>
            <p className="text-sm text-muted-foreground">Add to my status</p>
          </div>
        </div>
      )}

      <h3 className="text-sm font-semibold text-muted-foreground">Recent</h3>
      {statuses.map(story => {
        const user = getUserForStory(story);
        if (!user) return null;
        return (
          <button
            key={story.userId}
            onClick={() => setActiveStory(story)}
            className="w-full flex items-center gap-3 p-2 rounded-md hover:bg-muted"
          >
            <div className="p-0.5 rounded-full border-2 border-primary">
              <UserAvatar user={user} />
            </div>
            <div>
              <p className="font-semibold text-left">{user.name}</p>
              <p className="text-sm text-muted-foreground text-left">
                {story.stories.length} new updates
              </p>
            </div>
          </button>
        );
      })}

      {activeStory && (
        <Dialog open={!!activeStory} onOpenChange={() => setActiveStory(null)}>
          <DialogContent className="p-0 max-w-md h-[90vh] flex flex-col !gap-0">
            <div
              className="h-full bg-cover bg-center bg-no-repeat flex flex-col justify-between p-4"
              style={{
                backgroundImage: `url(${activeStory.stories[currentStoryIndex].url})`,
              }}
            >
              <div className="flex items-center gap-2">
                <Progress
                  value={
                    ((currentStoryIndex + 1) / activeStory.stories.length) * 100
                  }
                  className="w-full h-1"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserAvatar user={getUserForStory(activeStory) as User} />
                  <p className="font-bold text-white">
                    {getUserForStory(activeStory)?.name}
                  </p>
                </div>
                 <Button variant="ghost" size="icon" className="text-white" onClick={() => setActiveStory(null)}>
                    <X />
                 </Button>
              </div>

              <div className="text-white text-center">
                <p>{activeStory.stories[currentStoryIndex].content}</p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
