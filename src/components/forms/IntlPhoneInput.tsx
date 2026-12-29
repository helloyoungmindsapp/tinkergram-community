"use client";

import "intl-tel-input/styles";
import { useEffect, useRef, useState } from "react";
import type { Iti } from "intl-tel-input";

/**
 * Phone number with a searchable country list (flag, name, calling code), every country, India first and
 * selected by default. Built on intl-tel-input; its code and the number rules (libphonenumber, ~260 KB) load
 * only when a form with this field is shown.
 *
 * The form reads three hidden fields, so the forms and the backend keep the shape they had:
 *   countryCode  "+91", "+44", … from the selected country
 *   phone        the national number without the country code or a trunk 0 ("9876543210")
 *   phoneCheck   a message when the number isn't valid for the selected country, otherwise empty
 * The backend stores countryCode + phone as one number in E.164 (+919876543210), as before.
 * Until the library has loaded, the typed text is sent as `phone` with +91.
 */
export function IntlPhoneInput({
  id,
  autoComplete = "tel-national",
  invalid,
  labelledBy,
  describedBy,
  names,
  required = true,
}: {
  id: string;
  autoComplete?: string;
  invalid?: boolean;
  labelledBy: string;
  describedBy?: string;
  /** For a second phone field in the same form: "member" → memberCountryCode, memberPhone, memberPhoneCheck. */
  names?: string;
  required?: boolean;
}) {
  const field = (n: string) => (names ? names + n[0].toUpperCase() + n.slice(1) : n);
  const inputRef = useRef<HTMLInputElement>(null);
  const itiRef = useRef<Iti | null>(null);
  const [code, setCode] = useState("+91");
  const [national, setNational] = useState("");
  const [check, setCheck] = useState("");

  function sync() {
    const input = inputRef.current;
    const iti = itiRef.current;
    if (!input) return;
    if (!iti) {
      setNational(input.value);
      return;
    }
    const country = iti.getSelectedCountry();
    const dial = country?.dialCode ? `+${country.dialCode}` : "";
    setCode(dial);
    const e164 = iti.getNumber();
    setNational(dial && e164.startsWith(dial) ? e164.slice(dial.length) : input.value);
    // Precise: the full libphonenumber rules for the country (number ranges, not only the length).
    const valid = iti.isValidNumberPrecise();
    setCheck(input.value.trim() && valid === false ? `Enter a valid phone number for ${country?.name ?? "the selected country"}.` : "");
  }

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    let gone = false;
    const onChange = () => sync();
    import("intl-tel-input")
      .then(({ default: intlTelInput }) => {
        if (gone) return;
        const iti = intlTelInput(input, {
          initialCountry: "in",
          countryOrder: ["in"],
          separateDialCode: true,
          countrySearch: true,
          formatAsYouType: true,
          strictMode: true,
          // A list under the field on larger screens; a full-screen list with a search box on phones.
          countrySelectorMode: "AUTO",
          containerClass: "iti--tg",
          searchInputClass: "iti--tg-search",
          loadUtils: () => import("intl-tel-input/utils"),
        });
        itiRef.current = iti;
        input.addEventListener("countrychange", onChange);
        iti.promise.then(() => !gone && sync()).catch(() => {});
        sync();
      })
      .catch(() => {
        // Library failed to load: the plain field still works, with +91.
      });
    return () => {
      gone = true;
      input.removeEventListener("countrychange", onChange);
      itiRef.current?.destroy();
      itiRef.current = null;
    };
    // sync only reads refs and calls state setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      {/* Own wrapper: intl-tel-input wraps the input in its own markup, so React never loses track of it. */}
      <div className="min-w-0">
      <input
        ref={inputRef}
        id={id}
        data-field={field("phone")}
        type="tel"
        autoComplete={autoComplete}
        inputMode="tel"
        required={required}
        maxLength={24}
        placeholder="98765 43210"
        className="input w-full"
        aria-labelledby={labelledBy}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
        onInput={sync}
      />
      </div>
      <input type="hidden" name={field("countryCode")} value={code} />
      <input type="hidden" name={field("phone")} value={national} />
      <input type="hidden" name={field("phoneCheck")} value={check} />
    </>
  );
}
