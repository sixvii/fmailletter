import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Moon, Sun, Lock, Download, Trash2, LogOut, Camera, Bell, Palette } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { isPasscodeEnabled, setPasscode, removePasscode, verifyPasscode } from "@/lib/passcode";
import { useState, useRef } from "react";
import { toast } from "@/hooks/use-toast";
import {
  requestNotificationPermission,
  isNotificationEnabled,
  setNotificationEnabled,
  isNotificationPreferenceEnabled,
} from "@/lib/notifications";
import { apiRequest, apiUpload } from "@/lib/api";
import { Spinner } from "@/components/ui/spinner";
import AccentColorPicker from "@/components/AccentColorPicker";

const SettingsPage = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { user, profile, signOut, refreshProfile } = useAuth();
  const [showPasscodeModal, setShowPasscodeModal] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState("");
  const [passcodeConfirm, setPasscodeConfirm] = useState("");
  const [passcodeStep, setPasscodeStep] = useState<"enter" | "confirm" | "remove">("enter");
  const [passcodeEnabled, setPasscodeEnabled] = useState(isPasscodeEnabled());
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [notificationsOn, setNotificationsOn] = useState(isNotificationEnabled());
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);

  const compressImageIfNeeded = async (file: File): Promise<File> => {
    const maxBytes = 4 * 1024 * 1024;
    if (!file.type.startsWith("image/") || file.size <= maxBytes) {
      return file;
    }

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error("Failed to read image file"));
        reader.readAsDataURL(file);
      });

      const image = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Failed to load image"));
        img.src = dataUrl;
      });

      const maxDimension = 1600;
      const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
      const width = Math.max(1, Math.round(image.width * scale));
      const height = Math.max(1, Math.round(image.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return file;
      ctx.drawImage(image, 0, 0, width, height);

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((result) => resolve(result), "image/jpeg", 0.82);
      });

      if (!blob) return file;
      const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
      return new File([blob], `${nameWithoutExt || "avatar"}.jpg`, { type: "image/jpeg" });
    } catch {
      return file;
    }
  };

  const handleToggleNotifications = async () => {
    if (notificationsOn) {
      setNotificationEnabled(false);
      setNotificationsOn(false);
      return;
    }

    const granted = await requestNotificationPermission();
    if (granted) {
      setNotificationEnabled(true);
      setNotificationsOn(true);
    } else {
      setNotificationEnabled(false);
      setNotificationsOn(false);
    }
  };

  const handlePasscodeClick = () => {
    if (passcodeEnabled) {
      setPasscodeStep("remove");
    } else {
      setPasscodeStep("enter");
    }
    setPasscodeInput("");
    setPasscodeConfirm("");
    setShowPasscodeModal(true);
  };

  const handlePasscodeSubmit = () => {
    if (passcodeStep === "enter") {
      if (passcodeInput.length !== 4) {
        toast({ title: "Passcode must be exactly 4 digits" });
        return;
      }
      setPasscodeStep("confirm");
      setPasscodeConfirm("");
    } else if (passcodeStep === "confirm") {
      if (passcodeConfirm !== passcodeInput) {
        toast({ title: "Passcodes don't match", description: "Please try again." });
        setPasscodeStep("enter");
        setPasscodeInput("");
        setPasscodeConfirm("");
        return;
      }
      setPasscode(passcodeInput);
      setPasscodeEnabled(true);
      setShowPasscodeModal(false);
      toast({ title: "🔒 Passcode Set", description: "Your letters are now protected." });
    } else if (passcodeStep === "remove") {
      if (verifyPasscode(passcodeInput)) {
        removePasscode();
        setPasscodeEnabled(false);
        setShowPasscodeModal(false);
        toast({ title: "🔓 Passcode Removed" });
      } else {
        toast({ title: "Incorrect passcode" });
        setPasscodeInput("");
      }
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!user) {
      toast({ title: "Please sign in to upload a profile picture" });
      e.target.value = "";
      return;
    }
    setUploadingAvatar(true);
    try {
      const uploadFile = await compressImageIfNeeded(file);
      const formData = new FormData();
      formData.append("file", uploadFile);
      const upload = await apiUpload<{ url: string }>("/uploads", formData);
      await apiRequest("/profiles/me", {
        method: "PUT",
        auth: true,
        body: JSON.stringify({ avatar_url: upload.url }),
      });
      setAvatarPreviewUrl(upload.url);
      await refreshProfile();
      toast({ title: "Profile picture updated!" });
    } catch (error) {
      toast({ title: "Upload failed", description: (error as Error).message });
    } finally {
      setUploadingAvatar(false);
      e.target.value = "";
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      toast({ title: "Please enter your password" });
      return;
    }
    setDeletingAccount(true);
    try {
      await apiRequest("/auth/delete-account", {
        method: "DELETE",
        auth: true,
        body: JSON.stringify({ password: deletePassword }),
      });
      toast({ title: "Account deleted", description: "Your account has been permanently deleted." });
      await signOut();
      navigate("/login");
    } catch (error) {
      toast({ title: "Error", description: (error as Error).message });
    } finally {
      setDeletingAccount(false);
      setDeletePassword("");
    }
  };

  const displayName = profile?.name || "User";
  const initial = displayName[0]?.toUpperCase() || "U";

  const settingsItems = [
    {
      icon: theme === "dark" ? Moon : Sun,
      label: "Appearance",
      desc: theme === "dark" ? "Dark mode" : "Light mode",
      onClick: toggleTheme,
    },
    {
      icon: Lock,
      label: "Passcode Lock",
      desc: passcodeEnabled ? "Enabled" : "Protect your letters",
      onClick: handlePasscodeClick,
    },
    {
      icon: Bell,
      label: "Notifications",
      desc: notificationsOn ? "Enabled" : "Enable push notifications",
      onClick: handleToggleNotifications,
    },
    { icon: Download, label: "Export Letters", desc: "Download your data", onClick: () => {} },
    { 
      icon: Trash2, 
      label: "Delete Account", 
      desc: "Permanently delete", 
      destructive: true, 
      onClick: () => {
        setDeletePassword("");
        setShowDeleteModal(true);
      } 
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-28">
      <div className="max-w-5xl mx-auto px-5">
        <div className="sticky top-0 z-40 bg-background pt-2 pb-4">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:text-[34px] text-[24px] font-bold text-foreground"
          >
            Settings
          </motion.h1>
        </div>

        {/* Profile section with avatar upload */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={() => navigate("/profile")}
          className="bg-card rounded-lg p-4 mb-6 flex items-center gap-4 cursor-pointer active:scale-[0.98] transition-transform"
        >
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden">
              {(avatarPreviewUrl || profile?.avatar_url) ? (
                <img src={avatarPreviewUrl || profile?.avatar_url || ""} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-primary font-semibold text-lg">{initial}</span>
              )}
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                avatarInputRef.current?.click();
              }}
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary flex items-center justify-center"
            >
              <Camera size={13} className="text-primary-foreground" />
            </button>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onClick={(e) => e.stopPropagation()}
              onChange={handleAvatarUpload}
            />
          </div>
          <div className="flex-1">
            <h3 className="text-[15px] font-medium text-foreground flex items-center gap-2">
              {uploadingAvatar && <Spinner size="sm" />}
              {uploadingAvatar ? "Uploading..." : displayName}
            </h3>
            <p className="text-sm text-muted-foreground">
              {profile?.username ? `@${profile.username}` : "Manage your account"}
            </p>
          </div>
          <ChevronRight size={18} className="text-muted-foreground" />
        </motion.div>

        {/* Accent Color Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-card rounded-lg p-4 mb-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
              <Palette size={18} className="text-foreground" />
            </div>
            <div>
              <h4 className="text-[15px] font-medium text-foreground">Accent Color</h4>
              <p className="text-sm text-muted-foreground">Customize letter card colors</p>
            </div>
          </div>
          <AccentColorPicker />
        </motion.div>

        <div className="flex flex-col gap-2">
          {settingsItems.map((item, i) => (
            <div key={item.label}>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i }}
                onClick={item.onClick}
                className="bg-card rounded-lg p-4 flex items-center gap-4 cursor-pointer active:scale-[0.98] transition-transform"
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  item.destructive ? "bg-destructive/20" : "bg-secondary"
                }`}>
                  <item.icon size={18} className={item.destructive ? "text-destructive" : "text-foreground"} />
                </div>
                <div className="flex-1">
                  <h4 className={`text-[15px] font-medium ${item.destructive ? "text-destructive" : "text-foreground"}`}>
                    {item.label}
                  </h4>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
                <ChevronRight size={18} className="text-muted-foreground" />
              </motion.div>

            </div>
          ))}
        </div>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          onClick={handleSignOut}
          className="mt-8 flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mx-auto"
        >
          <LogOut size={16} />
          <span className="text-[15px]">Sign Out</span>
        </motion.button>
      </div>
      <BottomNav />

      {/* Passcode Modal */}
      <AnimatePresence>
        {showPasscodeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center px-5"
            onClick={() => setShowPasscodeModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card rounded-lg p-6 w-full max-w-sm"
            >
              <h3 className="text-lg font-semibold text-foreground mb-1">
                {passcodeStep === "remove" ? "Remove Passcode" : passcodeStep === "confirm" ? "Confirm Passcode" : "Set Passcode"}
              </h3>
              <p className="text-sm text-muted-foreground mb-5">
                {passcodeStep === "remove"
                  ? "Enter your current passcode to remove it."
                  : passcodeStep === "confirm"
                  ? "Re-enter your passcode to confirm."
                  : "Choose a 4-digit passcode to protect your letters."}
              </p>
              <div className="flex gap-3 justify-center mb-5">
                {[0, 1, 2, 3].map((i) => (
                  <input
                    key={i}
                    type="password"
                    inputMode="numeric"
                    maxLength={1}
                    autoFocus={i === 0}
                    value={
                      passcodeStep === "confirm"
                        ? passcodeConfirm[i] || ""
                        : passcodeInput[i] || ""
                    }
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "");
                      if (passcodeStep === "confirm") {
                        const arr = passcodeConfirm.split("");
                        arr[i] = val.slice(-1);
                        setPasscodeConfirm(arr.join(""));
                      } else {
                        const arr = passcodeInput.split("");
                        arr[i] = val.slice(-1);
                        setPasscodeInput(arr.join(""));
                      }
                      if (val && i < 3) {
                        const next = e.target.parentElement?.children[i + 1] as HTMLInputElement;
                        next?.focus();
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Backspace") {
                        const current = passcodeStep === "confirm" ? passcodeConfirm : passcodeInput;
                        if (!current[i] && i > 0) {
                          const prev = (e.target as HTMLElement).parentElement?.children[i - 1] as HTMLInputElement;
                          prev?.focus();
                        }
                      }
                    }}
                    className="w-14 h-14 rounded-xl bg-secondary text-center text-2xl font-bold text-foreground outline-none border-2 border-border focus:border-primary transition-colors"
                  />
                ))}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowPasscodeModal(false)}
                  className="flex-1 py-3 rounded-lg bg-secondary text-foreground font-medium text-[15px]"
                >
                  Cancel
                </button>
                <button
                  onClick={handlePasscodeSubmit}
                  className="flex-1 py-3 rounded-lg bg-primary text-primary-foreground font-medium text-[15px]"
                >
                  {passcodeStep === "remove" ? "Remove" : passcodeStep === "confirm" ? "Confirm" : "Next"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Account Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center px-5"
            onClick={() => setShowDeleteModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card rounded-lg p-6 w-full max-w-sm"
            >
              <h3 className="text-lg font-semibold text-destructive mb-1">
                Delete Account
              </h3>
              <p className="text-sm text-muted-foreground mb-5">
                This action cannot be undone. All your letters and data will be permanently deleted. Please enter your password to confirm.
              </p>
              <div className="bg-secondary rounded-lg p-4 mb-5">
                <label className="text-sm text-muted-foreground mb-1.5 block">Password</label>
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  className="w-full bg-transparent text-[15px] text-foreground placeholder:text-muted-foreground/50 outline-none"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && deletePassword) {
                      handleDeleteAccount();
                    }
                  }}
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setDeletePassword("");
                  }}
                  className="flex-1 py-3 rounded-lg bg-secondary text-foreground font-medium text-[15px]"
                  disabled={deletingAccount}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteAccount}
                  disabled={deletingAccount}
                  className="flex-1 py-3 rounded-lg bg-destructive text-destructive-foreground font-medium text-[15px] disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {deletingAccount && <Spinner size="sm" className="text-destructive-foreground" />}
                  {deletingAccount ? "Deleting..." : "Delete"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SettingsPage;
