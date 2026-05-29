import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";
import { LayoutGrid, ChevronLeft, Sparkles, Plus } from "lucide-react";

interface GlassNavbarProps {
  activeBoard: { name: string; emoji: string } | null;
  onBack: () => void;
  onNewBoard: () => void;
}

function MagneticButton({
  children,
  onClick,
  className,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 150, damping: 15 });
  const springY = useSpring(y, { stiffness: 150, damping: 15 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distX = (e.clientX - centerX) * 0.15;
    const distY = (e.clientY - centerY) * 0.15;
    x.set(distX);
    y.set(distY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      className={className}
      style={{ x: springX, y: springY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      whileTap={{ scale: 0.95 }}
    >
      {children}
    </motion.button>
  );
}

export function GlassNavbar({ activeBoard, onBack, onNewBoard }: GlassNavbarProps) {
  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 100, damping: 20 }}
      className="fixed top-4 left-1/2 -translate-x-1/2 z-50"
    >
      <nav className="glass-strong rounded-full px-2 py-2 flex items-center gap-1 shadow-lg shadow-black/5">
        {!activeBoard ? (
          <>
            <MagneticButton
              className="flex items-center gap-2 px-4 py-2 rounded-full text-text hover:bg-white/40 transition-colors"
              onClick={onBack}
            >
              <LayoutGrid className="w-4 h-4 text-pink" />
              <span className="text-sm font-semibold" style={{ fontFamily: "var(--font-title)" }}>
                TaskBoard
              </span>
            </MagneticButton>

            <div className="w-px h-6 bg-white/30 mx-1" />

            <MagneticButton
              className="flex items-center gap-2 px-4 py-2 rounded-full text-text hover:bg-white/40 transition-colors"
              onClick={onNewBoard}
            >
              <Plus className="w-4 h-4" />
              <span className="text-sm hidden sm:inline">新建看板</span>
            </MagneticButton>

            <div className="w-px h-6 bg-white/30 mx-1" />

            <MagneticButton className="p-2 rounded-full text-text hover:bg-white/40 transition-colors">
              <Sparkles className="w-4 h-4 text-yellow" />
            </MagneticButton>
          </>
        ) : (
          <>
            <MagneticButton
              className="p-2 rounded-full text-text hover:bg-white/40 transition-colors"
              onClick={onBack}
            >
              <ChevronLeft className="w-5 h-5" />
            </MagneticButton>

            <div className="px-3 py-1">
              <h1
                className="text-sm font-semibold text-text"
                style={{ fontFamily: "var(--font-title)" }}
              >
                {activeBoard.name}{" "}
                <span className="ml-1">{activeBoard.emoji || "✨"}</span>
              </h1>
            </div>
          </>
        )}
      </nav>
    </motion.header>
  );
}
