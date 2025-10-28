"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Menus as MenusData } from "@/lib/menus";

interface MenusProps {
  isExpanded: boolean;
}

export default function Menus({ isExpanded }: MenusProps) {
  const pathname = usePathname();

  return (
    <nav className="space-y-4 px-3 py-4">
      {MenusData.map((section) => {
        return (
          <div key={section.title || "dashboard"}>
            {section.title && isExpanded && (
              <h3 className="text-base leading-6 font-semibold h-9 px-3">
                {section.title}
              </h3>
            )}
            <ul className="space-y-2">
              {section.menus.map((menu) => {
                const normalize = (url: string) => url.replace(/\/+$/, "");

                const isActive =
                  normalize(pathname) === normalize(menu.href) ||
                  normalize(pathname).startsWith(`${normalize(menu.href)}/`);

                return (
                  <li key={menu.href}>
                    <Link
                      href={menu.href}
                      className={`text-base justify-start leading-6 h-9 flex items-center gap-2 px-3 py-2.5 relative group ${
                        isActive
                          ? "text-white bg-primary-orange rounded-md font-semibold"
                          : "text-gray-arsenic font-normal hover:bg-gray-100 rounded-md"
                      }`}
                      title={!isExpanded ? menu.title : undefined}
                    >
                      <menu.icon className="text-lg flex-shrink-0" />
                      {!isExpanded && menu.isNew && (
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></div>
                      )}
                      {isExpanded && (
                        <div className="flex items-center gap-2 overflow-hidden whitespace-nowrap">
                          <span>{menu.title}</span>
                          {menu.isNew && (
                            <Badge
                              variant="secondary"
                              className="bg-red-500 text-white text-xs px-1.5 py-0.5 h-4 min-w-0"
                            >
                              NEW
                            </Badge>
                          )}
                        </div>
                      )}
                      {!isExpanded && (
                        <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-sm rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
                          {menu.title}
                        </div>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
