import { defaultFooterSocials } from "@/lib/data/auth";

export default function FooterSocials() {
  return (
    <div className="mt-12 pt-8 border-t border-gray-700">
      <div className="flex items-center justify-center space-x-6">
        {defaultFooterSocials.map((social) => {
          const IconComponent = social.icons;
          return (
            <a
              key={social.label}
              href={social.href}
              className="text-gray-300 hover:text-white transition-colors duration-200"
              aria-label={social.label}
            >
              <IconComponent className="w-5 h-5" />
            </a>
          );
        })}
      </div>
    </div>
  );
}
