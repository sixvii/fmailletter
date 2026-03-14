import { Send, Settings } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { getUnreadCount } from "@/lib/letters";
import { useState, useEffect } from "react";

const tabs = [
  { path: "/", label: "Sent", icon: Send },
  { path: "/received", label: "Received", icon: null },
  { path: "/follow", label: "Follow", icon: null },
  { path: "/settings", label: "Settings", icon: Settings },
];

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    setUnread(getUnreadCount());
    const interval = setInterval(() => setUnread(getUnreadCount()), 2000);
    return () => clearInterval(interval);
  }, [location.pathname]);

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2.5rem)] max-w-5xl z-50">
      <div
        className="flex items-center justify-around rounded-[17px]  py-2 px-2"
      >
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.path;
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={`group relative flex items-center justify-center px-4 py-2 rounded-full transition-all duration-200 ${
                isActive
                  ? "bg-primary/20 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label === "Received" ? (
                <div className="relative w-[22px] h-[22px]">
                  <span
                    aria-hidden="true"
                    className="block w-full h-full transition-colors bg-[#1c1c1c] dark:bg-[#6B6B6B] group-hover:bg-black dark:group-hover:bg-white"
                    style={{
                      WebkitMaskImage: "url('/message.png')",
                      maskImage: "url('/message.png')",
                      WebkitMaskSize: "contain",
                      maskSize: "contain",
                      WebkitMaskRepeat: "no-repeat",
                      maskRepeat: "no-repeat",
                      WebkitMaskPosition: "center",
                      maskPosition: "center",
                    }}
                  />
                  {unread > 0 && (
                    <span className="absolute bottom-0 right-0 translate-x-[20%] translate-y-[20%] w-2 h-2 rounded-full bg-primary"></span>
                  )}
                </div>
              ) : tab.label === "Follow" ? (
                <span
                  aria-hidden="true"
                  className={`block w-[22px] h-[22px] transition-colors ${
                    isActive
                      ? "bg-primary"
                      : "bg-[#979797] dark:bg-[#6B6B6B] group-hover:bg-black dark:group-hover:bg-white"
                  }`}
                  style={{
                    WebkitMaskImage: "url('/follow.png')",
                    maskImage: "url('/follow.png')",
                    WebkitMaskSize: "contain",
                    maskSize: "contain",
                    WebkitMaskRepeat: "no-repeat",
                    maskRepeat: "no-repeat",
                    WebkitMaskPosition: "center",
                    maskPosition: "center",
                  }}
                />
              ) : (
                tab.icon && (
                  <tab.icon size={22} />
                )
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNav;
