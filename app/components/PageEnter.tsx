import type { ReactNode } from "react";

type PageEnterProps = {
  children: ReactNode;
};

export default function PageEnter({ children }: PageEnterProps) {
  return <div className="pageEnter">{children}</div>;
}
