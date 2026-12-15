import { DrawerNavGroup } from "../components/AppSidebarDrawer";

export const RIDER_DRAWER_GROUPS: DrawerNavGroup[] = [
  {
    title: "YOUR RIDER BUDDY",
    items: [
      {
        label: "Home",
        icon: "home-outline",
        route: "/(tabs)",
      },
      {
        label: "My Garage",
        icon: "bicycle-outline",
        route: "/garage",
      },
      {
        label: "Request Roadside Help",
        icon: "flash-outline",
        route: "/(tabs)/consults",
      },
      {
        label: "Service Requests",
        icon: "receipt-outline",
        route: "/requests",
      },
      {
        label: "Messages",
        icon: "chatbubbles-outline",
        route: "/chat",
        badgeKey: "chat",
      },
      {
        label: "Parts & Gear Shop",
        icon: "storefront-outline",
        route: "/(tabs)/shop",
      },
      {
        label: "My Listings",
        icon: "pricetag-outline",
        route: "/marketplace/my-listings",
      },
    ],
  },
  {
    title: "YOUR ACCOUNT",
    items: [
      {
        label: "My Profile",
        icon: "person-outline",
        route: "/(tabs)/profile",
      },
    ],
  },
];
