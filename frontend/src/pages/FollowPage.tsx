import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, UserMinus, UserPlus } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/api";
import { useNavigate } from "react-router-dom";

interface FollowedUser {
  id: string;
  user_id: string;
  name: string | null;
  username: string | null;
  phone: string | null;
  avatar_url: string | null;
  follow_id: string;
}

interface SearchResult {
  id: string;
  user_id: string;
  name: string | null;
  username: string | null;
  phone: string | null;
  avatar_url: string | null;
  is_following: boolean;
}

const FollowPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [followedUsers, setFollowedUsers] = useState<FollowedUser[]>([]);
  

  const loadFollowed = async () => {
    if (!user) return;
    const data = await apiRequest<{ follows: FollowedUser[] }>("/follows", { auth: true });
    setFollowedUsers(data.follows || []);
  };

  useEffect(() => {
    loadFollowed();
  }, [user]);

  useEffect(() => {
    const searchUsers = async () => {
      if (!searchQuery.trim() || !user) {
        setSearchResults([]);
        return;
      }

      const query = searchQuery.trim();
      const data = await apiRequest<{ results: SearchResult[] }>(`/profiles/search?q=${encodeURIComponent(query)}`, {
        auth: true,
      });
      setSearchResults(data.results || []);
    };

    const debounce = setTimeout(searchUsers, 300);
    return () => clearTimeout(debounce);
  }, [searchQuery, user]);

  const handleFollow = async (targetUserId: string) => {
    if (!user) return;
    try {
      await apiRequest(`/follows/${targetUserId}`, {
        method: "POST",
        auth: true,
      });
      toast({ title: "Followed!" });
      setSearchResults((prev) =>
        prev.map((r) => (r.user_id === targetUserId ? { ...r, is_following: true } : r))
      );
      loadFollowed();
    } catch (error) {
      toast({ title: "Failed", description: (error as Error).message });
    }
  };

  const handleUnfollow = async (followId: string, targetUserId: string) => {
    try {
      await apiRequest(`/follows/${followId}`, {
        method: "DELETE",
        auth: true,
      });
      toast({ title: "Unfollowed" });
      setFollowedUsers((prev) => prev.filter((u) => u.follow_id !== followId));
      setSearchResults((prev) =>
        prev.map((r) => (r.user_id === targetUserId ? { ...r, is_following: false } : r))
      );
    } catch (error) {
      toast({ title: "Failed", description: (error as Error).message });
    }
  };

  const UserAvatar = ({ url, name }: { url: string | null; name: string | null }) => (
    <div className="w-11 h-11 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden shrink-0">
      {url ? (
        <img src={url} alt="" className="w-full h-full object-cover" />
      ) : (
        <span className="text-primary font-semibold text-sm">
          {(name || "?")[0].toUpperCase()}
        </span>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background pb-28 overflow-x-hidden">
      <div className="max-w-5xl mx-auto px-5">
        <div className="sticky top-0 z-40 bg-background pt-2 pb-4">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:text-[34px] text-[18.5px] font-bold text-foreground mb-4"
          >
            Follow
          </motion.h1>

          {/* Search */}
          <div className="w-full bg-card rounded-[10px] px-4 py-3 flex items-center gap-3 overflow-hidden">
            <Search size={16} className="text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by username, name, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 min-w-0 bg-transparent text-[16px] md:text-[15px] text-foreground placeholder:text-muted-foreground/50 outline-none"
            />
          </div>
        </div>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="mb-6">
            <span className="text-sm text-muted-foreground mb-3 block">Search Results</span>
            <div className="flex flex-col gap-2">
              {searchResults.map((r) => (
                <motion.div
                  key={r.user_id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-card rounded-[10px] p-4 flex items-center gap-3"
                >
                  <UserAvatar url={r.avatar_url} name={r.name} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[15px] font-medium text-foreground truncate">
                      {r.name || "Unknown"}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {r.username ? `@${r.username}` : r.phone || ""}
                    </p>
                  </div>
                  {r.is_following ? (
                    <span className="text-xs px-3 py-2 rounded border border-gray-300 bg-transparent text-[#1c1c1c] dark:text-white font-medium">
                      Following
                    </span>
                  ) : (
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleFollow(r.user_id)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded border border-gray-300 bg-transparent text-[#1c1c1c] dark:text-white text-xs font-medium"
                    >
                      <UserPlus size={14} />
                      Follow
                    </motion.button>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Followed Users */}
        <div>
          <span className="text-sm text-muted-foreground mb-3 block">
            Following ({followedUsers.length})
          </span>
          {followedUsers.length === 0 ? (
            <div className="flex flex-col items-center pt-16 text-muted-foreground">
              <UserPlus size={48} className="mb-4 opacity-40" />
              <p className="text-[15px]">Search for users to follow</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {followedUsers.map((u, i) => (
                <motion.div
                  key={u.follow_id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * i }}
                  className="bg-card rounded-[10px] p-4 flex items-center gap-3"
                >
                  <UserAvatar url={u.avatar_url} name={u.name} />
                  <div 
                    className="flex-1 min-w-0 cursor-pointer"
                    onClick={() => navigate("/create", { 
                      state: { 
                        recipientName: u.username ? `@${u.username}` : (u.name || ""),
                        recipientPhone: ""
                      } 
                    })}
                  >
                    <p className="text-[15px] font-medium text-foreground truncate">
                      {u.name || "Unknown"}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {u.username ? `@${u.username}` : u.phone || ""}
                    </p>
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleUnfollow(u.follow_id, u.user_id)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded border border-gray-300 bg-transparent text-[#1c1c1c] dark:text-white text-xs font-medium"
                  >
                    <UserMinus size={14} />
                    Unfollow
                  </motion.button>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default FollowPage;
