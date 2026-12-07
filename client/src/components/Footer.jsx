import React from "react";
import {
  MapPin,
  Mail,
  Phone,
  Heart,
} from "lucide-react";

import {
  FaInstagram,
  FaFacebookF,
  FaYoutube,
} from "react-icons/fa";

import logo from "../images/logodark.png";

const ResinArtFooter = () => {
  return (
    <footer className="bg-[#21111C] text-white">
      {/* Main Footer */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-14 sm:grid-cols-2 sm:px-10 lg:grid-cols-4 lg:gap-12 lg:px-16">
        {/* Brand */}
        <div className="flex flex-col items-center justify-center">
          <a
            href="/"
            aria-label="Resinora Studio Home"
            className="inline-flex items-center"
          >
            <img
              src={logo}
              alt="Resinora Studio"
              className="h-12 w-auto max-w-[190px] object-contain sm:h-[58px] sm:max-w-[220px]"
            />
          </a>

          <p className="mt-5 max-w-xs text-center text-lg leading-7 text-white/60">
  Realize every spark of imagination, Turn it into Art.
</p>

          {/* Social Links */}
          <div className="mt-6 flex items-center gap-3">
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 transition-all duration-300 hover:border-[#F8B5D0] hover:bg-[#F8B5D0] hover:text-[#21111C]"
            >
              <FaInstagram size={18} />
            </a>

            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 transition-all duration-300 hover:border-[#F8B5D0] hover:bg-[#F8B5D0] hover:text-[#21111C]"
            >
              <FaFacebookF size={17} />
            </a>

            <a
              href="https://www.youtube.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 transition-all duration-300 hover:border-[#F8B5D0] hover:bg-[#F8B5D0] hover:text-[#21111C]"
            >
              <FaYoutube size={19} />
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#F8B5D0]">
            Explore
          </h3>

          <ul className="space-y-4 text-sm text-white/65">
            <li><a href="/" className="transition hover:text-white">Home</a></li>
            <li><a href="/products" className="transition hover:text-white">Our Collection</a></li>
            <li><a href="/about" className="transition hover:text-white">Our Story</a></li>
            <li><a href="/workshops" className="transition hover:text-white">Workshops</a></li>
            <li><a href="/contact" className="transition hover:text-white">Contact Us</a></li>
          </ul>
        </div>

        {/* Customer Care */}
        <div>
          <h3 className="mb-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#F8B5D0]">
            Customer Care
          </h3>

          <ul className="space-y-4 text-sm text-white/65">
            <li><a href="/shipping-policy" className="transition hover:text-white">Shipping & Delivery</a></li>
            <li><a href="/returns" className="transition hover:text-white">Returns & Refunds</a></li>
            <li><a href="/privacy-policy" className="transition hover:text-white">Privacy Policy</a></li>
            <li><a href="/terms" className="transition hover:text-white">Terms & Conditions</a></li>
            <li><a href="/faq" className="transition hover:text-white">FAQs</a></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="mb-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#F8B5D0]">
            Get in Touch
          </h3>

          <p className="mb-6 text-sm leading-6 text-white/60">
            Have a custom design in mind? We would love to hear
            about your idea.
          </p>

          <ul className="space-y-5 text-sm text-white/65">
            <li className="flex items-start gap-3">
              <Mail size={17} className="mt-0.5 shrink-0 text-[#F8B5D0]" />
              <a href="mailto:hello@yourbrand.com" className="transition hover:text-white">
                hello@yourbrand.com
              </a>
            </li>

            <li className="flex items-start gap-3">
              <Phone size={17} className="mt-0.5 shrink-0 text-[#F8B5D0]" />
              <a href="tel:+910000000000" className="transition hover:text-white">
                +91 XXXXX XXXXX
              </a>
            </li>

            <li className="flex items-start gap-3">
              <MapPin size={17} className="mt-0.5 shrink-0 text-[#F8B5D0]" />
              <span>Your City, India</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-5 text-center sm:px-10 md:flex-row lg:px-16">
          <p className="text-xs text-white/45">
            © {new Date().getFullYear()} Resin Art. All rights reserved.
          </p>

          <p className="flex items-center gap-1.5 text-xs text-white/45">
            Made with
            <Heart
              size={13}
              className="fill-[#F8B5D0] text-[#F8B5D0]"
            />
            for art lovers
          </p>
        </div>
      </div>
    </footer>
  );
};

export default ResinArtFooter;