import React from "react";

export function PrivacyNotice({ dark = false }: { dark?: boolean }) {
  return (
    <p
      className={`text-xs leading-relaxed ${
        dark ? "text-[#FBF9F5]/70" : "text-[#7A7269]"
      }`}
    >
      You don&apos;t have to identify yourself to participate. Don&apos;t submit your phone number,
      address, private contact information or information that could identify another person.
      Personal experiences can be shared anonymously. All submissions remain private until reviewed.
    </p>
  );
}

