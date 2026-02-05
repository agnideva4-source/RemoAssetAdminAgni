import { BsChatLeftQuote, BsJournalCode } from "react-icons/bs";
import { HiOutlineBuildingOffice2 } from "react-icons/hi2";
import { IoSettingsOutline } from "react-icons/io5";
import { LuSendToBack, LuWarehouse, LuTruck, LuPackageCheck } from "react-icons/lu";
import { MdDevices, MdOutlineDashboardCustomize } from "react-icons/md";
import { PiInvoiceBold } from "react-icons/pi";

export const Menus = [
  {
    title: "",

    menus: [
      {
        title: "Organizations",
        href: "/organizations",
        icon: HiOutlineBuildingOffice2,
      },
      {
        title: "Requested Devices",
        href: "/requested-devices",
        icon: MdDevices,
      },
      {
        title: "Custom Requests",
        href: "/custom-requests",
        icon: MdOutlineDashboardCustomize,
      },
      {
        title: "Shipment Tracking",
        href: "/shipment-tracking",
        icon: LuTruck,
      },
      {
        title: "Manual Shipments",
        href: "/manual-shipments/admin",
        icon: LuPackageCheck,
      },
      {
        title: "Buy Back",
        href: "/buy-back",
        icon: LuSendToBack,
      },
      {
        title: "Quotes",
        href: "/quotes",
        icon: BsChatLeftQuote,
      },
      {
        title: "Invoices",
        href: "/invoices",
        icon: PiInvoiceBold,
      },

      {
        title: "Devices Inventory",
        href: "/devices-inventory",
        icon: LuWarehouse,
      },
      {
        title: "DaaS Rentals",
        href: "/daas",
        icon: MdDevices,
      },
      {
        title: "Logs",
        href: "/logs",
        icon: BsJournalCode,
      },
      {
        title: "Settings",
        href: "/settings",
        icon: IoSettingsOutline,
      },
    ],
  },
];
