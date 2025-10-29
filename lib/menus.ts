import { LuWrench } from "react-icons/lu";
import { MdDevices, MdShoppingCart } from "react-icons/md";
import { RiFileListLine } from "react-icons/ri";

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
        icon: RiFileListLine,
      },
      {
        title: "Buy Back",
        href: "/buy-back",
        icon: MdShoppingCart,
      },
      {
        title: "Settings",
        href: "/settings",
        icon: LuWrench,
      },
    ],
  },
];
