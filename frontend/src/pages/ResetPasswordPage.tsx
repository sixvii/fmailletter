import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Send } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/api";
import { Spinner } from "@/components/ui/spinner";

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const prefillEmail = (location.state as { email?: string } | null)?.email || "";
  const [email, setEmail] = useState(prefillEmail);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast({ title: "Email is required" });
      return;
    }
    if (password.length < 6) {
      toast({ title: "Password must be at least 6 characters" });
      return;
    }
    if (password !== confirmPassword) {
      toast({ title: "Passwords don't match" });
      return;
    }
    setLoading(true);
    try {
      await apiRequest("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      toast({ title: "Password updated!", description: "You can now sign in with your new password." });
      navigate("/login");
    } catch (error) {
      toast({ title: "Error", description: (error as Error).message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left side - Image (hidden on small screens) */}
      <div className="hidden lg:w-1/4 lg:flex lg:items-center lg:justify-center lg:h-screen relative overflow-hidden">
        <img src="/letterimage.png" alt="Letter" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-transparent" />
        <h1 className="absolute top-6 left-4 right-4 text-[#DBDBDB] text-[30px] font-bold leading-tight drop-shadow-md">
          Create your<br/><span className='text-[19px] font-[405]'>Future Message or Letter</span>
        </h1>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-3/4 flex items-center justify-start px-5 lg:pl-32 lg:pr-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          <div className="flex flex-col items-start mb-10">
            <h1 className="text-3xl font-bold text-foreground">New Password</h1>
            <p className="text-muted-foreground text-[15px] mt-1">Enter your new password</p>
          </div>

        <form onSubmit={handleReset} className="flex flex-col gap-4">
          <div className="bg-card rounded-lg p-4">
            <label className="text-sm text-muted-foreground mb-1.5 block">Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent text-[15px] text-foreground placeholder:text-muted-foreground/50 outline-none"
            />
          </div>

          <div className="bg-card rounded-lg p-4">
            <label className="text-sm text-muted-foreground mb-1.5 block">New Password</label>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-transparent text-[15px] text-foreground placeholder:text-muted-foreground/50 outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="showPassword"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
              className="w-4 h-4 cursor-pointer"
            />
            <label htmlFor="showPassword" className="text-sm text-muted-foreground cursor-pointer select-none">
              Show password
            </label>
          </div>

          <div className="bg-card rounded-lg p-4">
            <label className="text-sm text-muted-foreground mb-1.5 block">Confirm Password</label>
            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-transparent text-[15px] text-foreground placeholder:text-muted-foreground/50 outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="showConfirmPassword"
              checked={showConfirmPassword}
              onChange={(e) => setShowConfirmPassword(e.target.checked)}
              className="w-4 h-4 cursor-pointer"
            />
            <label htmlFor="showConfirmPassword" className="text-sm text-muted-foreground cursor-pointer select-none">
              Show password
            </label>
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-lg bg-primary text-primary-foreground font-semibold text-[15px] mt-2 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <Spinner size="sm" className="text-primary-foreground" />}
            {loading ? "Updating..." : "Update Password"}
          </motion.button>

          <p className="text-left text-muted-foreground text-sm mt-1">
            Remember your password?{" "}
            <button type="button" onClick={() => navigate("/login")} className="text-primary font-medium">
              Sign In
            </button>
          </p>
        </form>
        </motion.div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
