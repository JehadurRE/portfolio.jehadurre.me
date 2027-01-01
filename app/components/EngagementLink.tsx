"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";
import {
  analyticsAdapter,
  type EngagementEvent,
  type EngagementMetadata,
} from "@/lib/analytics";

type EngagementLinkProps<E extends EngagementEvent> = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "children" | "href" | "onClick"
> & {
  children: ReactNode;
  event: E;
  eventMetadata?: EngagementMetadata<E>;
  href: string;
};

export function EngagementLink<E extends EngagementEvent>({
  children,
  event,
  eventMetadata,
  href,
  ...anchorProps
}: EngagementLinkProps<E>) {
  function trackEngagement() {
    analyticsAdapter.track(event, eventMetadata);
  }

  return (
    <a {...anchorProps} href={href} onClick={trackEngagement}>
      {children}
    </a>
  );
}
