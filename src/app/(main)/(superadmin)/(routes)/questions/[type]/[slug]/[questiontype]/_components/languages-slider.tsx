import { DL_DISABLED_LANGUAGE_CODES, LANGUAGES } from "@/constants/languages";
import { cn } from "@/lib/utils";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { useEffect } from "react";
import SimpleBar from "simplebar-react";

const LanguagesSlider = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ type: string }>();

  // DL questions have no translations for these languages yet; opening one
  // would show (and on save overwrite) the German entry instead.
  const isDisabled = (code: string) =>
    params?.type === "dl" && DL_DISABLED_LANGUAGE_CODES.includes(code);

  const currentLang = searchParams.get("lang");

  // Send direct links like ?lang=pt on a DL question back to German.
  useEffect(() => {
    if (currentLang && isDisabled(currentLang)) {
      const next = new URLSearchParams(searchParams.toString());
      next.set("lang", "de");
      router.replace(`${pathname}?${next.toString()}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLang, params?.type]);

  const handleClick = (code: string) => {
    if (isDisabled(code)) return;
    const selectedLanguage = LANGUAGES?.find(
      (language) => language.code === code
    );
    if (selectedLanguage) {
      const searchParams = new URLSearchParams(window?.location.search);
      searchParams.set("lang", encodeURIComponent(selectedLanguage?.code!));
      const newPathname = `${
        window.location.pathname
      }?${searchParams.toString()}`;
      router.push(newPathname);
    }
  };
  return (
    <div
      className={cn(
        " z-20 border-b border-gray-300 bg-white py-0 font-medium text-gray-500 @2xl:top-[72px] dark:bg-gray-50 2xl:top-20"
      )}
    >
      <SimpleBar>
        <ul className="inline-grid grid-flow-col gap-5 md:gap-7 lg:gap-10">
          {LANGUAGES?.map((language) => {
            const disabled = isDisabled(language?.code);
            return (
              <li
                key={language?.code}
                onClick={() => handleClick(language?.code)}
                aria-disabled={disabled}
                title={disabled ? "Not available for DL questions yet" : undefined}
                className={cn(
                  disabled
                    ? "cursor-not-allowed whitespace-nowrap py-4 text-gray-300"
                    : currentLang === language?.code
                      ? "py-4 font-semibold text-gray-1000"
                      : "relative cursor-pointer whitespace-nowrap py-4 hover:text-gray-1000"
                )}
              >
                {language?.title}
              </li>
            );
          })}
        </ul>
      </SimpleBar>
    </div>
  );
};

export default LanguagesSlider;
