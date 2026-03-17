import { Send, Settings } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { fetchUnreadCount } from "@/lib/letters";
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
    if (location.pathname === "/received") {
      setUnread(0);
    } else {
      fetchUnreadCount().then(setUnread);
    }
    const interval = setInterval(() => fetchUnreadCount().then(setUnread), 30_000);
    return () => clearInterval(interval);
  }, [location.pathname]);

  return (
    <div className="fixed bottom-4 left-0 right-0 w-full md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-[calc(100%-2.5rem)] lg:max-w-5xl z-50">
      <div
        className="mx-auto flex w-full items-center justify-between sm:justify-center lg:justify-between gap-2 sm:gap-10 rounded-[17px] py-2 px-6 sm:px-2 lg:max-w-5xl"
      >
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.path;
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={`group relative flex items-center justify-center px-3 sm:px-4 py-2 rounded-full transition-all duration-200 ${
                isActive
                  ? "bg-primary/20 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label === "Received" ? (
                <div className="relative w-[26px] h-[26px] sm:w-[22px] sm:h-[22px] lg:w-[24px] lg:h-[24px]">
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
                    <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-primary animate-pulse ring-2 ring-background"></span>
                  )}
                </div>
              ) : tab.label === "Follow" ? (
                <span
                  aria-hidden="true"
                  className={`block w-[26px] h-[26px] sm:w-[22px] sm:h-[22px] lg:w-[24px] lg:h-[24px] transition-colors ${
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
                  <tab.icon className="h-[26px] w-[26px] sm:h-[22px] sm:w-[22px] lg:h-[24px] lg:w-[24px]" />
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
