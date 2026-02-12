'use client'
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NavBar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 backdrop-blur-md
        ${scrolled ? "bg-white/90 shadow-lg" : "bg-white/70"}
      `}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex items-center justify-between">
        
        {/* Logo with Link */}
        <Link 
          href="/" 
          className="text-xl font-bold text-black hover:scale-105 transition-transform duration-200"
          onClick={() => setMenuOpen(false)}
        >
          ClientHub
        </Link>

        {/* Desktop Menu */}
        <ul className="hidden md:flex items-center gap-8 text-black font-medium">
          <li>
            <Link
              href="/addClient"
              className={`hover:text-gray-800 transition-colors duration-200 relative after:absolute after:bottom-0 after:left-0 after:h-0.5 after:bg-black after:transition-all after:duration-300 ${
                pathname === '/addClient' ? 'after:w-full' : 'after:w-0 hover:after:w-full hover:text-xl'
              }`}
            >
              Add Client
            </Link>
          </li>
          <li>
            <Link
              href="/followup"
              className={`hover:text-gray-800 transition-colors duration-200 relative after:absolute after:bottom-0 after:left-0 after:h-0.5 after:bg-black after:transition-all after:duration-300 ${
                pathname === '/followup' ? 'after:w-full' : 'after:w-0 hover:after:w-full hover:text-xl'
              }`}
            >
              Ongoing Client
            </Link>
          </li>
          <li>
            <Link
              href="/final"
              className={`hover:text-gray-800 transition-colors duration-200 relative after:absolute after:bottom-0 after:left-0 after:h-0.5 after:bg-black after:transition-all after:duration-300 ${
                pathname === '/final' ? 'after:w-full' : 'after:w-0 hover:after:w-full hover:text-xl'
              }`}
            >
              Client
            </Link>
          </li>
        </ul>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden text-black focus:outline-none text-2xl hover:scale-110 transition-transform duration-200 p-1"
          aria-label="Toggle menu"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white shadow-lg border-t border-gray-100 px-6 py-4 animate-slideDown">
          <ul className="flex flex-col gap-4 text-black">
            <li>
              <Link
                href="/addClient"
                onClick={() => setMenuOpen(false)}
                className={`hover:text-gray-800 transition-colors duration-200 py-2 block hover:bg-gray-50 px-3 rounded-lg ${
                  pathname === '/addClient' ? 'bg-gray-100 font-semibold' : ''
                }`}
              >
                Add Client
              </Link>
            </li>
            <li>
              <Link
                href="/followup"
                onClick={() => setMenuOpen(false)}
                className={`hover:text-gray-800 transition-colors duration-200 py-2 block hover:bg-gray-50 px-3 rounded-lg ${
                  pathname === '/followup' ? 'bg-gray-100 font-semibold' : ''
                }`}
              >
                Ongoing Client
              </Link>
            </li>
            <li>
              <Link
                href="/final"
                onClick={() => setMenuOpen(false)}
                className={`hover:text-gray-800 transition-colors duration-200 py-2 block hover:bg-gray-50 px-3 rounded-lg ${
                  pathname === '/final' ? 'bg-gray-100 font-semibold' : ''
                }`}
              >
                Client
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
};

export default NavBar;