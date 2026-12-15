"use client";

import { FormEvent, useEffect, useState } from "react";
import { motion } from "motion/react";

type Status = "idle" | "submitting" | "success" | "error";

const inputClassName = `
  w-full
  rounded-lg
  border
  border-stone-300
  bg-white
  p-3
  text-lg
  text-black
  focus:outline-none
  focus:ring-2
  focus:ring-[rgb(218,62,82)]
`;

export default function Contact() {
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    document
      .getElementById("nav")
      ?.scrollIntoView({ behavior: "instant", block: "start" });
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("submitting");

    const form = event.currentTarget;
    const formData = Object.fromEntries(new FormData(form));

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error(`Status ${response.status}`);

      form.reset();
      setStatus("success");
    } catch (error) {
      console.error("Contact form error:", error);
      setStatus("error");
    }
  };

  return (
    <motion.section
      id="contact"
      className="flex justify-center px-4"
      initial={{ opacity: 0, x: "100vw" }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <div className="w-full max-w-xl bg-amber-50 p-6 md:p-8 rounded-2xl shadow-4xl text-black">
        <h2 className="mb-2">Get in touch</h2>
        <p className="mb-6">
          Have a project, a role or a question? Send me a message and I&apos;ll
          get back to you.
        </p>

        {status === "success" ? (
          <div role="status" className="flex flex-col gap-4">
            <p>Thanks! Your message has been sent.</p>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="self-start underline text-[brown] hover:text-[darkolivegreen]"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Honeypot: hidden from people, bots tend to fill it in */}
            <p className="hidden">
              <label>
                Don&apos;t fill this out: <input name="bot-field" />
              </label>
            </p>

            <div className="flex flex-col gap-1">
              <label htmlFor="contact-name">Name</label>
              <input
                id="contact-name"
                type="text"
                name="name"
                autoComplete="name"
                required
                className={inputClassName}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="contact-email">Email</label>
              <input
                id="contact-email"
                type="email"
                name="email"
                autoComplete="email"
                required
                className={inputClassName}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                name="message"
                rows={6}
                required
                className={inputClassName}
              />
            </div>

            {status === "error" && (
              <p role="alert" className="text-[rgb(218,62,82)]">
                Sorry, something went wrong. Please try again, or reach me on
                LinkedIn.
              </p>
            )}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="
                self-start
                rounded-lg
                bg-[rgb(218,62,82)]
                px-6
                py-3
                text-lg
                text-white
                transition-opacity
                hover:opacity-90
                disabled:opacity-60
                disabled:cursor-not-allowed
              "
            >
              {status === "submitting" ? "Sending…" : "Send message"}
            </button>
          </form>
        )}
      </div>
    </motion.section>
  );
}
