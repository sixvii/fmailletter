import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Send } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "@/hooks/use-toast";
import { Spinner } from "@/components/ui/spinner";

const SignupPage = () => {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password) {
      toast({ title: "Please fill in required fields" });
      return;
    }
    setLoading(true);
    const { error } = await signUp(email, password, { name, phone, gender });
    setLoading(false);
    if (error) {
      toast({ title: "Sign up failed", description: error.message });
    } else {
      toast({ title: "Account created!", description: "You're signed in and ready to send a letter." });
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
          Create your<br/><span className='text-[19px] font-[405]'>Future Message or Letter</span>
        </h1>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-3/4 flex items-center justify-start px-5 lg:pl-32 lg:pr-10 overflow-x-hidden">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm overflow-x-hidden"
        >
          <div className="flex flex-col items-start mb-3">
            <h1 className="text-[28px] font-semibold leading-tight text-foreground lg:hidden">
              Create your Account
            </h1>
            <p className="text-muted-foreground text-[15px] mt-1">Start sending letters to the future</p>
          </div>

        <form onSubmit={handleSignup} className="flex flex-col gap-4">
          <div className="bg-card rounded-lg p-4">
            <label htmlFor="signup-name" className="text-sm text-muted-foreground mb-1.5 block">Full Name *</label>
            <input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-w-0 bg-transparent text-[16px] md:text-[15px] text-foreground placeholder:text-muted-foreground/50 outline-none"
            />
          </div>

          <div className="bg-card rounded-lg p-4">
            <label htmlFor="signup-email" className="text-sm text-muted-foreground mb-1.5 block">Email *</label>
            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-w-0 bg-transparent text-[16px] md:text-[15px] text-foreground placeholder:text-muted-foreground/50 outline-none"
            />
          </div>

          <div className="bg-card rounded-lg p-4">
            <label htmlFor="signup-phone" className="text-sm text-muted-foreground mb-1.5 block">Phone Number</label>
            <input
              id="signup-phone"
              name="tel"
              type="tel"
              autoComplete="tel"
              placeholder="+1 (555) 123-4567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full min-w-0 bg-transparent text-[16px] md:text-[15px] text-foreground placeholder:text-muted-foreground/50 outline-none"
            />
          </div>

          <div className="bg-card rounded-lg p-4">
            <label htmlFor="signup-gender" className="text-sm text-muted-foreground mb-1.5 block">Gender</label>
            <select
              id="signup-gender"
              name="gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full min-w-0 bg-transparent text-[16px] md:text-[15px] text-foreground outline-none [&>option]:bg-card [&>option]:text-foreground"
            >
              <option value="" disabled>Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="prefer-not">Prefer not to say</option>
            </select>
          </div>

          <div className="bg-card rounded-lg p-4">
            <label htmlFor="signup-password" className="text-sm text-muted-foreground mb-1.5 block">Password *</label>
            <input
              id="signup-password"
              name="new-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              minLength={6}
              required
              placeholder="Create a password (6+ characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-w-0 bg-transparent text-[16px] md:text-[15px] text-foreground placeholder:text-muted-foreground/50 outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="showPasswordSignup"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
              className="w-6 h-6 sm:w-6 sm:h-6 cursor-pointer"
            />
            <label htmlFor="showPasswordSignup" className="text-sm text-muted-foreground cursor-pointer select-none">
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
            {loading ? "Creating account..." : "Create Account"}
          </motion.button>

          <p className=" text-muted-foreground text-sm mt-1">
            Already have an account?{" "}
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

export default SignupPage;
