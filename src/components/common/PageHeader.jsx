import { Link } from 'react-router-dom';
import Icon from './Icon';

// Page title and description with the page's main buttons on the same line.
export default function PageHeader({ title, description, actions, className = '' }) {
  return (
    <div className={`mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between ${className}`}>
      <div className="min-w-0">
        <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
        {description && <p className="mt-2 text-base text-gray-600">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}

// The two button looks used in headers and toolbars.
const BASE = 'inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1';
const LOOK = {
  primary: 'bg-emerald-700 text-white hover:bg-emerald-800',
  secondary: 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50',
};

export function HeaderButton({ to, href, onClick, icon, variant = 'primary', children, ...rest }) {
  const className = `${BASE} ${LOOK[variant]}`;
  const content = (
    <>
      {icon && <Icon name={icon} className="h-4 w-4" />}
      {children}
    </>
  );
  if (to) return <Link to={to} className={className} {...rest}>{content}</Link>;
  if (href) return <a href={href} className={className} {...rest}>{content}</a>;
  return <button type="button" onClick={onClick} className={className} {...rest}>{content}</button>;
}
