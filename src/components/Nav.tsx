import { Link, useRouterState } from '@tanstack/react-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Logo } from './Logo';
import { t } from '../i18n';
import {
  getActiveLocale,
  htmlLangForLocale,
  persistLocaleCookie,
  setActiveLocale,
  toLocale,
  type LocaleTag,
} from '../i18n/locale';
import { getAuthStatus, signOut } from '../domain/auth/server';

type AuthState = 'loading' | 'guest' | 'user';

/**
 * Global site header. Renders the Quantora logo, primary navigation and an
 * account area: "My account" + "Sign out" for signed-in visitors, or
 * "Sign in" + primary "Create account" CTA for everyone else. Sticky header
 * with subtle backdrop blur and clean focus/keyboard accessibility.
 */
export function Nav({ extra }: { extra?: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>('loading');
  const [scrolled, setScrolled] = useState(false);
  const router = useRouterState();
  const currentPath = router.location.pathname;

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const status = await getAuthStatus();
        if (!cancelled) setAuth(status.user ? 'user' : 'guest');
      } catch {
        if (!cancelled) setAuth('guest');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  async function handleSignOut() {
    await signOut();
    window.location.href = '/';
  }

  return (
    <header className={`site-header-wrap ${scrolled ? 'scrolled' : ''}`}>
      <div className="wrap site-header-inner">
        <nav className="nav" aria-label="Primary">
          <Logo />
          <div className="links">
            <Link to="/" className={currentPath === '/' ? 'active' : ''}>
              {t('nav.home')}
            </Link>
            <Link to="/strategies" className={currentPath.startsWith('/strategies') ? 'active' : ''}>
              {t('nav.strategies')}
            </Link>
            <Link to="/how-to-install" className={currentPath === '/how-to-install' ? 'active' : ''}>
              {t('nav.install')}
            </Link>
            <Link to="/submit-ea" className={currentPath === '/submit-ea' ? 'active' : ''}>
              {getActiveLocale() === 'es-ES' ? 'Publicar EA' : 'Developers'}
            </Link>
            {extra}
          </div>
          <div className="nav-actions">
            <LanguageSwitch />
            {auth === 'user' ? (
              <>
                <Link to="/account" className={`btn nav-link-btn ${currentPath === '/account' ? 'active' : ''}`}>
                  {t('nav.myAccount')}
                </Link>
                <button type="button" className="btn nav-explore" onClick={handleSignOut}>
                  {t('account.signOut')}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn nav-signin-btn">
                  {t('nav.signIn')}
                </Link>
                <Link className="btn mql-add-btn nav-explore" to="/submit-ea">
                  + {getActiveLocale() === 'es-ES' ? 'Subir EA' : 'Add EA'}
                </Link>
              </>
            )}
            <MobileMenu auth={auth} onSignOut={handleSignOut} extra={extra} />
          </div>
        </nav>
      </div>
    </header>
  );
}

export function CatalogNav() {
  return <Nav />;
}

/**
 * QNT-0021 · EN/ES language selector.
 *
 * Two discreet text buttons (no flags), keyboard accessible via aria-pressed,
 * active state perceptible beyond color (filled + pressed semantics). Writing
 * the choice persists it in the `quantora_locale` cookie; the reload makes the
 * server re-render in the selected language (no flash, no hydration mismatch).
 */
function LanguageSwitch() {
  const locale = getActiveLocale();
  const active: LocaleTag = locale === 'es-ES' ? 'es' : 'en';
  const choose = (tag: LocaleTag) => () => {
    if (tag === active) return;
    setActiveLocale(toLocale(tag));
    persistLocaleCookie(tag);
    window.location.reload();
  };
  return (
    <div
      className="lang-switch"
      role="group"
      aria-label={t('nav.language')}
      data-current-lang={htmlLangForLocale(locale)}
    >
      <button
        type="button"
        className="lang-btn"
        aria-pressed={active === 'en'}
        aria-label="English"
        onClick={choose('en')}
      >
        EN
      </button>
      <button
        type="button"
        className="lang-btn"
        aria-pressed={active === 'es'}
        aria-label="Spanish"
        onClick={choose('es')}
      >
        ES
      </button>
    </div>
  );
}

/**
 * Accessible mobile navigation. Hidden on desktop; on small viewports it
 * replaces header links with a toggle + drawer panel. Closes on Escape, on
 * navigation, on close button and on outside clicks.
 */
function MobileMenu({
  auth,
  onSignOut,
  extra,
}: {
  auth: AuthState;
  onSignOut: () => void;
  extra?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLAnchorElement>('a')?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    const onClickOutside = (event: MouseEvent) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target as Node) &&
        toggleRef.current &&
        !toggleRef.current.contains(event.target as Node)
      ) {
        close();
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    toggleRef.current?.focus();
  };

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        className="nav-toggle"
        aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="nav-toggle-bar" />
        <span className="nav-toggle-bar" />
        <span className="nav-toggle-bar" />
      </button>
      {open && (
        <div
          id="mobile-menu"
          className="mobile-menu"
          ref={panelRef}
          aria-label="Navigation"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest('a, button')) close();
          }}
        >
          <Link to="/">{t('nav.home')}</Link>
          <Link to="/strategies">{t('nav.strategies')}</Link>
          <Link to="/how-to-install">{t('nav.install')}</Link>
          <Link to="/submit-ea">{getActiveLocale() === 'es-ES' ? 'Publicar EA' : 'Submit Your EA'}</Link>
          {auth === 'user' ? (
            <>
              <Link to="/account">{t('nav.myAccount')}</Link>
              <button type="button" className="mobile-menu-action" onClick={onSignOut}>
                {t('account.signOut')}
              </button>
            </>
          ) : (
            <>
              <Link to="/login">{t('nav.signIn')}</Link>
              <Link to="/register" className="btn primary mobile-cta">
                {t('nav.createAccount')}
              </Link>
            </>
          )}
          {extra}
          <LanguageSwitch />
        </div>
      )}
    </>
  );
}
