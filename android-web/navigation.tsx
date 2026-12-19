import type { ComponentPropsWithoutRef } from "react";

export default function Link({ href, ...props }: Omit<ComponentPropsWithoutRef<"a">, "href"> & { href: string }) {
  return <a {...props} href={"#" + href} />;
}

export function useRouter() {
  return { push: (path: string) => { window.location.hash = path; } };
}
