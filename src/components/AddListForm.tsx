import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { springs } from "@/lib/animations";
import { Plus, Check, X } from "lucide-react";

interface Props {
  onAdd: (name: string) => void;
  forceOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function AddListForm({ onAdd, forceOpen, onOpenChange }: Props) {
  const [name, setName] = useState("");
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (forceOpen !== undefined) {
      setShowForm(forceOpen);
    }
  }, [forceOpen]);

  const handleOpen = () => {
    setShowForm(true);
    onOpenChange?.(true);
  };

  const handleClose = () => {
    setShowForm(false);
    setName("");
    onOpenChange?.(false);
  };

  const handleSubmit = () => {
    if (!name.trim()) return;
    onAdd(name.trim());
    setName("");
    handleClose();
  };

  return (
    <div className="w-[300px] flex-shrink-0">
      <AnimatePresence mode="wait">
        {!showForm ? (
          <motion.button
            key="collapsed"
            className="w-full h-14 rounded-3xl border-2 border-dashed border-white/40 bg-white/20 backdrop-blur-sm flex items-center justify-center gap-2 text-text-muted hover:text-text hover:bg-white/40 hover:border-pink/30 transition-colors"
            onClick={handleOpen}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={springs.gentle}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus className="w-5 h-5" />
            <span className="text-sm font-medium">添加新列表</span>
          </motion.button>
        ) : (
          <motion.div
            key="expanded"
            className="rounded-3xl glass p-4"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={springs.gentle}
          >
            <input
              className="w-full h-10 px-3 rounded-xl border border-white/50 bg-white/50 text-text text-sm shadow-sm backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-pink/30 focus:bg-white/70 placeholder:text-text-light transition-all mb-3"
              placeholder="列表名称..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              autoFocus
            />
            <div className="flex gap-2">
              <motion.button
                className="flex-1 h-9 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-pink to-purple shadow-sm disabled:opacity-50 flex items-center justify-center gap-1.5"
                onClick={handleSubmit}
                disabled={!name.trim()}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
              >
                <Check className="w-4 h-4" />
                确认
              </motion.button>
              <motion.button
                className="h-9 px-3 rounded-xl text-sm font-medium text-text-muted hover:bg-white/40 transition-colors flex items-center justify-center"
                onClick={handleClose}
                whileTap={{ scale: 0.95 }}
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
