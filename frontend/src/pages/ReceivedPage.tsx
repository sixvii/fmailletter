import { Mail, Unlock, Lock, Reply, Sparkles, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import BottomNav from "@/components/BottomNav";
import { fetchReceivedLetters, markLetterRead, formatDate, formatDateTime, Letter } from "@/lib/letters";
import { useState, useEffect, useRef } from "react";
import LetterAttachments from "@/components/LetterAttachments";
import { isPasscodeEnabled, verifyPasscode } from "@/lib/passcode";

const ReceivedPage = () => {
  const navigate = useNavigate();
  const [openId, setOpenId] = useState<string | null>(null);
  const [letters, setLetters] = useState<Letter[]>([]);
  const [unlocking, setUnlocking] = useState<string | null>(null);
  const [showPasscodePrompt, setShowPasscodePrompt] = useState(false);
  const [passcodeDigits, setPasscodeDigits] = useState(["", "", "", ""]);
  const [passcodeError, setPasscodeError] = useState("");
  const [pendingLetterId, setPendingLetterId] = useState<string | null>(null);
  const passcodeRefs = useRef<(HTMLInputElement | null)[]>([]);
  const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--letter-accent').trim() || '#D87D35';

  useEffect(() => {
    fetchReceivedLetters()
      .then(setLetters)
      .catch(() => {});
  }, []);

  const openLetterContent = (letterId: string) => {
    setUnlocking(letterId);
    setTimeout(() => {
      setUnlocking(null);
      setOpenId(letterId);
      markLetterRead(letterId);
    }, 600);
  };

  const resetPasscodePrompt = () => {
    setPendingLetterId(null);
    setPasscodeDigits(["", "", "", ""]);
    setPasscodeError("");
  };

  const submitPasscode = (overrideCode?: string) => {
    if (!pendingLetterId) return;
    const code = overrideCode ?? passcodeDigits.join("");

    if (code.length !== 4 || !verifyPasscode(code)) {
      setPasscodeError("Incorrect passcode. Try again.");
      setPasscodeDigits(["", "", "", ""]);
      setTimeout(() => passcodeRefs.current[0]?.focus(), 0);
      return;
    }

    const letterId = pendingLetterId;
    setShowPasscodePrompt(false);
    resetPasscodePrompt();
    openLetterContent(letterId);
  };

  const handleOpen = (letterId: string) => {
    if (openId === letterId) {
      setOpenId(null);
      return;
    }

    const letter = letters.find((l) => l.id === letterId);
    if (!letter) {
      return;
    }

    if (isPasscodeEnabled()) {
      setPendingLetterId(letterId);
      setPasscodeDigits(["", "", "", ""]);
      setPasscodeError("");
      setShowPasscodePrompt(true);
      setTimeout(() => passcodeRefs.current[0]?.focus(), 0);
      return;
    }

    openLetterContent(letterId);
  };

  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitPasscode();
  };

  const handleDigitChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const nextDigits = [...passcodeDigits];
    nextDigits[index] = value.slice(-1);
    setPasscodeDigits(nextDigits);
    setPasscodeError("");

    if (value && index < 3) {
      passcodeRefs.current[index + 1]?.focus();
    }

    if (value && index === 3 && nextDigits.every((d) => d.length === 1)) {
      const fullCode = nextDigits.join("");
      setTimeout(() => submitPasscode(fullCode), 0);
    }
  };

  const handleDigitKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !passcodeDigits[index] && index > 0) {
      passcodeRefs.current[index - 1]?.focus();
    }
  };

  return (
    <div className="min-h-screen bg-background pb-28">
      <div className="max-w-5xl mx-auto px-5">
        {/* Sticky Header */}
        <div className="sticky top-0 z-40 bg-background pt-2 pb-4">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:text-[34px] text-[24px] font-bold text-foreground"
          >
            Received
          </motion.h1>
        </div>

        {letters.length === 0 ? (
          <div className="flex flex-col items-center justify-center pt-20 text-muted-foreground">
            <Mail size={48} className="mb-4 opacity-40" />
            <p className="text-[15px]">No letters received yet</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {letters.map((letter, i) => (
              <motion.div
                key={letter.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i }}
                onClick={() => handleOpen(letter.id)}
                className="rounded-[13px] p-4 cursor-pointer active:scale-[0.98] transition-transform border-0"
                style={{ backgroundColor: accentColor }}
              >
                <div className="flex items-start gap-3">
                  {/* Sender avatar — left side */}
                  <div className="shrink-0">
                    {letter.senderAvatarUrl ? (
                      <img
                        src={letter.senderAvatarUrl}
                        alt={letter.senderName || letter.senderUsername || "Sender"}
                        className="w-10 h-10 rounded-full object-cover ring-2 ring-white/30"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-white/20 ring-2 ring-white/30 flex items-center justify-center">
                        <span className="text-white text-sm font-semibold">
                          {(letter.senderName || letter.senderUsername || "?").charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Letter info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        {i === 0 && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white bg-white/20 px-2 py-1 rounded-[7px] mb-1.5">
                            <Sparkles size={12} />
                            Latest Letter
                          </span>
                        )}
                        <p className="text-xs text-white/80 font-medium truncate">
                          {letter.senderName || (letter.senderUsername ? `@${letter.senderUsername}` : "Unknown")}
                        </p>
                        <h4 className="text-[15px] font-medium text-white mt-0.5 truncate">
                          {letter.title}
                        </h4>
                        <span className="text-xs text-white/60">
                          Delivered {formatDateTime(letter.deliveryDate)}
                        </span>
                      </div>
                      <AnimatePresence mode="wait">
                        {unlocking === letter.id ? (
                          <motion.div
                            key="unlocking"
                            initial={{ rotate: -20, scale: 1.2 }}
                            animate={{ rotate: 0, scale: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.4 }}
                          >
                            <Unlock size={16} className="text-white mt-1 shrink-0" />
                          </motion.div>
                        ) : openId === letter.id ? (
                          <motion.div key="open" initial={{ scale: 0 }} animate={{ scale: 1 }}>
                            <Unlock size={16} className="text-white mt-1 shrink-0" />
                          </motion.div>
                        ) : (
                          <Lock size={16} className="text-white mt-1 shrink-0" />
                        )}
                      </AnimatePresence>
                    </div>

                    <AnimatePresence>
                      {openId === letter.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <p className="text-sm text-white mt-3 leading-relaxed">
                            {letter.body}
                          </p>
                          <div onClick={(e) => e.stopPropagation()}>
                            <LetterAttachments attachments={letter.attachments} />
                          </div>
                          {(letter.senderUsername || letter.recipientName) && (
                            <p className="text-xs text-white mt-2">
                              From: {letter.senderUsername ? `@${letter.senderUsername.replace(/^@+/, "")}` : letter.recipientName}
                            </p>
                          )}
                          <p className="text-xs text-white/70 mt-2">
                            Sent {formatDate(letter.sentDate)}
                          </p>
                      <div className="mt-3 p-3 rounded-lg bg-white/10 border border-white/20 flex items-center justify-between gap-3">
                          <div className="mt-3 p-3 rounded-lg bg-white/10 border border-white/20 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-white">Send a reply</p>
                              <p className="text-xs text-white/70">Write back with text, media, or voice note.</p>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/reply/${letter.id}`);
                              }}
                              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-[11px] bg-white/20 border border-white text-white text-sm font-medium"
                            >
                              <Reply size={14} />
                              Reply
                              <ArrowRight size={14} />
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>{/* end flex-1 */}
                </div>{/* end flex items-start gap-3 */}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showPasscodePrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center px-5"
            onClick={() => {
              setShowPasscodePrompt(false);
              resetPasscodePrompt();
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-card rounded-[13px] p-6 w-full max-w-sm"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold text-foreground mb-1">Enter Passcode</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Passcode is required to open this received letter.
              </p>
              <form onSubmit={handlePasscodeSubmit} className="flex flex-col gap-3">
                <div className="flex items-center justify-center gap-3">
                  {passcodeDigits.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        passcodeRefs.current[i] = el;
                      }}
                      type="password"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleDigitChange(i, e.target.value)}
                      onKeyDown={(e) => handleDigitKeyDown(i, e)}
                      className={`w-12 h-12 rounded-xl text-center text-xl font-semibold outline-none transition-colors ${
                        passcodeError
                          ? "bg-destructive/20 border-2 border-destructive text-destructive"
                          : "bg-secondary border-2 border-border text-foreground focus:border-primary"
                      }`}
                    />
                  ))}
                </div>
                {passcodeError && (
                  <p className="text-xs text-destructive">{passcodeError}</p>
                )}
                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasscodePrompt(false);
                      resetPasscodePrompt();
                    }}
                    className="flex-1 py-3 rounded-lg bg-secondary text-foreground font-medium text-[15px]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 rounded-lg bg-primary text-primary-foreground font-medium text-[15px]"
                  >
                    Open
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <BottomNav />
    </div>
  );
};

export default ReceivedPage;
