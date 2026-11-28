import Link from "next/link";
import type { AnchorHTMLAttributes } from "react";

export type AppLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

const isHttp = (href: string) => /^(https?:)?\/\//.test(href);
const isOtherScheme = (href: string) => /^(mailto:|tel:)/.test(href);

/**
 * Único punto de acoplamiento con el router: enlaces internos → next/link,
 * externos (http/https) → <a target="_blank" rel="noopener noreferrer">.
 * Todos los componentes del kit usan este enlace.
 */
export function AppLink({ href, children, ...rest }: AppLinkProps) {
  if (isHttp(href)) {
    return (
      <a {...rest} href={href} target={rest.target ?? "_blank"} rel={rest.rel ?? "noopener noreferrer"}>
        {children}
      </a>
    );
  }
  if (isOtherScheme(href)) {
    return (
      <a {...rest} href={href}>
        {children}
      </a>
    );
  }
  return (
    <Link {...rest} href={href}>
      {children}
    </Link>
  );
}
