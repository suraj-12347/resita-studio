import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";

const faqs = [
  {
    question: "How long does delivery take?",
    answer:
      "Orders are generally dispatched within 7–9 days. Delivery time may vary depending on your location.",
  },
  {
    question: "Can I customize my resin art?",
    answer:
      "Yes, you can request custom colours, designs, names, and personalized details for selected products.",
  },
  {
    question: "How can I track my order?",
    answer:
      "Once your order is dispatched, tracking details will be shared with you.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "Available payment methods are displayed during checkout.",
  },
  {
    question: "Can I return or exchange my order?",
    answer:
      "Returns and exchanges depend on our product-specific policies. Please contact us for assistance.",
  },
  {
    question: "How do I care for my resin art?",
    answer:
      "Clean your resin art gently with a soft cloth and keep it away from excessive heat and harsh chemicals.",
  },
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <section className="bg-transparent px-5 py-16 sm:px-8 sm:py-20"> 
      <div className="mx-auto max-w-6xl">
        {/* Heading */}
        <div className="mb-10 text-center sm:mb-12">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-[var(--ss-primary-color)]">
            Got Questions?
          </p>

          <h1 className="text-3xl font-bold text-[var(--ss-font-color)] sm:text-4xl lg:text-5xl">
            Frequently Asked{" "}
            <span className=" text-[var(--ss-primary-color)]">
              Questions
            </span>
          </h1>
        </div>

        {/* Two questions per row */}
        <div className="grid grid-cols-1 gap-x-8 md:grid-cols-2">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={faq.question}
                className="border-b border-[#dfc9c1]"
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenIndex(isOpen ? null : index)
                  }
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left sm:py-6"
                >
                  <span className="font-['Outfit',sans-serif] text-sm font-medium text-[var(--ss-font-color)] transition-colors hover:text-[var(--ss-primary-color)] sm:text-base">
                    {faq.question}
                  </span>

                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f4e3d9]/60 text-[var(--ss-primary-color)]">
                    {isOpen ? (
                      <Minus size={16} />
                    ) : (
                      <Plus size={16} />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <p className="max-w-xl pb-5 pr-8 font-['Outfit',sans-serif] text-sm leading-6 text-[var(--ss-placeholder-color)]">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQ;