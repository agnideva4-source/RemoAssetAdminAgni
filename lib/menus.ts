import { LuWrench } from "react-icons/lu";
import { MdDevices, MdShoppingCart } from "react-icons/md";
import { RiFileListLine } from "react-icons/ri";
import { TbFileInvoice } from "react-icons/tb";
import { HiDocumentText } from "react-icons/hi";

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
      {
        title: "Quotes",
        href: "/quotes",
        icon: TbFileInvoice,
      },
      {
        title: "Logs",
        href: "/logs",
        icon: HiDocumentText,
      },
    ],
  },
];
