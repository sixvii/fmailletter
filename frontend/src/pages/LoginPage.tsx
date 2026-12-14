import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Send, ArrowLeft } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/api";
import { Spinner } from "@/components/ui/spinner";

const LoginPage = () => {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      toast({ title: "Please enter your email" });
      return;
    }
    setForgotLoading(true);
    try {
      await apiRequest("/auth/request-password-reset", {
        method: "POST",
        body: JSON.stringify({ email: forgotEmail }),
      });
      setShowForgot(false);
      navigate("/reset-password", { state: { email: forgotEmail } });
    } catch (error) {
      toast({ title: "Error", description: (error as Error).message });
    } finally {
      setForgotLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setLoginError("Please fill in all fields");
      return;
    }
    setLoginError("");
    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) {
      setLoginError(error.message || "Sign in failed");
    } else {
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen bg-background flex overflow-x-hidden">
      {/* Left side - Image (hidden on small screens) */}
      <div className="hidden lg:w-1/4 lg:flex lg:items-center lg:justify-center lg:h-screen relative overflow-hidden">
        <img src="/letterimage.png" alt="Letter" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-transparent" />
        <h1 className="absolute top-6 left-4 right-4 text-[#DBDBDB] text-[30px] font-bold leading-tight drop-shadow-md">
          Log in<br/><span className='text-[16px] font-[405]'> To create Future Message or Letter</span>
        </h1>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-3/4 flex items-center justify-start px-5 lg:pl-32 lg:pr-10 overflow-x-hidden">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm overflow-x-hidden"
        >
          <div className="flex flex-col items-start mb-10">
            <h1 className="text-[28px] font-semibold leading-tight text-foreground lg:hidden">
              Log in your Account
            </h1>
            <p className="text-muted-foreground text-[15px] mt-1">Send messages through time</p>
          </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div className="bg-card rounded-lg p-4">
            <label htmlFor="login-email" className="text-sm text-muted-foreground mb-1.5 block">Email</label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="Enter your email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (loginError) setLoginError("");
              }}
              className="w-full min-w-0 bg-transparent text-[16px] md:text-[15px] text-foreground placeholder:text-muted-foreground/50 outline-none"
            />
          </div>

          <div className="bg-card rounded-lg p-4">
            <label htmlFor="login-password" className="text-sm text-muted-foreground mb-1.5 block">Password</label>
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (loginError) setLoginError("");
              }}
              className="w-full min-w-0 bg-transparent text-[16px] md:text-[15px] text-foreground placeholder:text-muted-foreground/50 outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="showPassword"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
              className="w-6 h-6 sm:w-6 sm:h-6 cursor-pointer"
            />
            <label htmlFor="showPassword" className="text-sm text-muted-foreground cursor-pointer select-none">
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
            {loading ? "Signing in..." : "Sign In"}
          </motion.button>

          <button
            type="button"
            onClick={() => {
              setForgotEmail(email);
              setShowForgot(true);
            }}
            className="text-primary text-sm font-medium mt-1 self-start"
          >
            Forgot Password?
          </button>

          <p className="text-left text-muted-foreground text-sm mt-0.5">
            Don't have an account?{" "}
            <button type="button" onClick={() => navigate("/signup")} className="text-primary font-medium">
              Sign Up
            </button>
          </p>

          {loginError && (
            <p className="text-sm text-destructive mt-1" role="alert" aria-live="polite">
              {loginError}
            </p>
          )}
        </form>

        {/* Forgot Password Modal */}
        <AnimatePresence>
          {showForgot && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center px-5"
              onClick={() => setShowForgot(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-card rounded-lg p-6 w-full max-w-sm"
              >
                <button onClick={() => setShowForgot(false)} className="mb-4 text-muted-foreground">
                  <ArrowLeft size={20} />
                </button>
                <h3 className="text-lg font-semibold text-foreground mb-1">Reset Password</h3>
                <p className="text-sm text-muted-foreground mb-5">Enter your email and we'll send you a reset link.</p>
                <form onSubmit={handleForgotPassword} className="flex flex-col gap-4">
                  <div className="bg-secondary rounded-lg p-4">
                    <label className="text-sm text-muted-foreground mb-1.5 block">Email</label>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="w-full min-w-0 bg-transparent text-[16px] md:text-[15px] text-foreground placeholder:text-muted-foreground/50 outline-none"
                    />
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    disabled={forgotLoading}
                    className="w-full py-4 rounded-lg bg-primary text-primary-foreground font-semibold text-[15px] disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {forgotLoading && <Spinner size="sm" className="text-primary-foreground" />}
                    {forgotLoading ? "Sending..." : "Send Reset Link"}
                  </motion.button>
                  <button
                    type="button"
                    onClick={() => navigate("/reset-password", { state: { email: forgotEmail || email } })}
                    className="w-full py-3 rounded-lg bg-secondary text-foreground font-medium text-[15px]"
                  >
                    Go To Reset Page
                  </button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
