import { Letter, formatDate, formatDateTime, getCountdownText, isDelivered } from "@/lib/letters";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";

interface LetterCardProps {
  letter: Letter;
  index: number;
}

const LetterCard = ({ letter, index }: LetterCardProps) => {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const delivered = letter.status === "delivered" || isDelivered(letter.deliveryDate);
  const accentColor = delivered ? getComputedStyle(document.documentElement).getPropertyValue('--letter-accent').trim() || '#D87D35' : '';

  return (
    <motion.div
      onClick={() => navigate(`/letter/${letter.id}`)}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 * index, duration: 0.35 }}
      className={`flex items-stretch gap-3 rounded-[13px] overflow-hidden active:scale-[0.98] transition-transform cursor-pointer ${delivered ? "" : "bg-card"}`}
      style={delivered ? { backgroundColor: accentColor } : {}}
    >
      <div className={`w-1 rounded-l-[13px] shrink-0 ${delivered ? "bg-white/30" : "bg-primary"}`} />
      <div className="flex items-center py-4 pl-1">
        <div
          className={`rounded-full flex items-center justify-center overflow-hidden shrink-0 ${
            delivered ? "w-12 h-12 bg-white" : "w-9 h-9 bg-primary/20"
          }`}
        >
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <span 
              className={`font-semibold ${delivered ? "text-sm" : "text-xs text-primary"}`}
              style={delivered ? { color: accentColor } : {}}
            >
              {(profile?.name || "U")[0].toUpperCase()}
            </span>
          )}
        </div>
      </div>
      <div className="flex-1 py-4 pr-4">
        <div className="flex items-center justify-between">
          <span className={`${delivered ? "text-white" : "text-muted-foreground"} ${delivered ? "text-[15px]" : "text-xs"}`}>
            Sent {formatDate(letter.sentDate)}
          </span>
          {delivered && (
            <span className={`text-xs font-medium px-2 py-1 rounded ${
              letter.isRead 
                ? "bg-white/20 text-white" 
                : "bg-white/10 text-white/70"
            }`}>
              {letter.isRead ? "Read" : "Unread"}
            </span>
          )}
        </div>
        <h4 className={`font-medium ${delivered ? "text-white" : "text-foreground"} mt-1 ${delivered ? "text-[15px]" : "text-[15px]"}`}>
          {letter.title}
        </h4>
        <span className={`mt-1 inline-block ${delivered ? "text-[15px] text-white/80" : "text-sm text-primary"}`}>
          {delivered ? `Delivered ${formatDateTime(letter.deliveryDate)}` : getCountdownText(letter.deliveryDate)}
        </span>
      </div>
      <div className="flex items-center pr-4">
        {delivered ? (
          <span
            aria-hidden="true"
            className="w-[22px] h-[22px] bg-white"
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
        ) : (
          <span
            aria-hidden="true"
            className="w-[18px] h-[18px] bg-[#1c1c1c] dark:bg-white"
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
        )}
      </div>
    </motion.div>
  );
};

export default LetterCard;
