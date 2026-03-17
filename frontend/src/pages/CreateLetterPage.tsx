import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock, Lock, Send, User, Phone } from "lucide-react";
import { createLetter } from "@/lib/letters";
import { toast } from "@/hooks/use-toast";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import MediaAttachments, { Attachment } from "@/components/MediaAttachments";
import { scheduleLetterNotification } from "@/lib/notifications";

const CreateLetterPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme } = useTheme();
  const { profile } = useAuth();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("");
  const [isLocked, setIsLocked] = useState(true);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const state = location.state as { recipientName?: string; recipientPhone?: string } | null;
    if (state?.recipientName) {
      setRecipientName(state.recipientName);
      setRecipientPhone("");
    }
    if (state?.recipientPhone) {
      setRecipientPhone(state.recipientPhone);
    }
  }, [location.state]);

  const handleSend = async () => {
    if (sending) return;
    setSending(true);
    try {
      const deliveryISO = deliveryTime
        ? new Date(`${deliveryDate}T${deliveryTime}`).toISOString()
        : new Date(deliveryDate).toISOString();

      await createLetter({
        title,
        body,
        deliveryDate: deliveryISO,
        isLocked,
        recipientName: recipientName || (profile?.username ?? ""),
        recipientPhone: recipientPhone || undefined,
        attachments: attachments.length > 0 ? attachments : undefined,
      });
      scheduleLetterNotification(title, deliveryISO, recipientName || undefined);
      toast({
        title: "✉️ Letter Scheduled!",
        description: `"${title}" will be delivered on ${new Date(deliveryDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}.`,
      });
      navigate("/");
    } catch (err) {
      toast({
        title: "Failed to send letter",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <div className="max-w-5xl mx-auto px-5 pt-10 pb-10">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 mb-8"
        >
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-card flex items-center justify-center"
          >
            <ArrowLeft size={18} className="text-foreground" />
          </button>
          <h1 className="text-2xl font-bold text-foreground">New Letter</h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col gap-4"
        >
          {/* Recipient */}
          <div className="bg-card rounded-lg p-4 w-full overflow-hidden">
            <label className="text-sm text-muted-foreground mb-2 block">Recipient</label>
            <div className="flex items-center gap-3 mb-3 min-w-0">
              <User size={16} className="text-muted-foreground shrink-0" />
              <input
                type="text"
                placeholder="Recipient name (or yourself)"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="block flex-1 basis-0 min-w-0 max-w-full bg-transparent text-[16px] md:text-[15px] text-foreground placeholder:text-muted-foreground/50 outline-none"
              />
            </div>
            <div className="flex items-center gap-3 min-w-0">
              <Phone size={16} className="text-muted-foreground shrink-0" />
              <input
                type="tel"
                placeholder="Phone number "
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                inputMode="tel"
                className="block flex-1 basis-0 min-w-0 max-w-full bg-transparent text-[17px] md:text-[15px] text-foreground placeholder:text-muted-foreground/50 outline-none"
              />
            </div>
          </div>

          {/* Title */}
          <div className="bg-card rounded-lg p-4 w-full overflow-hidden">
            <label className="text-sm text-muted-foreground mb-2 block">Title</label>
            <input
              type="text"
              placeholder="Give your letter a title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="block w-full min-w-0 bg-transparent text-[16px] md:text-lg font-medium text-foreground placeholder:text-muted-foreground/50 outline-none"
            />
          </div>

          {/* Body */}
          <div className="bg-card rounded-lg p-4 w-full overflow-hidden">
            <label className="text-sm text-muted-foreground mb-2 block">Your Message</label>
            <textarea
              placeholder="Write your letter..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={6}
              className="block w-full min-w-0 bg-transparent text-[16px] md:text-[15px] text-foreground placeholder:text-muted-foreground/50 outline-none resize-none leading-relaxed"
            />
          </div>

          {/* Attachments */}
          <div className="bg-card rounded-lg p-4">
            <label className="text-sm text-muted-foreground mb-2 block">Attachments</label>
            <MediaAttachments attachments={attachments} onChange={setAttachments} />
          </div>

          {/* Delivery Date & Time */}
          <div className="bg-card rounded-lg p-4 w-full overflow-hidden">
            <label className="text-sm text-muted-foreground mb-2 block">Delivery Date</label>
            <div className="flex items-center gap-3 min-w-0">
              <Calendar size={16} className="text-primary shrink-0" />
              <input
                type="date"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
                className={`block flex-1 min-w-0 w-full bg-transparent text-[16px] md:text-[15px] text-foreground outline-none ${theme === "dark" ? "[color-scheme:dark]" : "[color-scheme:light]"}`}
              />
            </div>
            <div className="flex items-center gap-3 mt-3 min-w-0">
              <Clock size={16} className="text-primary shrink-0" />
              <input
                type="time"
                value={deliveryTime}
                onChange={(e) => setDeliveryTime(e.target.value)}
                className={`block flex-1 min-w-0 w-full bg-transparent text-[16px] md:text-[15px] text-foreground outline-none ${theme === "dark" ? "[color-scheme:dark]" : "[color-scheme:light]"}`}
              />
            </div>
          </div>

          {/* Lock Toggle */}
          <div className="bg-card rounded-lg p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Lock size={16} className="text-primary" />
              <div>
                <span className="text-[15px] text-foreground">Lock until delivery</span>
                <p className="text-xs text-muted-foreground">
                  Recipient can't open until the date
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsLocked(!isLocked)}
              className={`w-12 h-7 rounded-full transition-colors ${
                isLocked ? "bg-primary" : "bg-secondary"
              } relative`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-foreground absolute top-1 transition-all ${
                  isLocked ? "right-1" : "left-1"
                }`}
              />
            </button>
          </div>

          {/* Send */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleSend}
            disabled={!title || !deliveryDate || sending}
            className="w-full py-4 rounded-lg bg-primary text-primary-foreground font-semibold text-[15px] flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed mt-2"
          >
            <Send size={18} />
            {sending ? "Sending…" : "Schedule Letter"}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

export default CreateLetterPage;
