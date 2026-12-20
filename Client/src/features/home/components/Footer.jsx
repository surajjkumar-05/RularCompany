import { Link } from "react-router-dom";
import { Facebook, Twitter, Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { useLanguage } from "../../../context/LanguageContext";

const Footer = () => {
  const { t } = useLanguage();
  return (
    <footer className="bg-gray-900 text-gray-300 py-16 border-t border-gray-800 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12">
        
        {/* col1: Brand & Mission */}
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            {/* <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">S</div> */}
            <span className="text-2xl font-bold text-white tracking-tight">Rular Company</span>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">
            {t("The trusted marketplace for connecting with top-rated professionals. Secure payments, verified providers, and quality service—guaranteed.")}
          </p>
          <div className="flex gap-5 pt-2">
            <a href="#" className="text-gray-400 hover:text-blue-500 transition-colors"><Facebook size={20} /></a>
            <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors"><Twitter size={20} /></a>
            <a href="#" className="text-gray-400 hover:text-pink-500 transition-colors"><Instagram size={20} /></a>
            <a href="#" className="text-gray-400 hover:text-blue-600 transition-colors"><Linkedin size={20} /></a>
          </div>
        </div>

        {/* Col 2: Quick Links */}
        <div>
          <h3 className="text-white font-semibold text-lg mb-6">{t("Platform")}</h3>
          <ul className="space-y-3 text-sm">
            <li><Link to="/" className="hover:text-blue-400 transition-colors">{t("Home")}</Link></li>
            <li><Link to="/services" className="hover:text-blue-400 transition-colors">{t("Find Services")}</Link></li>
            <li><Link to="/auth/register" className="hover:text-blue-400 transition-colors">{t("Become a Provider")}</Link></li>
            <li><Link to="/auth/login" className="hover:text-blue-400 transition-colors">{t("Provider Login")}</Link></li>
          </ul>
        </div>

        {/* Col 3: Support */}
        <div>
          <h3 className="text-white font-semibold text-lg mb-6">{t("Support")}</h3>
          <ul className="space-y-3 text-sm">
            <li><a href="#" className="hover:text-blue-400 transition-colors">{t("Help Center")}</a></li>
            <li><a href="#" className="hover:text-blue-400 transition-colors">{t("Trust & Safety")}</a></li>
            <li><a href="#" className="hover:text-blue-400 transition-colors">{t("Terms of Service")}</a></li>
            <li><a href="#" className="hover:text-blue-400 transition-colors">{t("Privacy Policy")}</a></li>
          </ul>
        </div>

        {/* Col 4: Contact Info */}
        <div>
          <h3 className="text-white font-semibold text-lg mb-6">{t("Contact Us")}</h3>
          <ul className="space-y-4 text-sm">
            <li className="flex items-start gap-3">
              <MapPin size={18} className="text-blue-500 mt-0.5" />
              <span> new ashok nagar street metro station<br />ashok nagar, New Delhi, India 110018</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone size={18} className="text-blue-500" />
              <span>+91 82****4198</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail size={18} className="text-blue-500" />
              <span>support@rularcompany.com</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-8 border-t border-gray-800 text-center text-sm text-gray-500">
        <p>&copy; {new Date().getFullYear()} Rular Company Private Limited. {t("All rights reserved.")}</p>
      </div>
    </footer>
  );
};

export default Footer;