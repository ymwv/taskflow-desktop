interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  tiltAmount?: number;
  glowColor?: string;
  disabled?: boolean;
}

export function TiltCard({
  children,
  className = "",
}: TiltCardProps) {
  return <div className={className}>{children}</div>;
}
