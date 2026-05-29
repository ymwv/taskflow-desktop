import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export function MouseGlowBackground() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(mouseX, { stiffness: 50, damping: 30 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 30 });

  const springX2 = useSpring(mouseX, { stiffness: 30, damping: 25 });
  const springY2 = useSpring(mouseY, { stiffness: 30, damping: 25 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Animated mesh gradient */}
      <div className="absolute inset-0 gradient-mesh opacity-60" />

      {/* Pink glow orb */}
      <motion.div
        className="absolute w-[600px] h-[600px] rounded-full opacity-40"
        style={{
          x: springX,
          y: springY,
          translateX: "-50%",
          translateY: "-50%",
          background:
            "radial-gradient(circle, rgba(244,164,180,0.5) 0%, rgba(244,164,180,0) 70%)",
        }}
      />

      {/* Blue glow orb */}
      <motion.div
        className="absolute w-[500px] h-[500px] rounded-full opacity-35"
        style={{
          x: springX2,
          y: springY2,
          translateX: "-40%",
          translateY: "-35%",
          background:
            "radial-gradient(circle, rgba(168,208,230,0.5) 0%, rgba(168,208,230,0) 70%)",
        }}
      />

      {/* Floating shapes */}
      <motion.div
        className="absolute top-[10%] left-[15%] w-20 h-20 rounded-full border-2 border-pink/20"
        animate={{ y: [0, -20, 0], rotate: [0, 10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-[60%] right-[10%] w-16 h-16 rounded-2xl border-2 border-blue/20 rotate-12"
        animate={{ y: [0, 15, 0], rotate: [12, 22, 12] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-[30%] right-[25%] w-3 h-3 rounded-full bg-purple/30"
        animate={{ y: [0, -30, 0], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-[20%] left-[30%] w-4 h-4 rounded-full bg-pink/30"
        animate={{ y: [0, 20, 0], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-[70%] left-[5%] w-2 h-2 rounded-full bg-green/40"
        animate={{ y: [0, -15, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}
