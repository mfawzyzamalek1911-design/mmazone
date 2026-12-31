import { motion } from 'framer-motion';

export const springEase = [0.22, 1, 0.36, 1];

export function FadeInSection({ children, className = '', delay = 0, y = 14 }) {
  return (
    <motion.div
      initial={{ opacity: 0.01, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.38, delay: Math.min(delay, 0.12), ease: springEase }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

export function StaggerItem({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0.01, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.35, ease: springEase }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeader({ badge, title, subtitle, align = 'center', className = '' }) {
  const alignClasses =
    align === 'center' ? 'text-center mx-auto items-center' : 'text-start items-start';

  return (
    <FadeInSection className={`flex max-w-3xl flex-col gap-3.5 ${alignClasses} ${className}`}>
      {badge && (
        <span className="inline-flex items-center rounded-full border border-[#53E09E]/30 bg-[#53E09E]/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#8AEBC0]">
          {badge}
        </span>
      )}
      <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.15]">
        {title}
      </h2>
      {subtitle && <p className="max-w-2xl text-base leading-relaxed text-[#A6C6BC] sm:text-lg">{subtitle}</p>}
    </FadeInSection>
  );
}
