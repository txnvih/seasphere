import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glow?: 'primary' | 'danger' | 'warning' | 'success' | 'none';
  animate?: boolean;
}

const GlassCard = ({ children, className = '', glow = 'none', animate = true }: GlassCardProps) => {
  const glowClass = glow !== 'none' ? `glow-${glow}` : '';
  const Component = animate ? motion.div : 'div';
  const props = animate
    ? { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5 } }
    : {};

  return (
    <Component className={`glass p-6 ${glowClass} ${className}`} {...props}>
      {children}
    </Component>
  );
};

export default GlassCard;