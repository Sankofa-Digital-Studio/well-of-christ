import { MapPin, Clock, Mail, Users } from 'lucide-react';
import FooterAccordion from "../ui/footer-accordion";
import ArrowUpRight from "../ui/arrow-up-right";

const FacebookIcon = ({ className }) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={className}
    >
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
);

const InstagramIcon = ({ className }) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={className}
    >
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
);

const TikTokIcon = ({ className }) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={className}
    >
        <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
);

const Footer = () => {

    return (
        <>
            <footer className="mt-20 border-t border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-black/20 pt-8 md:pt-16 pb-8">
                <div className="max-w-7xl mx-auto px-4">
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12 mb-12">
                        
                        {/* Section 1: Location & Service (Column 1) */}
                        <div>
                             <FooterAccordion title="The Well" defaultOpen={true}>
                                <div className="flex flex-col gap-6 text-sm text-slate-600 dark:text-slate-400 font-serif">
                                    <div className="flex flex-col items-start gap-2">
                                        <div className="flex items-center gap-2 mb-1">
                                            <div className="p-2 bg-gold-500/10 rounded-lg">
                                                <MapPin className="w-5 h-5 text-gold-600 dark:text-gold-500 shrink-0" />
                                            </div>
                                            <span className="font-bold text-lg text-slate-900 dark:text-white font-display">Location</span>
                                        </div>
                                        <div className="pl-2 border-l-2 border-slate-200 dark:border-white/10 ml-3">
                                            <p>Indoor Sports Center</p>
                                            <p>Thabong, Welkom</p>
                                            <a href="https://maps.google.com/?q=Indoor+Sports+Center+Thabong+Welkom" target="_blank" rel="noreferrer" className="text-xs font-bold text-gold-600 dark:text-gold-500 uppercase tracking-widest hover:underline inline-flex items-center gap-1 mt-2">View Map <ArrowUpRight className="w-3 h-3"/></a>
                                        </div>
                                    </div>
                                    
                                    <div className="flex flex-col items-start gap-2">
                                        <div className="flex items-center gap-2 mb-1">
                                            <div className="p-2 bg-gold-500/10 rounded-lg">
                                                <Clock className="w-5 h-5 text-gold-600 dark:text-gold-500 shrink-0" />
                                            </div>
                                            <span className="font-bold text-lg text-slate-900 dark:text-white font-display">Service</span>
                                        </div>
                                        <div className="pl-2 border-l-2 border-slate-200 dark:border-white/10 ml-3">
                                            <p>Sunday Morning</p>
                                            <p className="font-bold text-slate-900 dark:text-white">09:30 AM</p>
                                        </div>
                                    </div>
                                </div>
                            </FooterAccordion>
                        </div>

                        {/* Section 2: Leadership & Socials (Column 2) */}
                        <div>
                            <FooterAccordion title="Leadership">
                                <div className="space-y-6">
                                    {/* General */}
                                    <div className="bg-white/50 dark:bg-white/5 p-5 rounded-xl border border-slate-200 dark:border-white/5">
                                        <h4 className="text-[10px] font-bold text-gold-600 dark:text-gold-500 uppercase tracking-widest mb-4">General Inquiries</h4>
                                        <ul className="space-y-3 text-sm">
                                            <li className="flex justify-between border-b border-slate-100 dark:border-white/5 pb-2 last:border-0 last:pb-0">
                                                <span className="text-slate-700 dark:text-slate-300">Snr Pastor Sebeela</span>
                                            </li>
                                            <li className="flex justify-between border-b border-slate-100 dark:border-white/5 pb-2 last:border-0 last:pb-0">
                                                <span className="text-slate-700 dark:text-slate-300">Elder Thoso (Leader)</span>
                                            </li>
                                        </ul>
                                    </div>
                                    
                                    {/* Ministries Grid */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <h4 className="text-[10px] font-bold text-pink-600 dark:text-pink-400 uppercase tracking-widest mb-2">Women's Ministry</h4>
                                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">Pastor Maphahla</p>
                                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">Mme Dorothy Kula</p>
                                        </div>
                                        <div>
                                            <h4 className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-2">Men's Ministry</h4>
                                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">Elder Marumo</p>
                                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">Evangelist TeaTea</p>
                                        </div>
                                    </div>
                                    
                                    {/* Line Break & Intro */}
                                    <div className="pt-4 flex flex-col items-center">
                                        <div className="w-12 h-0.5 bg-gold-500/30 mb-4"></div>
                                        <div className="text-center mb-3 px-4">
                                            <p className="text-xs text-slate-900 dark:text-white uppercase tracking-widest font-bold mb-1">Seek Counsel & Guidance</p>
                                            <p className="text-[10px] text-slate-500 dark:text-slate-400 italic">"Iron sharpens iron..." — Prov 27:17</p>
                                        </div>
                                        <button className="w-full py-3 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-white/10 hover:border-slate-400 transition-all flex items-center justify-center gap-2 shadow-sm">
                                            <Mail className="w-4 h-4" /> Request One-on-One
                                        </button>
                                    </div>

                                    {/* Social Media (Moved Here under Leadership) */}
                                    <div className="pt-6 mt-6 border-t border-gold-500/20 flex flex-col items-center gap-3">
                                        <div className="w-8 h-1 bg-gold-500/50 rounded-full mb-1"></div>
                                        <div className="flex justify-center gap-4">
                                            <a href="#" className="p-3 rounded-full bg-white dark:bg-white/5 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-slate-400 hover:text-blue-600 transition-all shadow-sm hover:scale-110" aria-label="Facebook">
                                                <FacebookIcon className="w-5 h-5" />
                                            </a>
                                            <a href="#" className="p-3 rounded-full bg-white dark:bg-white/5 hover:bg-pink-50 dark:hover:bg-pink-900/20 text-slate-400 hover:text-pink-600 transition-all shadow-sm hover:scale-110" aria-label="Instagram">
                                                <InstagramIcon className="w-5 h-5" />
                                            </a>
                                            <a href="#" className="p-3 rounded-full bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/20 text-slate-400 hover:text-black dark:hover:text-white transition-all shadow-sm hover:scale-110" aria-label="TikTok">
                                                <TikTokIcon className="w-5 h-5" />
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </FooterAccordion>
                        </div>

                        {/* Section 3: Connect & Give (Column 3) */}
                        <div>
                            <FooterAccordion title="Connect">
                                <div className="space-y-8">
                                    {/* WhatsApp */}
                                    <div className="bg-green-50 dark:bg-green-900/10 rounded-2xl p-5 border border-green-200 dark:border-green-900/30">
                                        <div className="flex items-center gap-2 mb-3 text-green-700 dark:text-green-400">
                                            <div className="p-1.5 bg-green-200 dark:bg-green-800/30 rounded-full">
                                                <Users className="w-4 h-4" />
                                            </div>
                                            <span className="font-bold text-xs uppercase tracking-wide">WhatsApp Groups</span>
                                        </div>
                                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mb-4 leading-relaxed font-medium">
                                            Join our digital family for daily encouragement.
                                        </p>
                                        <div className="grid grid-cols-2 gap-3">
                                            <button className="py-2.5 bg-green-600 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-green-700 transition-colors shadow-sm flex items-center justify-center gap-1">
                                                Men
                                            </button>
                                            <button className="py-2.5 bg-green-600 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-green-700 transition-colors shadow-sm flex items-center justify-center gap-1">
                                                Women
                                            </button>
                                        </div>
                                    </div>

                                    <p className="text-sm text-slate-600 dark:text-slate-300">Giving is unavailable in this preview.</p>
                                </div>
                            </FooterAccordion>
                        </div>

                    </div>

                    {/* Bottom Bar */}
                    <div className="border-t border-slate-200 dark:border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] text-slate-400 uppercase tracking-widest text-center md:text-left">
                        <p>© 2026 The Well of Christ Ministries (Welkom)</p>
                        <p>Designed by <span className="text-gold-600 dark:text-gold-500 font-bold">Sankofa Digital</span></p>
                    </div>
                </div>
            </footer>
            
        </>
    );
};

export default Footer;
