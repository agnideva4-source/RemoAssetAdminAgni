import { HiDocumentText } from "react-icons/hi";
import { LuWrench } from "react-icons/lu";
import { MdDevices, MdDevicesFold, MdShoppingCart } from "react-icons/md";
import { RiFileListLine } from "react-icons/ri";
import { TbFileInvoice, TbReceipt } from "react-icons/tb";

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
        title: "Invoices",
        href: "/invoices",
        icon: TbReceipt,
      },
      {
        title: "Logs",
        href: "/logs",
        icon: HiDocumentText,
      },
      {
        title: "Devices Inventory",
        href: "/devices-inventory",
        icon: MdDevicesFold,
      },
    ],
  },
];
