import { useMedia } from "@/lib/device"

// shadcn components (the sidebar, for one) import this to choose a phone layout, such as a sheet instead of a fixed
// sidebar. It used to mean "the window is under 768px"; here it means a handheld, the same rule as the rest of the
// site (see src/lib/device.ts)
export function useIsMobile() {
  return useMedia("handheld")
}
