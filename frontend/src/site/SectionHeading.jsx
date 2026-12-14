import Reveal from "../components/Reveal";

export default function SectionHeading({ index, label, title, description, align = "left", id }) {
  return (
    <Reveal className={align === "center" ? "text-center" : ""}>
      <div
        className={`flex items-center gap-3 ${align === "center" ? "justify-center" : ""}`}
        id={id}
      >
        <span className="h-px w-8 bg-brand/50" aria-hidden="true" />
        <span className="eyebrow">
          {index} <span className="text-brand/40">/</span> {label}
        </span>
        {align === "center" && <span className="h-px w-8 bg-brand/50" aria-hidden="true" />}
      </div>
      <h2 className="mt-4 max-w-3xl text-[1.9rem] font-semibold leading-[1.12] sm:text-4xl lg:text-[2.7rem]">
        {title}
      </h2>
      {description && (
        <p
          className={`mt-4 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base ${
            align === "center" ? "mx-auto" : ""
          }`}
        >
          {description}
        </p>
      )}
    </Reveal>
  );
}
