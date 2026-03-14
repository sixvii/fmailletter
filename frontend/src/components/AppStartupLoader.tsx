import { motion } from "framer-motion";

const robots = [
  {
    src: "/robot2.png",
    alt: "Robot one",
    size: "w-14 h-14 sm:w-13 sm:h-13",
    orbit: 74,
    duration: 4.8,
    delay: 0,
  },
  {
    src: "/robot2.png",
    alt: "Robot two",
    size: "w-14 h-14 sm:w-13 sm:h-13",
    orbit: 74,
    duration: 4.8,
    delay: -2.4,
  },
];

const AppStartupLoader = () => {
  return (
    <div className="fixed inset-0 z-[120] overflow-hidden bg-background">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.08),_transparent_38%),radial-gradient(circle_at_bottom,_rgba(255,255,255,0.05),_transparent_42%)]" />
      <div className="relative flex min-h-screen flex-col items-center justify-center px-6">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
          className="relative flex h-48 w-48 items-center justify-center sm:h-56 sm:w-56"
        >
          <div className="absolute h-32 w-32 rounded-full border border-white/10 sm:h-36 sm:w-36" />
          <div className="absolute h-44 w-44 rounded-full border border-dashed border-white/15 sm:h-32 sm:w-32" />

          {robots.map((robot) => (
            <motion.div
              key={robot.src}
              animate={{ rotate: 360 }}
              transition={{
                duration: robot.duration,
                repeat: Infinity,
                ease: "linear",
                delay: robot.delay,
              }}
              className="absolute inset-0"
            >
              <div
                className="absolute left-1/2 top-1/2"
                style={{ transform: `translate(-50%, -50%) translateY(-${robot.orbit}px)` }}
              >
                <motion.img
                  src={robot.src}
                  alt={robot.alt}
                  animate={{ rotate: -360, y: [0, -4, 0] }}
                  transition={{
                    rotate: { duration: robot.duration, repeat: Infinity, ease: "linear" },
                    y: { duration: 1.8, repeat: Infinity, ease: "easeInOut" },
                  }}
                  className={`${robot.size} select-none object-contain drop-shadow-[0_18px_30px_rgba(0,0,0,0.35)]`}
                  draggable={false}
                />
              </div>
            </motion.div>
          ))}

          <motion.div
            animate={{ scale: [0.96, 1.04, 0.96], opacity: [0.55, 0.9, 0.55] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            className="flex h-5 w-5 items-center justify-center rounded-full  bg-white/5 shadow-[0_0_30px_rgba(255,255,255,0.08)] backdrop-blur-md sm:h-14 sm:w-14"
          >
            <div className="h-2 w-2 rounded-full bg-white/80 shadow-[0_0_12px_rgba(255,255,255,0.7)]" />
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.45 }}
          className="mt-10 flex flex-col items-center gap-2 text-center"
        >
          
        </motion.div>
      </div>
    </div>
  );
};

export default AppStartupLoader;