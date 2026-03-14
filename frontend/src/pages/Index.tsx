import { Send, Mail } from "lucide-react";
import { useNavigate, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import HighlightCard from "@/components/HighlightCard";
import LetterCard from "@/components/LetterCard";
import BottomNav from "@/components/BottomNav";
import { getSentLetters, processDeliveries, isDelivered } from "@/lib/letters";
import { useState, useEffect } from "react";
import { toast } from "@/hooks/use-toast";
import { sendLetterDeliveryNotification } from "@/lib/notifications";
import { useAuth } from "@/hooks/use-auth";

const SentPage = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [letters, setLetters] = useState(getSentLetters());

  useEffect(() => {
    const runDeliveryCheck = () => {
      const delivered = processDeliveries();
      setLetters(getSentLetters());

      if (delivered.length > 0) {
        delivered.forEach((l) => {
          sendLetterDeliveryNotification(l.title, l.recipientName);
          toast({
            title: "📬 Letter Delivered!",
            description: `"${l.title}" has been delivered.`,
          });
        });
      }
    };

    runDeliveryCheck();
    const interval = setInterval(runDeliveryCheck, 30_000);
    return () => clearInterval(interval);
  }, []);

  if (!loading && !user) {
    return <Navigate to="/login" replace />;
  }

  const upcomingLetters = letters
    .filter((letter) => !isDelivered(letter.deliveryDate))
    .sort(
      (a, b) =>
        new Date(a.deliveryDate).getTime() - new Date(b.deliveryDate).getTime()
    );
  const deliveredLetters = letters
    .filter((letter) => isDelivered(letter.deliveryDate))
    .sort(
      (a, b) =>
        new Date(b.deliveryDate).getTime() - new Date(a.deliveryDate).getTime()
    );

  const nextDelivery = upcomingLetters[0];
  const upcoming = upcomingLetters.slice(1);

  return (
    <div className="min-h-screen bg-background pb-28">
      <div className="max-w-5xl mx-auto px-5">
        {/* Sticky Header */}
        <div className="sticky top-0 z-40 bg-background pt-2 pb-4">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between"
          >
            <h1 className="md:text-[34px] text-[24px] font-bold text-foreground">Sent</h1>
            <button
              onClick={() => navigate("/create")}
              className=" flex items-center justify-center active:scale-95 transition-transform"
            >
              <span
                aria-hidden="true"
                className="w-6 h-6 bg-black dark:bg-white"
                style={{
                  WebkitMaskImage: "url('/chat.png')",
                  maskImage: "url('/chat.png')",
                  WebkitMaskSize: "contain",
                  maskSize: "contain",
                  WebkitMaskRepeat: "no-repeat",
                  maskRepeat: "no-repeat",
                  WebkitMaskPosition: "center",
                  maskPosition: "center",
                }}
              />
            </button>
          </motion.div>
        </div>

        {letters.length === 0 ? (
          <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">
            <Mail size={48} className="opacity-40" />
          </div>
        ) : (
          <>
            {/* Delivers Next */}
            {nextDelivery && (
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <Send size={14} className="text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Delivers Next</span>
                </div>
                <HighlightCard letter={nextDelivery} />
              </div>
            )}

            {/* Upcoming */}
            {upcoming.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <span
                    aria-hidden="true"
                    className="w-[14px] h-[14px] bg-[#1c1c1c] dark:bg-white"
                    style={{
                      WebkitMaskImage: "url('/ok.png')",
                      maskImage: "url('/ok.png')",
                      WebkitMaskSize: "contain",
                      maskSize: "contain",
                      WebkitMaskRepeat: "no-repeat",
                      maskRepeat: "no-repeat",
                      WebkitMaskPosition: "center",
                      maskPosition: "center",
                    }}
                  />
                  <span className="text-[15px] font-medium text-foreground">
                    Upcoming Letters
                  </span>
                </div>
                <div className="flex flex-col gap-3">
                  {upcoming.map((letter, i) => (
                    <LetterCard key={letter.id} letter={letter} index={i} />
                  ))}
                </div>
              </div>
            )}

            {/* Delivered */}
            {deliveredLetters.length > 0 && (
              <div className={upcoming.length > 0 || nextDelivery ? "mt-8" : ""}>
                <div className="flex items-center gap-2 mb-4">
                  <span
                    aria-hidden="true"
                    className="w-[22px] h-[22px] bg-[#1c1c1c] dark:bg-white"
                    style={{
                      WebkitMaskImage: "url('/ok.png')",
                      maskImage: "url('/ok.png')",
                      WebkitMaskSize: "contain",
                      maskSize: "contain",
                      WebkitMaskRepeat: "no-repeat",
                      maskRepeat: "no-repeat",
                      WebkitMaskPosition: "center",
                      maskPosition: "center",
                    }}
                  />
                  <span className="text-[15px] font-medium text-foreground">
                    Delivered Letters
                  </span>
                </div>
                <div className="flex flex-col gap-3">
                  {deliveredLetters.map((letter, i) => (
                    <LetterCard key={letter.id} letter={letter} index={i} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
      <BottomNav />
    </div>
  );
};

export default SentPage;
