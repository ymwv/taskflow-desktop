import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, LayoutList, ClipboardList, Home } from "lucide-react";
import { springs } from "@/lib/animations";

interface ActionItem {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  color?: string;
}

interface FloatingActionMenuProps {
  actions: ActionItem[];
}

export function FloatingActionMenu({ actions }: FloatingActionMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const angleStep = actions.length > 1 ? 140 / (actions.length - 1) : 0;
  const startAngle = 180;

  return (
    <div ref={menuRef} className="fixed bottom-6 right-6 z-40">
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 bg-black/10 backdrop-blur-[2px] z-[-1]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />

            {/* Action buttons */}
            {actions.map((action, index) => {
              const angle = (startAngle - index * angleStep) * (Math.PI / 180);
              const radius = 100;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;

              return (
                <motion.div
                  key={index}
                  className="absolute bottom-0 right-0 flex items-center gap-3"
                  initial={{ opacity: 0, x: 0, y: 0, scale: 0 }}
                  animate={{ opacity: 1, x, y, scale: 1 }}
                  exit={{ opacity: 0, x: 0, y: 0, scale: 0 }}
                  transition={{
                    ...springs.bouncy,
                    delay: index * 0.05,
                  }}
                >
                  <motion.span
                    className="text-sm font-medium text-text bg-white/70 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm whitespace-nowrap pointer-events-none"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ delay: index * 0.05 + 0.1 }}
                  >
                    {action.label}
                  </motion.span>
                  <motion.button
                    className="w-12 h-12 rounded-full glass-strong shadow-lg flex items-center justify-center text-text hover:scale-110 transition-transform"
                    style={action.color ? { borderColor: action.color } : {}}
                    onClick={() => {
                      action.onClick();
                      setIsOpen(false);
                    }}
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    {action.icon}
                  </motion.button>
                </motion.div>
              );
            })}
          </>
        )}
      </AnimatePresence>

      {/* Main FAB button */}
      <motion.button
        className="relative w-14 h-14 rounded-full bg-gradient-to-br from-pink to-purple text-white shadow-lg shadow-pink/30 flex items-center justify-center"
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        animate={{ rotate: isOpen ? 45 : 0 }}
        transition={springs.snappy}
      >
        <Plus className="w-6 h-6" />
      </motion.button>
    </div>
  );
}
