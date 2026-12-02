import { asset } from "@/lib/site";

/** Link that opens external URLs in a new tab and prefixes local files with the base path. */
export function ExtLink({
  url,
  children,
  className = "text-accent underline",
}: {
  url: string;
  children: React.ReactNode;
  className?: string;
}) {
  const external = /^https?:/.test(url);
  return (
    <a
      href={external ? url : asset(url)}
      className={className}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}
