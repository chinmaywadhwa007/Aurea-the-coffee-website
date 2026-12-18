import { NavLink } from 'react-router';
import { BookOpen, Coffee, Compass, Layers, Leaf } from 'lucide-react';
import { motion } from 'motion/react';

const TABS = [
  { to: '/', label: 'Home', icon: Compass, end: true },
  { to: '/beans', label: 'Beans', icon: Leaf, end: false },
  { to: '/atlas', label: 'Atlas', icon: Coffee, end: false },
  { to: '/pairings', label: 'Pairings', icon: Layers, end: false },
  { to: '/guide', label: 'Guide', icon: BookOpen, end: false },
] as const;

export function MobileBottomNav() {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="header-frosted-scrolled fixed inset-x-0 bottom-0 z-40 border-t gold-border-strong pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_24px_rgba(0,0,0,0.08)] lg:hidden"
    >
      <ul className="grid h-[64px] grid-cols-5 items-stretch">
        {TABS.map(({ to, label, icon: Icon, end }) => (
          <li key={to} className="relative flex">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative flex w-full flex-col items-center justify-center gap-1 text-[0.62rem] font-medium uppercase tracking-[0.08em] transition-colors ${
                  isActive ? 'text-gold-deep' : 'text-ink-muted hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="mobile-bottom-indicator"
                      transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                      className="absolute inset-x-3 top-0 h-[2px] rounded-full bg-gold"
                    />
                  )}
                  <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2 : 1.65} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
