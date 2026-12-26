// Uses the automatic JSX runtime.
import { ChevronRight, Home, Slash } from 'lucide-react';

/**
 * Breadcrumbs - Accessible hierarchical trail navigation.
 *
 * @param {Array<{ label: string, href?: string, icon?: React.ReactNode }>} items - Breadcrumb items list
 * @param {'chevron' | 'slash' | 'bullet'} [separator='chevron'] - Separator style
 * @param {boolean} [showHomeIcon=true] - Render home icon on first item
 * @param {string} [className=''] - Additional CSS classes
 * @param {string} [ariaLabel='Breadcrumb'] - Landmark name for nested navigation
 * @param {Function} [onNavigate] - Callback when an item link is clicked
 */
export const Breadcrumbs = ({
  items = [],
  separator = 'chevron',
  showHomeIcon = true,
  className = '',
  ariaLabel = 'Breadcrumb',
  onNavigate,
}) => {
  if (!items || items.length === 0) return null;

  const renderSeparator = () => {
    switch (separator) {
      case 'slash':
        return <Slash aria-hidden="true" size={12} className="text-slate-600 mx-2 -rotate-12 flex-shrink-0" />;
      case 'bullet':
        return <span aria-hidden="true" className="text-slate-600 mx-2 text-xs flex-shrink-0">•</span>;
      case 'chevron':
      default:
        return <ChevronRight aria-hidden="true" size={14} className="text-slate-600 mx-2 flex-shrink-0" />;
    }
  };

  return (
    <nav aria-label={ariaLabel} className={`min-w-0 py-2 text-xs sm:text-sm font-medium ${className}`}>
      <ol className="flex flex-wrap items-center gap-y-1">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const isFirst = index === 0;

          return (
            <li key={index} className="flex max-w-full items-center min-w-0">
              {index > 0 && renderSeparator()}
              {isLast ? (
                <span
                  aria-current="page"
                  className="font-semibold text-amber-400 [overflow-wrap:anywhere]"
                >
                  {item.label}
                </span>
              ) : (
                <a
                  href={item.href || '#'}
                  onClick={(e) => {
                    if (onNavigate && !e.defaultPrevented && e.button === 0 &&
                        !(e.ctrlKey || e.metaKey || e.altKey || e.shiftKey)) {
                      e.preventDefault();
                      onNavigate(item);
                    }
                  }}
                  className="flex min-h-11 min-w-0 items-center gap-1.5 text-slate-400 hover:text-amber-300 transition-colors duration-200"
                >
                  {isFirst && showHomeIcon && (item.icon || <Home size={14} className="flex-shrink-0" />)}
                  {!isFirst && item.icon && <span className="flex-shrink-0">{item.icon}</span>}
                  <span className="[overflow-wrap:anywhere]">{item.label}</span>
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
