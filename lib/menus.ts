import { MdDevices, MdSettings, MdShoppingCart } from "react-icons/md";

export const Menus = [
  {
    title: "",

    menus: [
      {
        title: "Requested Devices",
        href: "/requested-devices",
        icon: MdDevices,
      },
      {
        title: "Custom Requests",
        href: "/custom-requests",
        icon: MdSettings,
      },
      {
        title: "Buy Back",
        href: "/buy-back",
        icon: MdShoppingCart,
        isNew: true,
      },
    ],
  },
];
