import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Palette, BookOpen, GraduationCap, Info, LogIn, LogOut,
  ChevronDown, ChevronRight, Code, ClipboardList, FileText,
  Menu, X, Home, Users, Target, TestTube, BookMarked, FileSpreadsheet
} from 'lucide-react';

// Navigation data structure
const skillUpSubcategories = [
  {
    name: "Aptitude",
    icon: ClipboardList,
    sub: [
      { name: "Quants", href: "/skillup/aptitude/quants" },
      { name: "Logical Reasoning", href: "/skillup/aptitude/logical" },
      { name: "Verbal", href: "/skillup/aptitude/verbal" },
    ],
  },
  {
    name: "Coding",
    icon: Code,
    sub: [
      { name: "C++", href: "/skillup/coding/cpp" },
      { name: "Java", href: "/skillup/coding/java" },
      { name: "Python", href: "/skillup/coding/python" },
    ],
  },
  {
    name: "Student Notes",
    icon: FileText,
    sub: [
      { name: "TCS NQT", href: "/skillup/notes/tcsnqt" },
      { name: "Accenture", href: "/skillup/notes/accenture" },
      { name: "Infosys", href: "/skillup/notes/infosys" },
    ],
  },
  {
    name: "Mock Test",
    icon: TestTube,
    sub: [
      { name: "All Mock Tests", href: "/mock-test" },
      { name: "TCS NQT", href: "/mock-test" },
      { name: "TCS Digital & Prime", href: "/mock-test" },
      { name: "Amazon", href: "/mock-test" },
      { name: "Cognizant", href: "/mock-test" },
    ],
  },
  {
    name: "Exam Notes",
    icon: BookMarked,
    sub: [
      { name: "All Notes", href: "/student-notes" },
      { name: "Bookmarks", href: "/bookmarks" },
      { name: "Recent", href: "/student-notes" },
    ],
  },
  {
    name: "Exam Syllabus",
    icon: FileSpreadsheet,
    sub: [
      { name: "All Exam Patterns", href: "/exam-patterns" },
      { name: "TCS NQT", href: "/exam-patterns/tcs-nqt" },
      { name: "TCS Digital & Prime", href: "/exam-patterns/tcs-digital" },
      { name: "Amazon", href: "/exam-patterns/amazon" },
      { name: "Cognizant", href: "/exam-patterns/cognizant" },
    ],
  },
];

const navLinks = [
  { name: "Home", href: "/", icon: Home },
  { name: "SkillUp", href: "/skillup", icon: BookOpen, dropdown: skillUpSubcategories },
  { name: 'Exam Prep', href: '/examPrep', icon: Target },
  { name: 'Study', href: '/study', icon: GraduationCap },
  { name: 'Contact', href: '/contact', icon: Info },
];

export default function Header() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [subDropdown, setSubDropdown] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isActiveLink = (href: string) => {
    return location.pathname === href;
  };

  const handleMobileMenuToggle = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-3">
            <Link to="/" className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-lg">
                <Palette className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                StudentHelper
              </span>
            </Link>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map(link => {
              if (!link.dropdown) {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.name}
                    to={link.href}
                    className={`flex items-center space-x-2 transition-colors duration-200 ${
                      isActiveLink(link.href) 
                        ? 'text-blue-600 font-medium' 
                        : 'text-gray-600 hover:text-blue-600'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{link.name}</span>
                  </Link>
                );
              }

              // Dropdown navigation
              return (
                <div
                  key={link.name}
                  className="relative group"
                  onMouseLeave={() => setSubDropdown(null)}
                >
                  <button className={`flex items-center space-x-2 transition-colors duration-200 ${
                    isActiveLink(link.href) 
                      ? 'text-blue-600 font-medium' 
                      : 'text-gray-600 hover:text-blue-600'
                  }`}>
                    <link.icon className="h-5 w-5" />
                    <span>{link.name}</span>
                    <ChevronDown className="h-4 w-4 transform transition-transform duration-200 group-hover:rotate-180" />
                  </button>

                  {/* Dropdown Menu */}
                  <div className="absolute left-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                    {link.dropdown.map(subcat => (
                      <div
                        key={subcat.name}
                        className="relative"
                        onMouseEnter={() => setSubDropdown(subcat.name)}
                      >
                        <button className="flex items-center w-full px-4 py-3 text-gray-800 hover:bg-gray-50 transition-colors">
                          <subcat.icon className="h-4 w-4 mr-3" />
                          <span>{subcat.name}</span>
                          <ChevronRight
                            className={`ml-auto h-4 w-4 transform transition-transform duration-200
                              ${subDropdown === subcat.name ? 'rotate-90' : ''}
                            `}
                          />
                        </button>

                        {/* Submenu */}
                        <div
                          className={`absolute top-0 left-full w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50
                          transition-all duration-200
                          ${subDropdown === subcat.name ? 'opacity-100 visible' : 'opacity-0 invisible'}
                          `}
                        >
                          {subcat.sub.map(child => (
                            <Link
                              key={child.name}
                              to={child.href}
                              className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                              onClick={closeMobileMenu}
                            >
                              {child.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Auth Button */}
            <button
              onClick={() => setIsLoggedIn(!isLoggedIn)}
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-md"
            >
              {isLoggedIn ? (
                <>
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={handleMobileMenuToggle}
              className="text-gray-600 hover:text-blue-600 transition-colors"
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-white border-t border-gray-200">
              {navLinks.map(link => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.name}
                    to={link.href}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-base font-medium transition-colors ${
                      isActiveLink(link.href)
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                    onClick={closeMobileMenu}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
              
              {/* Mobile Auth Button */}
              <button
                onClick={() => {
                  setIsLoggedIn(!isLoggedIn);
                  closeMobileMenu();
                }}
                className="flex items-center space-x-2 w-full px-3 py-2 rounded-md bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium transition-all duration-200"
              >
                {isLoggedIn ? (
                  <>
                    <LogOut className="h-5 w-5" />
                    <span>Logout</span>
                  </>
                ) : (
                  <>
                    <LogIn className="h-5 w-5" />
                    <span>Sign In</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
