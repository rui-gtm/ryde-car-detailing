import type { MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import { BUSINESS } from "@/data/business";

// Slim bar fixed to the very top of every page, above the header. Its height is mirrored by the
// header's `top-11 sm:top-12` and by the top padding on page content, so change them together.
const TopBar = () => {
  const navigate = useNavigate();

  // Scroll to the quote form if this page has one (homepage hero, ceramic page, /book), otherwise go to /book.
  const goToForm = (e: MouseEvent) => {
    e.preventDefault();
    const target =
      document.getElementById("booking") ?? document.getElementById("quote") ?? document.querySelector("form");
    if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
    else navigate("/book");
  };

  return (
    <div className="fixed inset-x-0 top-0 z-[70] flex h-11 items-center justify-center bg-sky-800 px-4 text-center text-sm font-medium text-white sm:h-12 sm:text-lg">
      <p>
        <span className="max-sm:hidden">Sydney Ceramic Coating &amp; Detailing. </span>Call{" "}
        <a href={BUSINESS.phoneHref} className="text-base font-bold underline underline-offset-2 sm:text-xl">
          {BUSINESS.phoneDisplay}
        </a>{" "}
        or{" "}
        <a href="/book" onClick={goToForm} className="font-semibold underline underline-offset-2">
          fill in the form
        </a>{" "}
        today.
      </p>
    </div>
  );
};

export default TopBar;
