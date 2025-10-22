import { defaultFooterBottom } from "@/lib/data/auth";

export default function FooterBottom() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-700">
      <div className="flex items-center justify-center space-x-6 text-sm text-gray-300">
        {defaultFooterBottom.map((link) => (
          <a
            key={link.label}
            href={link.href}
            className="hover:text-white transition-colors duration-200"
          >
            {link.label}
          </a>
        ))}
      </div>
    </div>
  );
}
