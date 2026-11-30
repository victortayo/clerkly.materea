
import { useState, useMemo, useEffect, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { Layout } from './components/Layout';
import { Hero } from './components/Hero';
import { TemplateList } from './components/TemplateList';
import { TemplateDetail } from './components/TemplateDetail';
import { GeminiClerking } from './components/GeminiClerking';
import { ClinicalGame } from './components/game/ClinicalGame';
import { ClerklyLearn } from './components/ClerklyLearn';
import ClerklyCalculator from './components/ClerklyCalculator';
import { Modal } from './components/Modal';
import { useBookmarks } from './hooks/useBookmarks';
import { Template, Specialty, AppUser, UserProfile } from './types';
import StartingLoader from './components/StartingLoader';
import ErrorBoundary from './components/ErrorBoundary';
import { SpecialtyAccordion } from './components/SpecialtyAccordion';
import { SymptomTagCloud } from './components/SymptomTagCloud';
import { SignIn } from './components/SignIn';
import { SignUp } from './components/SignUp';
import { VerifyEmail } from './components/VerifyEmail';

const TEMPLATES_PER_PAGE = 12;

type NavigationMode = 'list' | 'accordion' | 'symptoms';

export default function App() {
    // Auth State
    const [user, setUser] = useState<AppUser | null>(null);
    const [isAuthLoading, setIsAuthLoading] = useState(true);
    const [authView, setAuthView] = useState<'signIn' | 'signUp'>('signIn');

    // Existing State
    const [templates, setTemplates] = useState<Template[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { bookmarkedTemplateIds, bookmarkCounts, toggleBookmark } = useBookmarks();
    
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSpecialty, setSelectedSpecialty] = useState<Specialty | 'All'>('All');
    const [showBookmarks, setShowBookmarks] = useState(false);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
    const [isAIModalOpen, setIsAIModalOpen] = useState(false);
    const [isGameOpen, setIsGameOpen] = useState(false);
    const [isLearnOpen, setIsLearnOpen] = useState(false);
    const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
    const [activeModal, setActiveModal] = useState<'none' | 'help' | 'contribute' | 'about' | 'disclaimer'>('none');
    const [navigationMode, setNavigationMode] = useState<NavigationMode>('list');
    const [visibleCount, setVisibleCount] = useState(TEMPLATES_PER_PAGE);
    const [isFetchingMore, setIsFetchingMore] = useState(false);

    // Auth listener
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                // Fetch user profile from Firestore
                const userDocRef = doc(db, "users", currentUser.uid);
                const userDoc = await getDoc(userDocRef);

                if (userDoc.exists()) {
                    const userProfile = userDoc.data() as UserProfile;
                    setUser({ ...currentUser, ...userProfile });
                } else {
                    // Handle case where user exists in Auth but not in Firestore
                    setUser(currentUser as AppUser); // Or handle this as an error
                }
            } else {
                setUser(null);
            }
            setIsAuthLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // Fetch templates only when a user is logged in and verified
    useEffect(() => {
        if (user && user.emailVerified) {
            setIsLoading(true);
            const fetchTemplates = async () => {
                const { INITIAL_TEMPLATES } = await import('./data');
                setTemplates(INITIAL_TEMPLATES);
                setIsLoading(false);
            };

            fetchTemplates();
        } else {
            setTemplates([]);
            setIsLoading(true);
        }
    }, [user]);

    const filteredTemplates = useMemo(() => {
        if (!templates.length) return [];

        const query = searchQuery.toLowerCase().trim();
        
        const baseTemplates = templates.map(template => ({
            ...template,
            bookmarkCount: bookmarkCounts[template.id] !== undefined ? bookmarkCounts[template.id] : template.bookmarkCount
        })).sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime());

        const matches = baseTemplates.filter((template) => {
            const matchesSearch = 
                template.title.toLowerCase().includes(query) ||
                template.condition.toLowerCase().includes(query) ||
                template.symptoms.some(s => s.toLowerCase().includes(query)) ||
                template.subSpecialty.toLowerCase().includes(query);

            if (!matchesSearch) return false;

            if (selectedSpecialty !== 'All' && template.specialty !== selectedSpecialty) {
                return false;
            }

            if (showBookmarks && !bookmarkedTemplateIds.has(template.id)) {
                return false;
            }

            return true;
        });

        if (query) {
            return matches.sort((a, b) => {
                const aTitle = a.title.toLowerCase();
                const bTitle = b.title.toLowerCase();
                
                if (aTitle === query && bTitle !== query) return -1;
                if (bTitle === query && aTitle !== query) return 1;
                
                const aStarts = aTitle.startsWith(query);
                const bStarts = bTitle.startsWith(query);
                if (aStarts && !bStarts) return -1;
                if (bStarts && !aStarts) return 1;
                
                const aIndex = aTitle.indexOf(query);
                const bIndex = bTitle.indexOf(query);
                
                if (aIndex !== -1 && bIndex === -1) return -1;
                if (bIndex !== -1 && aIndex === -1) return 1;
                if (aIndex !== -1 && bIndex !== -1 && aIndex !== bIndex) {
                    return aIndex - bIndex;
                }

                const aCondition = a.condition.toLowerCase();
                const bCondition = b.condition.toLowerCase();
                const aCondHas = aCondition.includes(query);
                const bCondHas = bCondition.includes(query);
                if (aCondHas && !bCondHas) return -1;
                if (bCondHas && !aCondHas) return 1;

                return new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime();
            });
        }

        return matches;
    }, [searchQuery, selectedSpecialty, showBookmarks, bookmarkedTemplateIds, bookmarkCounts, templates]);

    const paginatedTemplates = useMemo(() => {
        return filteredTemplates.slice(0, visibleCount);
    }, [filteredTemplates, visibleCount]);

    const hasMoreTemplates = visibleCount < filteredTemplates.length;

    const handleScroll = useCallback(() => {
        if (window.innerHeight + document.documentElement.scrollTop < document.documentElement.offsetHeight - 300 || isFetchingMore || !hasMoreTemplates) {
            return;
        }
        setIsFetchingMore(true);
    }, [isFetchingMore, hasMoreTemplates]);

    useEffect(() => {
        if (navigationMode === 'list' && !selectedTemplate) {
            window.addEventListener('scroll', handleScroll);
            return () => {
                window.removeEventListener('scroll', handleScroll);
            };
        }
    }, [navigationMode, selectedTemplate, handleScroll]);

    useEffect(() => {
        if (!isFetchingMore) return;

        const timer = setTimeout(() => {
            setVisibleCount(prevCount => Math.min(prevCount + TEMPLATES_PER_PAGE, filteredTemplates.length));
            setIsFetchingMore(false);
        }, 500); 

        return () => clearTimeout(timer);
    }, [isFetchingMore, filteredTemplates.length]);
    
    useEffect(() => {
        if (!selectedTemplate) {
            setVisibleCount(TEMPLATES_PER_PAGE);
            window.scrollTo(0, 0);
        }
    }, [searchQuery, selectedSpecialty, showBookmarks, navigationMode, selectedTemplate]);

    const handleReset = () => {
        setSearchQuery('');
        setSelectedSpecialty('All');
        setShowBookmarks(false);
        setSelectedTemplate(null);
        setNavigationMode('list');
    };

    const handleToggleBookmark = (template: Template) => {
        toggleBookmark(template);
    };

    const handleSymptomSelect = (symptom: string) => {
        setSearchQuery(symptom);
        setNavigationMode('list');
    }

    const searchTips = [
      { icon: 'fa-stethoscope', label: 'Conditions', ex: 'e.g. appendicitis' },
      { icon: 'fa-notes-medical', label: 'Symptoms', ex: 'e.g. chest pain' },
      { icon: 'fa-user-doctor', label: 'Specialty Clinics', ex: 'e.g. cardiology' },
    ];

    if (isAuthLoading) {
        return <StartingLoader />;
    }

    if (!user) {
        return authView === 'signIn' ? (
            <SignIn onGoToSignUp={() => setAuthView('signUp')} />
        ) : (
            <SignUp onGoToSignIn={() => setAuthView('signIn')} />
        );
    }

    if (!user.emailVerified) {
        return <VerifyEmail />;
    }
    
    if (isLoading) {
        return <StartingLoader />;
    }

    const hasFilters = searchQuery || selectedSpecialty !== 'All' || showBookmarks;
    const noResults = filteredTemplates.length === 0 && hasFilters;

    return (
        <ErrorBoundary>
            <Layout 
                user={user}
                onReset={handleReset}
                onOpenHelp={() => setActiveModal('help')}
                onOpenAbout={() => setActiveModal('about')}
                onOpenDisclaimer={() => setActiveModal('disclaimer')}
                onShowBookmarks={() => {
                  setShowBookmarks(true);
                  setNavigationMode('list');
                }}
                hero={!selectedTemplate ? (
                    <Hero
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        selectedSpecialty={selectedSpecialty}
                        setSelectedSpecialty={setSelectedSpecialty}
                        showBookmarks={showBookmarks}
                        setShowBookmarks={setShowBookmarks}
                    />
                ) : undefined}
                showBackToTop={!selectedTemplate}
            >
                {selectedTemplate ? (
                    <TemplateDetail
                        key={selectedTemplate.id}
                        template={{
                            ...selectedTemplate,
                            bookmarkCount: bookmarkCounts[selectedTemplate.id] !== undefined ? bookmarkCounts[selectedTemplate.id] : selectedTemplate.bookmarkCount
                        }}
                        onBack={() => setSelectedTemplate(null)}
                        isBookmarked={bookmarkedTemplateIds.has(selectedTemplate.id)}
                        bookmarkedIds={bookmarkedTemplateIds}
                        onToggleBookmark={handleToggleBookmark}
                        onView={setSelectedTemplate}
                    />
                ) : (
                    <>
                        <div className="flex justify-center items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl transition-colors mb-8 w-fit mx-auto">
                            <button
                                onClick={() => setNavigationMode('list')}
                                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                                navigationMode === 'list'
                                    ? 'bg-white dark:bg-slate-700 text-indigo-950 dark:text-indigo-100 shadow-sm'
                                    : 'text-slate-500 dark:text-slate-400 hover:text-indigo-900 dark:hover:text-indigo-200'
                                }`}
                            >
                                <i className="fa-solid fa-list"></i>
                                <span className="hidden lg:inline">List / Grid</span>
                            </button>
                            <button
                                onClick={() => setNavigationMode('accordion')}
                                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                                navigationMode === 'accordion'
                                    ? 'bg-white dark:bg-slate-700 text-indigo-950 dark:text-indigo-100 shadow-sm'
                                    : 'text-slate-500 dark:text-slate-400 hover:text-indigo-900 dark:hover:text-indigo-200'
                                }`}
                            >
                                <i className="fa-solid fa-bars-staggered"></i>
                                <span className="hidden lg:inline">Specialty</span>
                            </button>
                            <button
                                onClick={() => setNavigationMode('symptoms')}
                                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                                navigationMode === 'symptoms'
                                    ? 'bg-white dark:bg-slate-700 text-indigo-950 dark:text-indigo-100 shadow-sm'
                                    : 'text-slate-500 dark:text-slate-400 hover:text-indigo-900 dark:hover:text-indigo-200'
                                }`}
                            >
                                <i className="fa-solid fa-cloud"></i>
                                <span className="hidden lg:inline">Symptoms</span>
                            </button>
                        </div>
                        
                        {navigationMode === 'list' && (
                          <>
                            {noResults ? (
                                showBookmarks ? (
                                  <div key="empty-bookmarks" className="text-center py-24 px-6 sm:px-8 bg-white dark:bg-slate-800 rounded-3xl border-2 border-dashed border-slate-100 dark:border-slate-700 transition-colors">
                                    <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                                      <i className="fa-regular fa-bookmark text-indigo-400 dark:text-indigo-500 text-3xl"></i>
                                    </div>
                                    <h4 className="text-xl font-bold font-brand text-slate-700 dark:text-slate-200 mb-2">No saved templates</h4>
                                    <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                                      You have not bookmarked any templates yet. Browse the collection and save your favorites for quick access.
                                    </p>
                                  </div>
                                ) : (
                                  <div key="empty-search" className="text-center py-24 px-6 sm:px-8 bg-white dark:bg-slate-800 rounded-3xl border-2 border-dashed border-slate-100 dark:border-slate-700 transition-colors">
                                    <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-6">
                                      <i className="fa-solid fa-clipboard-question text-slate-300 dark:text-slate-600 text-3xl"></i>
                                    </div>
                                    <h4 className="text-xl font-bold font-brand text-slate-700 dark:text-slate-200 mb-2">No templates found</h4>
                                    <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                                      We couldn't find any templates matching your search criteria. Try a broader keyword or change the specialty.
                                      Can't find what you're looking for? <a href="mailto:contactmaterea@gmail.com?subject=Template%20Request" className="text-indigo-500 hover:underline">Request a template</a>.
                                    </p>
                                  </div>
                                )
                            ) : (
                              <TemplateList
                                  templates={paginatedTemplates}
                                  totalTemplates={filteredTemplates.length}
                                  onView={setSelectedTemplate}
                                  bookmarkedIds={bookmarkedTemplateIds}
                                  onToggleBookmark={handleToggleBookmark}
                                  viewMode={viewMode}
                                  setViewMode={setViewMode}
                                  searchQuery={searchQuery}
                                  selectedSpecialty={selectedSpecialty}
                                  onClearFilters={handleReset}
                                  showBookmarks={showBookmarks}
                              />
                            )}
                          </>
                        )}
                        {isFetchingMore && navigationMode === 'list' && hasMoreTemplates && <div className="text-center py-4 text-sm text-slate-500">Loading more...</div>}
                        
                        {navigationMode === 'accordion' && (
                            <SpecialtyAccordion
                                templates={filteredTemplates} 
                                onView={setSelectedTemplate}
                                bookmarkedIds={bookmarkedTemplateIds}
                                onToggleBookmark={handleToggleBookmark}
                                viewMode={viewMode}
                            />
                        )}
                        {navigationMode === 'symptoms' && (
                            <SymptomTagCloud
                                templates={templates} 
                                onSymptomSelect={handleSymptomSelect} 
                            />
                        )}
                    </>
                )}

                <GeminiClerking
                    isOpen={isAIModalOpen}
                    onOpen={() => setIsAIModalOpen(true)}
                    onClose={() => setIsAIModalOpen(false)}
                    onOpenGame={() => setIsGameOpen(true)}
                    onOpenLearn={() => setIsLearnOpen(true)}
                    onOpenCalculator={() => setIsCalculatorOpen(true)}
                />

                {isGameOpen && (
                    <ClinicalGame onClose={() => setIsGameOpen(false)} />
                )}

                {isLearnOpen && (
                    <ClerklyLearn onClose={() => setIsLearnOpen(false)} />
                )}

                {isCalculatorOpen && (
                    <ClerklyCalculator onClose={() => setIsCalculatorOpen(false)} />
                )}

                <Modal
                    isOpen={activeModal === 'help'}
                    onClose={() => setActiveModal('none')}
                    title="Help"
                >
                    <div className="space-y-6">
                        <section>
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Find what you're looking for</h4>
                            <div className="grid gap-2">
                                {searchTips.map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                                        <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-700 flex items-center justify-center shadow-sm text-indigo-500 dark:text-indigo-400">
                                            <i className={`fa-solid ${item.icon} text-xs`}></i>
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{item.label}</p>
                                            <p className="text-[10px] text-slate-400 dark:text-slate-400">{item.ex}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <div className="bg-amber-50 dark:bg-amber-950/30 p-3 rounded-xl border border-amber-100/50 dark:border-amber-900/50">
                            <div className="flex gap-2">
                                <i className="fa-solid fa-circle-info text-amber-500 text-xs mt-0.5"></i>
                                <div className="space-y-2">
                                    <p className="text-xs font-bold text-amber-900 dark:text-amber-200">Not Medical Advice</p>
                                    <p className="text-[10px] sm:text-xs text-amber-800/80 dark:text-amber-200/70 leading-relaxed">
                                        These templates are adapted from real clinical cases for educational purposes.
                                        <span className="font-semibold"> Always apply your own clinical judgement.</span>
                                    </p>
                                </div>
                            </div>
                        </div>

                        <section className="pt-2 border-t border-slate-100 dark:border-slate-800">
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Contact & Support</h4>
                            <p className="text-[10px] sm:text-xs text-slate-500 mb-3 leading-relaxed">
                                Join our community on WhatsApp to share comments, complaints, feedback, discuss clinical cases, and stay updated on new guidelines.
                            </p>
                            <div className="flex flex-col gap-2">
                                <a
                                    href="https://chat.whatsapp.com/ESwg00h0z76Fotkn9EnEdO?mode=gi_t"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex w-full justify-center items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/20 px-4 py-2.5 rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors border border-emerald-100 dark:border-emerald-800"
                                >
                                    <i className="fa-brands fa-whatsapp text-sm"></i>
                                    Join our WhatsApp Group
                                </a>
                            </div>
                        </section>
                    </div>
                </Modal>

                <Modal
                    isOpen={activeModal === 'contribute'}
                    onClose={() => setActiveModal('none')}
                    title="Contribute"
                >
                    <div className="space-y-6">
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            Help us build a robust repository of relevant clinical templates.
                        </p>

                        <div className="bg-gradient-to-br from-indigo-50 to-white dark:from-slate-800 dark:to-slate-900 p-4 rounded-2xl border border-indigo-100 dark:border-slate-700">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                                    <i className="fa-solid fa-lightbulb text-[10px] text-indigo-600 dark:text-indigo-400"></i>
                                </div>
                                <h4 className="text-xs font-bold text-indigo-950 dark:text-indigo-200 uppercase tracking-wider">
                                    Submission Guidelines
                                </h4>
                            </div>
                            
                            <ul className="space-y-2.5">
                                {[
                                    "All submissions will be reviewed and, if not already done, any patient-identifying or personal data will be removed.",
                                    "Cases may also be reformatted to improve clarity, consistency, and educational value across the platform.",
                                    "Contributors may be acknowledged where appropriate and if they chose to."
                                ].map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-[10px] sm:text-xs text-indigo-900 dark:text-slate-300">
                                        <i className="fa-solid fa-check text-indigo-500 dark:text-indigo-400 mt-0.5 text-[10px]"></i>
                                        <span className="leading-tight">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <p className="text-[10px] sm:text-xs italic text-slate-400 text-center mb-3 font-medium">
                            You already have those templates on your phone, chief 🤲
                        </p>

                        <a
                            href="https://docs.google.com/forms/d/e/1FAIpQLSfZyY4QMv4KSiIBz9T3RXbIn3Cxt-qelDOf_TpdBL3N3aMhsg/viewform?usp=dialog"
                            target="_blank"
                            rel="noreferrer"
                            className="group w-full flex items-center justify-center gap-2 bg-indigo-950 text-white font-bold py-3 px-4 rounded-xl hover:bg-indigo-900 transition-all shadow-lg active:scale-[0.98]"
                        >
                            <span className="text-xs sm:text-sm">Submit via Google Form</span>
                            <i className="fa-solid fa-arrow-up-right-from-square text-[10px] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"></i>
                        </a>

                        <section className="pt-6 border-t border-slate-100 dark:border-slate-800">
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Contact & Support</h4>
                            <p className="text-[10px] sm:text-xs text-slate-500 mb-3 leading-relaxed">
                            Join our community on WhatsApp to share comments, complaints, feedback, discuss clinical cases, and stay updated on new guidelines.
                            </p>
                            <div className="flex flex-col gap-2">
                                <a
                                    href="https://chat.whatsapp.com/ESwg00h0z76Fotkn9EnEdO?mode=gi_t"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex w-full justify-center items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/20 px-4 py-2.5 rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors border border-emerald-100 dark:border-emerald-800"
                                >
                                    <i className="fa-brands fa-whatsapp text-sm"></i>
                                    Join our WhatsApp Group
                                </a>
                            </div>
                        </section>
                    </div>
                </Modal>

                <Modal
                    isOpen={activeModal === 'about'}
                    onClose={() => setActiveModal('none')}
                    title="About This Platform"
                >
                    <div className="space-y-6">
                        <div className="bg-gradient-to-br from-indigo-50 to-white dark:from-slate-800 dark:to-slate-900 p-4 rounded-xl border border-indigo-100 dark:border-slate-700">
                            <div className="flex gap-3">
                                <i className="fa-solid fa-book-open-reader text-indigo-500 text-sm mt-1"></i>
                                <div className="space-y-3">
                                    <p className="text-xs font-bold text-indigo-900 dark:text-indigo-200">Our Mission</p>
                                    <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed space-y-3">
                                        <p>
                                            Medicine has always been an apprenticeship. The best way to learn is by seeing - by observing real patients, patterns, and decision-making in context. But in reality, many doctors in training do not get enough exposure to the full range of clinical cases they are expected to understand.
                                        </p>
                                        <p>
                                            The next best way to learn is through well-structured examples - to learn from what others have seen, documented, and reasoned through.
                                        </p>
                                        <p>
                                            This platform was built on that idea.
                                        </p>
                                        <p>
                                            Here, you will find curated clinical clerkings of common conditions encountered in Nigerian practice. While these cases are not real patients, they are carefully constructed from patterns seen across real-life cases and adapted specifically for learning. Each clerking reflects how these conditions typically present in our environment, with attention to the nuances that matter in day-to-day practice.
                                        </p>
                                        <p>
                                            Beyond documentation, this resource is designed to bridge the gap between theory and reality. It provides practical, step-by-step approaches to patient management, taking into account the socioeconomic and infrastructural realities of healthcare in Nigeria.
                                        </p>
                                        <p>
                                            This platform is intended for medical students in their clinical years, house officers, and early-career doctors - anyone looking to think more clearly, clerk more effectively, and manage patients with greater confidence.
                                        </p>
                                        <p>
                                            Medical education is constantly evolving, and this project is built with that in mind. Your feedback, suggestions, and support are welcome. Every contribution will be taken seriously and used to improve the experience for everyone.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <section className="pt-6 border-t border-slate-100 dark:border-slate-800">
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Contact & Support</h4>
                            <p className="text-[10px] sm:text-xs text-slate-500 mb-3 leading-relaxed">
                            Join our community on WhatsApp or connect on X to share comments, complaints, feedback, discuss clinical cases, and stay updated on new guidelines.
                            </p>
                            <div className="flex flex-col gap-2">
                                <a
                                    href="https://chat.whatsapp.com/ESwg00h0z76Fotkn9EnEdO?mode=gi_t"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex w-full justify-center items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/20 px-4 py-2.5 rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors border border-emerald-100 dark:border-emerald-800"
                                >
                                    <i className="fa-brands fa-whatsapp text-sm"></i>
                                    Join our WhatsApp Group
                                </a>
                                <a
                                    href="https://x.com/victort_io"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex w-full justify-center items-center gap-2 text-xs font-bold text-slate-700 bg-slate-50 dark:text-slate-400 dark:bg-slate-900/20 px-4 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900/40 transition-colors border border-slate-100 dark:border-slate-800"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-twitter-x" viewBox="0 0 16 16">
                                        <path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75Zm-.86 13.028h1.36L4.323 2.145H2.865z"/>
                                    </svg>
                                    Connect with me on X
                                </a>
                            </div>
                        </section>
                    </div>
                </Modal>

                <Modal
                    isOpen={activeModal === 'disclaimer'}
                    onClose={() => setActiveModal('none')}
                    title="Disclaimer"
                >
                    <div className="space-y-6">
                        <div className="bg-amber-50 dark:bg-amber-950/30 p-4 rounded-xl border border-amber-100/50 dark:border-amber-900/50">
                            <div className="flex gap-3">
                                <i className="fa-solid fa-circle-info text-amber-500 text-sm mt-1"></i>
                                <div className="space-y-3">
                                    <p className="text-xs font-bold text-amber-900 dark:text-amber-200">For Educational & Informational Purposes Only</p>
                                    <div className="text-[11px] text-amber-800/80 dark:text-amber-200/70 leading-relaxed space-y-3">
                                        <p>
                                            This application is provided for educational and informational purposes only. It is designed to help users become familiar with common clinical presentations and support learning in medical documentation and note-writing.
                                        </p>
                                        <p>
                                            The content within this app is experimental and is continuously being developed and reviewed to improve accuracy and clinical relevance. However, it may not always reflect the most current medical evidence or local clinical guidelines.
                                        </p>
                                        <p>
                                            This tool is not intended to replace clinical judgment, professional training, institutional protocols, or formal medical advice. Users are advised to independently verify all medical information with appropriate, up-to-date, and authoritative sources before applying it in any clinical setting.
                                        </p>
                                        <p>
                                            The developers and contributors assume no responsibility or liability for any errors, omissions, or outcomes from the use or misuse of the information provided in this application.
                                        </p>
                                        <p>
                                            Use of this platform signifies acknowledgment that clinical decisions remain the sole responsibility of the healthcare professional.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <section className="pt-6 border-t border-slate-100 dark:border-slate-800">
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Contact & Support</h4>
                            <p className="text-[10px] sm:text-xs text-slate-500 mb-3 leading-relaxed">
                            Join our community on WhatsApp to share comments, complaints, feedback, discuss clinical cases, and stay updated on new guidelines.
                            </p>
                            <div className="flex flex-col gap-2">
                                <a
                                    href="https://chat.whatsapp.com/ESwg00h0z76Fotkn9EnEdO?mode=gi_t"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex w-full justify-center items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/20 px-4 py-2.5 rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors border border-emerald-100 dark:border-emerald-800"
                                >
                                    <i className="fa-brands fa-whatsapp text-sm"></i>
                                    Join our WhatsApp Group
                                </a>
                            </div>
                        </section>
                    </div>
                </Modal>
            </Layout>
        </ErrorBoundary>
    );
}
