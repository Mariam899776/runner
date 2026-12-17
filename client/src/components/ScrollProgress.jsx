import { motion, useScroll, useSpring } from 'framer-motion';

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26 });
  return <motion.div className="fixed inset-x-0 top-0 z-[90] h-[2px] origin-left bg-accent" style={{ scaleX }} aria-hidden="true" />;
}
