"use client";
import React, { useState, useEffect, useRef, FormEvent } from 'react';
import { Menu, X, Phone, Mail, MapPin, Instagram, Facebook, Send, CheckCircle, Loader2, ChevronLeft, ChevronRight, Ticket, Lock, Trash2, Plus, AlertTriangle, Info, Database, Calendar, PlayCircle, Video } from 'lucide-react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged, User, Auth } from 'firebase/auth';
import { getFirestore, collection, addDoc, deleteDoc, doc, onSnapshot, writeBatch, Firestore } from 'firebase/firestore';

// --- TYPES ---
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

interface FormInputProps {
  label: string;
  type?: string;
  name: string;
  required?: boolean;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  isTextArea?: boolean;
}

interface AnimatedSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

// Data Types
interface ClassItem {
  id?: string;
  title: string;
  desc: string;
  img: string;
}

interface ShowItem {
  id?: string;
  title: string;
  desc: string;
  img: string;
}

interface UpcomingEventItem {
  id?: string;
  title: string;
  date: string;
  location: string;
  img: string;
  desc: string;
}

interface VlogItem {
  id?: string;
  title: string;
  videoUrl: string; // URL for iframe or video source
  type: 'link' | 'local'; // 'link' for YouTube/Vimeo, 'local' for direct file path
  thumbnail?: string;
}

interface GalleryItem {
  id?: string;
  img: string;
}

// --- ASSETS ---
const IMAGES = {
  hero1: "/img/back.jpg",
  hero2: "/img/6.jpg",
  hero3: "/img/devi2.jpg",
  hero4: "/img/tridhara.jpg",
  
  kathak: "/img/6.JPG",
  semi: "/img/SEMI.webp",
  wedding: "/img/wedding.webp",
  workshop: "/img/workshop.jpg", 
  
  founder1: "/img/profile2.jpg",
  founder2: "/img/ishika di.jpg",
  
  prod1: "/img/bh4.jpg",
  prod2: "/img/devi2.jpg",
  prod3: "/img/tridhara.jpg",
  
  // Extended Gallery
  gallery1: "/img/1.JPG", gallery2: "/img/award.JPG", gallery3: "/img/groups.jpg", gallery4: "/img/performance.JPG",
  gallery5: "/img/1.JPG", gallery6: "/img/2.JPG", gallery7: "/img/3.jpg", gallery8: "/img/4.JPG",
  gallery9: "/img/5.JPG", gallery10: "/img/6.JPG", gallery11: "/img/7.JPG", gallery12: "/img/8.JPG",
  gallery13: "/img/groupS.JPG", gallery14: "/img/award.JPG", gallery15: "/img/bh2.JPG", gallery16: "/img/bh3.JPG",
  gallery17: "/img/bh4.JPG", gallery18: "/img/img_0841.JPG", gallery19: "/img/img_0833.JPG", gallery20: "/img/_0842.JPG",
  gallery21: "/img/_0850.JPG", gallery22: "/img/performance.JPG", gallery23: "/img/copy of 22.JPG",
};

// --- INITIAL DATA ---
const INITIAL_CLASSES = [
  { id: 'c1', title: "Kathak Training", img: IMAGES.kathak, desc: "Learn the fundamentals of Kathak dance through our certified training program." },
  { id: 'c2', title: "Semi-Classical", img: IMAGES.semi, desc: "Blend grace and expression in creative pieces rooted in classical rhythm with modern touch." },
  { id: 'c3', title: "Wedding Choreography", img: IMAGES.wedding, desc: "From elegant sangeet performances to grand stage acts make every moment unforgettable." },
  { id: 'c4', title: "Workshops", img: IMAGES.workshop, desc: "Join our immersive workshops and advanced programs designed for dancers and educators." }
];

const INITIAL_SHOWS = [
  { id: 's1', title: "BHAIRAVI CHAITANYAM", img: IMAGES.prod1, desc: "A choreographic exploration of the fierce and divine feminine consciousness 'Bhairavi'." },
  { id: 's2', title: "DEVI", img: IMAGES.prod2, desc: "A theatrical dance production that narrates the harrowing yet empowering journey of a rape survivor." },
  { id: 's3', title: "TRIDHARA", img: IMAGES.prod3, desc: "Tridhara brings together three powerful feminine energies that shaped Krishna’s world." }
];

const INITIAL_UPCOMING: UpcomingEventItem[] = [];

// Default empty vlogs list
const INITIAL_VLOGS: VlogItem[] = [];

const INITIAL_GALLERY_LIST = [
  IMAGES.gallery1, IMAGES.gallery2, IMAGES.gallery3, IMAGES.gallery4,
  IMAGES.gallery5, IMAGES.gallery6, IMAGES.gallery7, IMAGES.gallery8,
  IMAGES.gallery9, IMAGES.gallery10, IMAGES.gallery11, IMAGES.gallery12,
  IMAGES.gallery13, IMAGES.gallery14, IMAGES.gallery15, IMAGES.gallery16,
  IMAGES.gallery17, IMAGES.gallery18, IMAGES.gallery19, IMAGES.gallery20,
  IMAGES.gallery21, IMAGES.gallery22, IMAGES.gallery23,
  IMAGES.prod1, IMAGES.prod2, IMAGES.prod3
].map((img, i) => ({ id: `g${i}`, img }));

// --- GLOBAL CSS ---
const Styles = () => (
  <style dangerouslySetInnerHTML={{ __html: `
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700;800&display=swap');

    :root {
      --bg-dark: #020617;
      --bg-panel: #0f172a;
      --text-main: #ffffff;
      --text-muted: #94a3b8;
      --accent-gold: #d4af37;
      --accent-violet: #b811c7ff;
      --gradient-main: linear-gradient(135deg, var(--accent-gold), var(--accent-violet));
      --glass-bg: rgba(255, 255, 255, 0.03);
      --glass-border: rgba(255, 255, 255, 0.08);
      --glass-blur: blur(20px);
      --header-height: 80px;
      --radius-card: 16px;
      --radius-btn: 50px;
    }

    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: "Outfit", sans-serif;
      background-color: var(--bg-dark);
      background-image: radial-gradient(circle at 15% 50%, rgba(139, 92, 246, 0.1), transparent 25%), radial-gradient(circle at 85% 30%, rgba(212, 175, 55, 0.08), transparent 25%);
      color: var(--text-main);
      line-height: 1.7;
      overflow-x: hidden;
    }
    ::-webkit-scrollbar { width: 8px; }
    ::-webkit-scrollbar-track { background: var(--bg-dark); }
    ::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
    ::-webkit-scrollbar-thumb:hover { background: var(--accent-violet); }
    
    h1, h2, h3, h4 { font-family: 'Playfair Display', serif; margin: 0; line-height: 1.2; }
    .section-title { font-size: 2.5rem; font-weight: 700; text-align: center; margin-bottom: 1rem; color: var(--text-main); }
    .section-title::after { content: ''; display: block; width: 60px; height: 3px; background: var(--gradient-main); margin: 1rem auto 3rem auto; border-radius: 2px; }
    .text-gradient { background: var(--gradient-main); -webkit-background-clip: text; -webkit-text-fill-color: transparent; display: inline-block; }
    .container { max-width: 1280px; margin: 0 auto; padding: 0 1.5rem; }
    .section { padding: 6rem 0; }
    .grid { display: grid; gap: 2rem; }
    .grid-cols-1 { grid-template-columns: 1fr; }
    @media(min-width: 640px) { .sm-grid-2 { grid-template-columns: repeat(2, 1fr); } }
    @media(min-width: 768px) { .md-grid-3 { grid-template-columns: repeat(3, 1fr); } }
    @media(min-width: 1024px) { .lg-grid-4 { grid-template-columns: repeat(4, 1fr); } }

    .btn { display: inline-flex; align-items: center; justify-content: center; padding: 0.8rem 2.5rem; border-radius: var(--radius-btn); font-weight: 600; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 1px; cursor: pointer; transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1); border: none; position: relative; overflow: hidden; }
    .btn-primary { background: var(--gradient-main); color: #fff; box-shadow: 0 10px 20px -10px rgba(139, 92, 246, 0.5); }
    .btn-primary:hover { transform: translateY(-3px); box-shadow: 0 20px 30px -10px rgba(139, 92, 246, 0.6); filter: brightness(1.1); }
    .btn-outline { background: transparent; border: 1px solid var(--accent-gold); color: var(--accent-gold); }
    .btn-outline:hover { background: var(--accent-gold); color: #000; box-shadow: 0 10px 20px -10px rgba(212, 175, 55, 0.4); }
    
    .glass-card { background: var(--glass-bg); backdrop-filter: var(--glass-blur); border: 1px solid var(--glass-border); border-radius: var(--radius-card); overflow: hidden; transition: transform 0.4s ease, box-shadow 0.4s ease, border-color 0.4s ease; }
    .glass-card:hover { transform: translateY(-8px); border-color: rgba(255, 255, 255, 0.2); box-shadow: 0 20px 40px rgba(0,0,0,0.4); }

    @keyframes fadeInUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
    .anim-hidden { opacity: 0; transform: translateY(30px); }
    .anim-visible { animation: fadeInUp 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }

    .snap-carousel { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; gap: 20px; padding-bottom: 20px; -ms-overflow-style: none; scrollbar-width: none; scroll-behavior: smooth; }
    .snap-carousel::-webkit-scrollbar { display: none; }
    .snap-card { scroll-snap-align: start; flex: 0 0 100%; }
    @media(min-width: 640px) { .snap-card { flex: 0 0 48%; } }
    @media(min-width: 1024px) { .snap-card { flex: 0 0 31%; } }

    .input-group { position: relative; margin-bottom: 1.5rem; }
    .input-field { width: 100%; background: transparent; border: none; border-bottom: 1px solid rgba(255,255,255,0.2); padding: 12px 0; font-size: 1rem; color: #fff; outline: none; transition: border-color 0.3s; font-family: inherit; }
    .input-field:focus { border-bottom-color: var(--accent-gold); }
    .input-label { position: absolute; top: 12px; left: 0; color: var(--text-muted); pointer-events: none; transition: 0.3s ease all; font-size: 1rem; }
    .input-field:focus ~ .input-label, .input-field:not(:placeholder-shown) ~ .input-label { top: -12px; font-size: 0.8rem; color: var(--accent-gold); font-weight: 600; }
    
    /* Admin Specific */
    .admin-tab { padding: 0.8rem 1.5rem; cursor: pointer; border-bottom: 2px solid transparent; color: #94a3b8; transition: all 0.3s; }
    .admin-tab.active { border-bottom-color: var(--accent-gold); color: white; }
    .item-row { display: flex; align-items: center; gap: 1rem; padding: 1rem; background: rgba(255,255,255,0.03); margin-bottom: 0.5rem; border-radius: 8px; }
    .item-img { width: 60px; height: 60px; object-fit: cover; border-radius: 4px; }
  `}} />
);

// --- COMPONENTS ---

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-md transition-opacity" onClick={onClose} />
      <div className={`relative z-[1001] bg-slate-900 border border-white/10 rounded-2xl p-8 w-full overflow-y-auto shadow-2xl animate-[fadeInUp_0.3s_ease-out] ${title.includes("Gallery") || title.includes("Admin") ? "max-w-6xl max-h-[95vh]" : "max-w-lg max-h-[90vh]"}`}>
        <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
          <h3 className="text-2xl font-serif font-bold text-white">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors"><X size={24} /></button>
        </div>
        {children}
      </div>
    </div>
  );
};

const FloatingInput: React.FC<FormInputProps> = ({ label, type = "text", name, required = true, value, onChange, isTextArea = false }) => (
  <div className="input-group">
    {isTextArea ? (
      <textarea name={name} value={value} onChange={onChange} required={required} rows={3} className="input-field resize-none" placeholder=" " />
    ) : (
      <input type={type} name={name} value={value} onChange={onChange} required={required} className="input-field" placeholder=" " />
    )}
    <label className="input-label">{label}</label>
  </div>
);

const useIntersectionObserver = (delay = 0) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setTimeout(() => setIsVisible(true), delay); observer.unobserve(entry.target); } },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [delay]);
  return [ref, isVisible] as const;
};

const AnimatedSection: React.FC<AnimatedSectionProps> = ({ children, className = "", delay = 0 }) => {
  const [ref, isVisible] = useIntersectionObserver(delay);
  return (
    <div ref={ref} className={`${className} ${isVisible ? 'anim-visible' : 'anim-hidden'}`} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </div>
  );
};

const HeroSlider = () => {
  const [current, setCurrent] = useState(0);
  const slides = [IMAGES.hero1, IMAGES.hero2, IMAGES.hero3, IMAGES.hero4];
  useEffect(() => {
    const timer = setInterval(() => setCurrent((prev) => (prev + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="absolute inset-0 z-0">
      {slides.map((slide, index) => (
        <div key={index} className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out ${current === index ? 'opacity-60' : 'opacity-0'}`} style={{ backgroundImage: `url(${slide})` }} />
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-slate-950/70 to-slate-950/95 z-10" />
    </div>
  );
};

// --- MAIN APP COMPONENT ---

export default function Page() {
  // 🟢 USER CONFIG
  const firebaseConfig = {
    apiKey: "AIzaSyDmwObujvIaGxirIS4JlNfIcj43azLqrPU",
    authDomain: "natyaswara-website.firebaseapp.com",
    projectId: "natyaswara-website",
    storageBucket: "natyaswara-website.firebasestorage.app",
    messagingSenderId: "106143463904",
    appId: "1:106143463904:web:3945659db7078560441385",
    measurementId: "G-L4GG8W99FN"
  };

  // State
  const [user, setUser] = useState<User | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<'enroll' | 'register' | 'founders' | 'gallery' | 'admin' | 'adminLogin' | null>(null);
  const [selectedItem, setSelectedItem] = useState<string>(''); 
  
  // Data State
  const [galleryData, setGalleryData] = useState<GalleryItem[]>(INITIAL_GALLERY_LIST);
  const [classesData, setClassesData] = useState<ClassItem[]>(INITIAL_CLASSES);
  const [showsData, setShowsData] = useState<ShowItem[]>(INITIAL_SHOWS);
  const [upcomingData, setUpcomingData] = useState<UpcomingEventItem[]>(INITIAL_UPCOMING);
  const [vlogsData, setVlogsData] = useState<VlogItem[]>(INITIAL_VLOGS);
  
  // Forms
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [formStatus, setFormStatus] = useState<'idle' | 'sending' | 'success'>('idle');
  const [modalForm, setModalForm] = useState({ name: '', email: '', phone: '' });
  const [isSubmittingModal, setIsSubmittingModal] = useState(false);

  // Admin State
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [adminPass, setAdminPass] = useState('');
  const [activeAdminTab, setActiveAdminTab] = useState<'gallery' | 'classes' | 'shows' | 'upcoming' | 'vlogs'>('gallery');
  const [newImgUrl, setNewImgUrl] = useState('');
  // Fixed Type: Explicitly type 'type' to match VlogItem requirements
  const [newItem, setNewItem] = useState<{
    title: string;
    desc: string;
    img: string;
    date: string;
    location: string;
    videoUrl: string;
    type: 'link' | 'local';
  }>({ title: '', desc: '', img: '', date: '', location: '', videoUrl: '', type: 'link' });

  // Firebase Instances
  const [auth, setAuth] = useState<Auth | null>(null);
  const [db, setDb] = useState<Firestore | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);

  // --- EMAILJS INTEGRATION ---
  useEffect(() => {
    if (document.querySelector('script[src*="email.min.js"]')) return;

    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js";
    script.async = true;
    script.onload = () => {
      if ((window as any).emailjs) {
        (window as any).emailjs.init("ekcS9YAeECrjbv4e-");
      }
    };
    document.body.appendChild(script);
  }, []);

  // --- AUTH & DATA SYNC ---
  useEffect(() => {
    try {
      const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
      const authInstance = getAuth(app);
      const dbInstance = getFirestore(app);
      
      setAuth(authInstance);
      setDb(dbInstance);

      // Attempt to sign in anonymously
      signInAnonymously(authInstance)
        .then(() => setIsDemoMode(false))
        .catch((err) => {
          console.warn("Firebase Auth Warning: Anonymous sign-in is disabled in console. Running in Demo Mode.");
          setIsDemoMode(true); 
        });
      
      const unsubscribe = onAuthStateChanged(authInstance, setUser);
      return () => unsubscribe();
    } catch (error) {
      console.error("Firebase init error:", error);
      setIsDemoMode(true);
    }
  }, []);

  // Fetch Data (Only if DB is ready and Auth succeeded)
  useEffect(() => {
    if (!db || !user || isDemoMode) return;

    const appId = "natyaswara-web"; 
    const galleryRef = collection(db, 'artifacts', appId, 'public', 'data', 'gallery');
    const classesRef = collection(db, 'artifacts', appId, 'public', 'data', 'classes');
    const showsRef = collection(db, 'artifacts', appId, 'public', 'data', 'shows');
    const upcomingRef = collection(db, 'artifacts', appId, 'public', 'data', 'upcoming');
    const vlogsRef = collection(db, 'artifacts', appId, 'public', 'data', 'vlogs');

    // Helper to log specific permission errors without crashing
    const handleSnapshotError = (err: any) => {
        console.warn("Firestore snapshot error (likely permission/auth):", err.code);
        setIsDemoMode(true);
    };

    const unsubGallery = onSnapshot(galleryRef, (snapshot) => {
      if (!snapshot.empty) {
        // IMPORTANT: Prioritize d.id (document ID) over any 'id' stored in data
        setGalleryData(snapshot.docs.map(d => ({ ...d.data(), id: d.id } as GalleryItem)));
      } else {
        const batch = writeBatch(db);
        // Strip 'id' from seed data so we rely on auto-generated IDs
        INITIAL_GALLERY_LIST.forEach(({ id, ...data }) => { const docRef = doc(galleryRef); batch.set(docRef, data); });
        batch.commit().catch(() => setIsDemoMode(true));
      }
    }, handleSnapshotError);

    const unsubClasses = onSnapshot(classesRef, (snapshot) => {
      if (!snapshot.empty) {
        setClassesData(snapshot.docs.map(d => ({ ...d.data(), id: d.id } as ClassItem)));
      } else {
        const batch = writeBatch(db);
        INITIAL_CLASSES.forEach(({ id, ...data }) => { const docRef = doc(classesRef); batch.set(docRef, data); });
        batch.commit().catch(() => {});
      }
    }, handleSnapshotError);

    const unsubShows = onSnapshot(showsRef, (snapshot) => {
      if (!snapshot.empty) {
        setShowsData(snapshot.docs.map(d => ({ ...d.data(), id: d.id } as ShowItem)));
      } else {
        const batch = writeBatch(db);
        INITIAL_SHOWS.forEach(({ id, ...data }) => { const docRef = doc(showsRef); batch.set(docRef, data); });
        batch.commit().catch(() => {});
      }
    }, handleSnapshotError);

    const unsubUpcoming = onSnapshot(upcomingRef, (snapshot) => {
      if (!snapshot.empty) {
        setUpcomingData(snapshot.docs.map(d => ({ ...d.data(), id: d.id } as UpcomingEventItem)));
      } else {
        // UPDATED: Only show if data exists. Do NOT auto-seed dummy events.
        setUpcomingData([]);
      }
    }, handleSnapshotError);

    const unsubVlogs = onSnapshot(vlogsRef, (snapshot) => {
      if (!snapshot.empty) {
        setVlogsData(snapshot.docs.map(d => ({ ...d.data(), id: d.id } as VlogItem)));
      } else {
        setVlogsData([]);
      }
    }, handleSnapshotError);

    return () => { unsubGallery(); unsubClasses(); unsubShows(); unsubUpcoming(); unsubVlogs(); };
  }, [db, user, isDemoMode]);

  // --- HANDLERS ---
  const handleAdminLogin = (e: FormEvent) => {
    e.preventDefault();
    if(adminPass === 'admin123') {
      setIsAdminMode(true);
      setActiveModal('admin');
      setAdminPass('');
    } else {
      alert('Incorrect Password');
    }
  };

  const handleAddGallery = async (e: FormEvent) => {
    e.preventDefault();
    if(!newImgUrl) return;
    
    if (db && user && !isDemoMode) {
      try {
        await addDoc(collection(db, 'artifacts', 'natyaswara-web', 'public', 'data', 'gallery'), { img: newImgUrl });
      } catch (err) {
        setGalleryData([...galleryData, { id: Date.now().toString(), img: newImgUrl }]);
      }
    } else {
      setGalleryData([...galleryData, { id: Date.now().toString(), img: newImgUrl }]);
    }
    setNewImgUrl('');
  };

  const handleDelete = async (collectionName: string, id?: string) => {
    if(!id) return;
    if(confirm("Delete this item?")) {
      if (db && user && !isDemoMode) {
        try {
          await deleteDoc(doc(db, 'artifacts', 'natyaswara-web', 'public', 'data', collectionName, id));
        } catch(err) {
          console.error("Delete failed:", err);
          // Fallback local delete
          if(collectionName === 'gallery') setGalleryData(galleryData.filter(item => item.id !== id));
          if(collectionName === 'classes') setClassesData(classesData.filter(item => item.id !== id));
          if(collectionName === 'shows') setShowsData(showsData.filter(item => item.id !== id));
          if(collectionName === 'upcoming') setUpcomingData(upcomingData.filter(item => item.id !== id));
          if(collectionName === 'vlogs') setVlogsData(vlogsData.filter(item => item.id !== id));
        }
      } else {
        if(collectionName === 'gallery') setGalleryData(galleryData.filter(item => item.id !== id));
        if(collectionName === 'classes') setClassesData(classesData.filter(item => item.id !== id));
        if(collectionName === 'shows') setShowsData(showsData.filter(item => item.id !== id));
        if(collectionName === 'upcoming') setUpcomingData(upcomingData.filter(item => item.id !== id));
        if(collectionName === 'vlogs') setVlogsData(vlogsData.filter(item => item.id !== id));
      }
    }
  };

  const handleAddItem = async (collectionName: string, e: FormEvent) => {
    e.preventDefault();
    if (db && user && !isDemoMode) {
      try {
        await addDoc(collection(db, 'artifacts', 'natyaswara-web', 'public', 'data', collectionName), newItem);
      } catch(err) {
        const newItemWithId = { ...newItem, id: Date.now().toString() };
        if(collectionName === 'classes') setClassesData([...classesData, newItemWithId]);
        if(collectionName === 'shows') setShowsData([...showsData, newItemWithId]);
        if(collectionName === 'upcoming') setUpcomingData([...upcomingData, newItemWithId]);
        if(collectionName === 'vlogs') setVlogsData([...vlogsData, newItemWithId]);
      }
    } else {
      const newItemWithId = { ...newItem, id: Date.now().toString() };
      if(collectionName === 'classes') setClassesData([...classesData, newItemWithId]);
      if(collectionName === 'shows') setShowsData([...showsData, newItemWithId]);
      if(collectionName === 'upcoming') setUpcomingData([...upcomingData, newItemWithId]);
      if(collectionName === 'vlogs') setVlogsData([...vlogsData, newItemWithId]);
    }
    setNewItem({ title: '', desc: '', img: '', date: '', location: '', videoUrl: '', type: 'link' });
  };

  // --- EMAIL SUBMISSIONS ---
  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormStatus('sending');
    if (typeof window !== 'undefined' && (window as any).emailjs) {
        (window as any).emailjs.send("service_68hpsc9", "template_w8yeuxl", {
        to_name: "Admin", from_name: contactForm.name, from_email: contactForm.email, message: contactForm.message, type: "Contact Query"
        }).then(() => {
        setFormStatus('success'); setContactForm({ name: '', email: '', message: '' });
        setTimeout(() => setFormStatus('idle'), 3000);
        }, () => { setFormStatus('idle'); alert("Failed to send."); });
    } else {
        setTimeout(() => { setFormStatus('success'); setTimeout(() => setFormStatus('idle'), 3000); }, 1500);
    }
  };

  const handleModalSubmit = (e: FormEvent) => {
    e.preventDefault();
    setIsSubmittingModal(true);
    const requestType = activeModal === 'enroll' ? 'Enrollment' : 'Booking';
    
    if (typeof window !== 'undefined' && (window as any).emailjs) {
        (window as any).emailjs.send("service_68hpsc9", "template_w8yeuxl", {
        to_name: "Admin", from_name: modalForm.name, from_email: modalForm.email, phone: modalForm.phone, 
        subject: `${requestType}: ${selectedItem}`, message: `User is interested in: ${selectedItem}. Phone: ${modalForm.phone}`, type: requestType
        }).then(() => {
        alert("Request Submitted!"); setActiveModal(null); setModalForm({ name: '', email: '', phone: '' });
        }, () => alert("Failed to submit.")).finally(() => setIsSubmittingModal(false));
    } else {
        setTimeout(() => { alert("Request Submitted!"); setActiveModal(null); setIsSubmittingModal(false); }, 1500);
    }
  };

  const handleRegisterClick = (eventName: string) => {
    setSelectedItem(eventName);
    setActiveModal('register');
  };

  // Slider Logic
  const sliderRef = useRef<HTMLDivElement>(null);
  const scrollSlider = (dir: 'left' | 'right') => {
    if (sliderRef.current) {
      const amount = sliderRef.current.offsetWidth / 2;
      sliderRef.current.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen text-slate-200 font-sans selection:bg-violet-500/30">
      <Styles />

      {/* HEADER */}
      <header className={`fixed top-0 left-0 right-0 z-50 h-[80px] flex items-center transition-all duration-300 ${mobileMenuOpen ? 'bg-black' : 'bg-black/20 backdrop-blur-md border-b border-white/5'}`}>
        <div className="container flex justify-between items-center w-full">
          <div className="font-serif text-2xl font-bold tracking-wide text-white flex items-center gap-2">
             <img src="/img/logo2.png" alt="Natyaswara Logo" className="h-16 w-auto object-contain" />
          </div>
          <nav className="hidden md:flex items-center gap-8">
            {['Home', 'Classes', 'Shows', 'Gallery', 'About'].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="text-sm font-medium text-slate-300 hover:text-white relative group transition-colors tracking-wide">
                {item}<span className="absolute bottom-[-4px] left-0 w-0 h-[1px] bg-yellow-500 transition-all duration-300 group-hover:w-full"></span>
              </a>
            ))}
            <a href="#contact" className="text-sm font-bold text-yellow-500 hover:text-yellow-400 transition-colors border border-yellow-500/30 px-4 py-2 rounded-full hover:bg-yellow-500/10">Contact</a>
          </nav>
          <button className="md:hidden text-white p-2" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>{mobileMenuOpen ? <X /> : <Menu />}</button>
        </div>
      </header>

      {/* Mobile Menu */}
      <div className={`fixed inset-0 bg-slate-950 z-40 flex flex-col items-center justify-center gap-8 transition-transform duration-500 ${mobileMenuOpen ? 'translate-y-0' : '-translate-y-full'}`}>
        {['Home', 'Classes', 'Shows', 'Gallery', 'About', 'Contact'].map((item) => (
          <a key={item} href={`#${item.toLowerCase()}`} className="text-2xl font-serif text-white hover:text-yellow-500 transition-colors" onClick={() => setMobileMenuOpen(false)}>{item}</a>
        ))}
      </div>

      {/* HERO */}
      <section id="home" className="relative h-screen flex items-center justify-center text-center px-4 overflow-hidden">
        <HeroSlider />
        <div className="relative z-20 max-w-5xl pt-20">
          <AnimatedSection>
            <div className="inline-block mb-4 px-3 py-1 border border-white/20 rounded-full bg-white/5 backdrop-blur-sm text-xs tracking-[2px] uppercase text-yellow-500">Est. 2025</div>
            <h1 className="text-5xl md:text-8xl font-bold mb-8 tracking-wide uppercase drop-shadow-2xl leading-tight"><span className="text-gradient">Natyaswara</span> Foundation</h1>
            <p className="text-lg md:text-xl text-slate-300 mb-10 max-w-2xl mx-auto leading-relaxed font-light">Where classical dance roots are reborn through rhythm of research and explored through innovation.</p>
            <div className="flex flex-wrap justify-center gap-6">
              <a href="#classes" className="btn btn-primary">Explore Classes</a>
              <a href="#shows" className="btn btn-outline">View Shows</a>
            </div>
          </AnimatedSection>
        </div>
      </section>
      
      {/* UPCOMING SHOWS (New Section - ONLY VISIBLE IF DATA EXISTS) */}
      {upcomingData.length > 0 && (
        <section id="upcoming" className="section container">
          <AnimatedSection>
            <h2 className="section-title">Upcoming Shows</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {upcomingData.map((event, idx) => (
                <div key={event.id || idx} className="glass-card overflow-hidden flex flex-col md:flex-row group hover:bg-white/5 transition-all">
                  <div className="w-full md:w-2/5 h-64 md:h-auto relative overflow-hidden">
                     <div className="absolute top-0 left-0 bg-yellow-500 text-black font-bold px-3 py-1 z-10 text-xs uppercase tracking-wider">{event.date}</div>
                     <img src={event.img} alt={event.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  </div>
                  <div className="p-6 md:w-3/5 flex flex-col justify-center">
                    <h3 className="text-xl font-serif text-white mb-2">{event.title}</h3>
                    <div className="flex items-center gap-2 text-slate-400 text-xs mb-4">
                       <MapPin size={14} className="text-yellow-500"/> <span>{event.location}</span>
                    </div>
                    <p className="text-slate-400 text-sm mb-6 leading-relaxed line-clamp-3">{event.desc}</p>
                    <button onClick={() => handleRegisterClick(event.title)} className="btn btn-primary text-sm py-2 self-start flex items-center gap-2">
                       <Ticket size={16} /> Book Ticket
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </AnimatedSection>
        </section>
      )}

      {/* CLASSES */}
      <section id="classes" className="section container relative">
        <AnimatedSection>
          <div className="flex justify-between items-end mb-8">
            <h2 className="section-title !mb-0 !text-center w-full">Our Classes</h2>
            <div className="flex gap-4">
              <button onClick={() => scrollSlider('left')} className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors text-white"><ChevronLeft size={20} /></button>
              <button onClick={() => scrollSlider('right')} className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors text-white"><ChevronRight size={20} /></button>
            </div>
          </div>
          <div className="snap-carousel pb-8" ref={sliderRef}>
            {classesData.map((cls, idx) => (
              <article key={idx} className="snap-card glass-card flex flex-col h-full group min-w-[300px]">
                <div className="h-72 overflow-hidden relative">
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors z-10" />
                  <img src={cls.img} alt={cls.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                </div>
                <div className="p-8 flex flex-col flex-grow bg-gradient-to-b from-white/5 to-transparent">
                  <h3 className="text-2xl font-serif text-white mb-3">{cls.title}</h3>
                  <p className="text-slate-400 text-sm mb-8 flex-grow leading-relaxed">{cls.desc}</p>
                  <div className="pt-6 border-t border-white/10 text-center">
                    <button onClick={() => { setSelectedItem(cls.title); setActiveModal('enroll'); }} className="text-yellow-500 font-semibold hover:text-white transition-colors text-xs uppercase tracking-[2px]">inquire</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </AnimatedSection>
      </section>

      {/* PRODUCTIONS */}
      <section id="shows" className="section bg-slate-950 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
           <div className="absolute top-1/4 left-0 w-96 h-96 bg-violet-600 rounded-full blur-[150px]" />
           <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-yellow-600 rounded-full blur-[150px]" />
        </div>
        <div className="container relative z-10">
          <h2 className="section-title">Featured Productions</h2>
          <div className="flex flex-col gap-32 mt-20">
            {showsData.map((show, idx) => (
              <AnimatedSection key={idx} className={`flex flex-col ${idx % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} gap-16 items-center`}>
                <div className="w-full lg:w-1/2">
                  <div className="relative rounded-sm overflow-hidden shadow-2xl group aspect-[4/3]">
                    <div className="absolute inset-0 border border-white/10 z-20 pointer-events-none" />
                    <img src={show.img} alt={show.title} className="w-full h-full object-cover transform transition-transform duration-1000 group-hover:scale-105" />
                  </div>
                </div>
                <div className="w-full lg:w-1/2 text-left">
                  <div className="flex items-center gap-4 mb-6">
                    <span className="h-[1px] w-12 bg-yellow-500" />
                    <span className="text-yellow-500 text-sm tracking-[3px] uppercase">Production 0{idx + 1}</span>
                  </div>
                  <h3 className="text-4xl md:text-5xl font-serif text-white mb-6 leading-tight">{show.title}</h3>
                  <p className="text-slate-400 text-lg leading-relaxed font-light">{show.desc}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY PREVIEW */}
      <section id="gallery" className="section container">
        <AnimatedSection>
          <h2 className="section-title">Gallery</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 h-[600px] md:h-[500px]">
            {/* Display only first 4 images for preview */}
            {galleryData.slice(0, 4).map((img, idx) => (
              <div key={idx} className={`relative overflow-hidden rounded-2xl group cursor-pointer ${idx === 0 ? 'col-span-2 row-span-2' : idx === 3 ? 'col-span-2 row-span-1' : 'col-span-1 row-span-1'}`} onClick={() => setActiveModal('gallery')}>
                 <img src={img.img} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Gallery" />
                 <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                   <span className="text-white border border-white px-4 py-2 uppercase tracking-widest text-sm">View</span>
                 </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <button onClick={() => setActiveModal('gallery')} className="btn btn-outline">View Full Gallery</button>
          </div>
        </AnimatedSection>
      </section>
      
      {/* VLOGS SECTION (Dynamic) */}
      {vlogsData.length > 0 && (
        <section id="vlogs" className="section container">
          <AnimatedSection>
            <h2 className="section-title">Vlogs & Videos</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {vlogsData.map((vlog, idx) => (
                <div key={vlog.id || idx} className="glass-card group">
                  <div className="w-full h-56 bg-black relative overflow-hidden">
                    {vlog.type === 'link' && vlog.videoUrl.includes('youtube') ? (
                       // Simple YouTube Embed Handling
                       <iframe 
                         src={vlog.videoUrl.replace('watch?v=', 'embed/')} 
                         className="w-full h-full" 
                         frameBorder="0" 
                         allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                         allowFullScreen
                       ></iframe>
                    ) : vlog.type === 'local' ? (
                        // Local Video
                        <video controls className="w-full h-full object-cover">
                           <source src={vlog.videoUrl} type="video/mp4" />
                           Your browser does not support the video tag.
                        </video>
                    ) : (
                        // Fallback for other links or if type isn't set
                        <div className="w-full h-full flex items-center justify-center bg-slate-900">
                           <a href={vlog.videoUrl} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-2 text-yellow-500 hover:text-white">
                             <PlayCircle size={48} />
                             <span className="text-sm underline">Watch Video</span>
                           </a>
                        </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-bold text-white truncate">{vlog.title}</h3>
                  </div>
                </div>
              ))}
            </div>
          </AnimatedSection>
        </section>
      )}

      {/* ABOUT FOUNDERS */}
      <section id="about" className="section container">
        <AnimatedSection>
          <h2 className="section-title">The Founders</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto mt-12">
            <div className="glass-card p-10 text-center group hover:bg-white/5 transition-all duration-500">
              <div className="w-40 h-40 mx-auto mb-8 rounded-full p-1 border border-yellow-500/50 relative">
                <img src={IMAGES.founder1} alt="Rutuparna" className="w-full h-full rounded-full object-cover" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-white mb-2">Ms. Rutuparana Das Hota</h3>
              <span className="text-yellow-500 font-medium text-sm tracking-wider uppercase block">Founder & Artistic Director</span>
            </div>
            <div className="glass-card p-10 text-center group hover:bg-white/5 transition-all duration-500">
              <div className="w-40 h-40 mx-auto mb-8 rounded-full p-1 border border-violet-500/50 relative">
                <img src={IMAGES.founder2} alt="Ishika" className="w-full h-full rounded-full object-cover" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-white mb-2">Ms. Ishika Singh Rathore</h3>
              <span className="text-violet-400 font-medium text-sm tracking-wider uppercase block">Co-Founder & Choreographer</span>
            </div>
          </div>
          <div className="text-center mt-12">
            <button onClick={() => setActiveModal('founders')} className="text-slate-400 hover:text-white text-sm border-b border-slate-600 hover:border-white pb-1 transition-all">Read Our Story</button>
          </div>
        </AnimatedSection>
      </section>

      {/* CONTACT */}
      <section id="contact" className="section relative">
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/90 to-transparent pointer-events-none" />
        <div className="container relative z-10">
          <AnimatedSection>
            <h2 className="section-title">Get In Touch</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start mt-16">
              <div className="space-y-10 pt-8">
                 <div className="glass-card p-8 space-y-8 bg-gradient-to-br from-white/5 to-transparent border-white/5">
                    <div className="flex items-start gap-6"><div className="w-12 h-12 rounded-full bg-yellow-500/10 flex items-center justify-center text-yellow-500 shrink-0"><Phone size={20} /></div><div><h4 className="text-white font-semibold mb-1">Phone</h4><p className="text-slate-400 text-sm font-light">+91 96548 35698<br/>+91 99995 34946</p></div></div>
                    <div className="flex items-start gap-6"><div className="w-12 h-12 rounded-full bg-yellow-500/10 flex items-center justify-center text-yellow-500 shrink-0"><Mail size={20} /></div><div><h4 className="text-white font-semibold mb-1">Email</h4><p className="text-slate-400 text-sm font-light">Natyaswarafoundation@gmail.com</p></div></div>
                    <div className="flex items-start gap-6"><div className="w-12 h-12 rounded-full bg-yellow-500/10 flex items-center justify-center text-yellow-500 shrink-0"><MapPin size={20} /></div><div><h4 className="text-white font-semibold mb-1">Studio Location</h4><p className="text-slate-400 text-sm font-light">Indirapuram, Ghaziabad, Noida, Dilshad garden<br/>Uttar Pradesh, India</p></div></div>
                 </div>
              </div>
              <div className="w-full max-w-lg lg:ml-auto">
                <form onSubmit={handleContactSubmit} className="glass-card p-8 relative overflow-hidden">
                  <h3 className="text-2xl font-serif text-white mb-2">Send us a Message</h3>
                  <p className="text-slate-400 mb-8 font-light text-sm">We'd love to hear from you.</p>
                  {formStatus === 'success' ? (
                    <div className="h-[300px] flex flex-col items-center justify-center text-center animate-[fadeInUp_0.5s_ease-out]"><div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center text-green-500 mb-6"><CheckCircle size={40} /></div><h4 className="text-2xl font-bold text-white mb-2">Message Sent!</h4></div>
                  ) : (
                    <div className={`transition-opacity duration-300 ${formStatus === 'sending' ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                      <FloatingInput label="Your Name" name="name" value={contactForm.name} onChange={(e) => setContactForm({...contactForm, name: e.target.value})} />
                      <FloatingInput label="Email Address" type="email" name="email" value={contactForm.email} onChange={(e) => setContactForm({...contactForm, email: e.target.value})} />
                      <FloatingInput label="Message" name="message" isTextArea value={contactForm.message} onChange={(e) => setContactForm({...contactForm, message: e.target.value})} />
                      <button type="submit" className="btn btn-primary w-full mt-4 flex items-center justify-center gap-2">{formStatus === 'sending' ? <><Loader2 className="animate-spin" size={18} /> Sending</> : <><Send size={18} /> Send Message</>}</button>
                    </div>
                  )}
                </form>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-black border-t border-white/10 pt-20 pb-8 mt-0">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="md:col-span-2">
              <div className="font-serif text-2xl font-bold tracking-wide text-white flex items-center gap-2 mb-6"><img src="/img/logo2.png" alt="Natyaswara Logo" className="h-16 w-auto object-contain" /></div>
              <p className="text-slate-500 text-sm leading-relaxed max-w-sm">Embrace the rhythm, elegance, and soul of classical & contemporary dance.</p>
            </div>
            <div>
              <h4 className="text-white text-lg mb-6 font-serif">Quick Links</h4>
              <ul className="space-y-3 text-slate-500 text-sm"><li><a href="#classes">Classes</a></li><li><a href="#shows">Shows</a></li><li><a href="#gallery">Gallery</a></li><li><a href="#contact">Contact</a></li></ul>
            </div>
            <div>
              <h4 className="text-white text-lg mb-6 font-serif">Connect</h4>
              <div className="flex gap-4 mb-6"><a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:text-white hover:bg-yellow-600"><Instagram size={18} /></a><a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:text-white hover:bg-blue-600"><Facebook size={18} /></a></div>
            </div>
          </div>
          <div className="flex justify-between items-center border-t border-white/5 pt-8 text-slate-700 text-xs uppercase tracking-widest">
            <div>&copy; 2025 Natyaswara Foundation.</div>
            <button onClick={() => setActiveModal('adminLogin')} className="flex items-center gap-2 hover:text-yellow-500 transition-colors"><Lock size={12} /> Admin Login</button>
          </div>
        </div>
      </footer>

      {/* --- MODALS --- */}

      {/* Admin Login Modal */}
      <Modal isOpen={activeModal === 'adminLogin'} onClose={() => setActiveModal(null)} title="Admin Access">
        <form onSubmit={handleAdminLogin} className="space-y-4">
          <FloatingInput label="Passcode" type="password" name="pass" value={adminPass} onChange={(e) => setAdminPass(e.target.value)} />
          <button type="submit" className="btn btn-primary w-full">Enter Dashboard</button>
        </form>
      </Modal>

      {/* Admin Dashboard Modal */}
      <Modal isOpen={activeModal === 'admin'} onClose={() => setActiveModal(null)} title="Admin Dashboard">
        {isDemoMode && (
          <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded text-yellow-200 text-xs flex items-center gap-2">
            <AlertTriangle size={16} />
            <span><strong>Demo Mode:</strong> Changes are temporary and will be lost on refresh. Add Firebase keys to save permanently.</span>
          </div>
        )}
        <div className="flex gap-4 mb-6 border-b border-white/10 overflow-x-auto">
          {['gallery', 'classes', 'shows', 'upcoming', 'vlogs'].map(tab => (
            <button key={tab} onClick={() => setActiveAdminTab(tab as any)} className={`admin-tab capitalize ${activeAdminTab === tab ? 'active' : ''}`}>{tab}</button>
          ))}
        </div>

        {/* GALLERY MANAGER */}
        {activeAdminTab === 'gallery' && (
          <div className="space-y-6">
            <form onSubmit={handleAddGallery} className="bg-white/5 p-6 rounded-xl border border-white/10">
              <h4 className="text-lg text-white mb-4 font-semibold">Add New Image</h4>
              <div className="flex gap-4 items-end">
                <div className="flex-grow"><FloatingInput label="Image URL (e.g., /img/5.JPG or https://...)" name="img" value={newImgUrl} onChange={(e) => setNewImgUrl(e.target.value)} /></div>
                <button type="submit" className="btn btn-primary mb-6"><Plus size={18} /></button>
              </div>
            </form>
            <div className="grid grid-cols-4 gap-4">
              {galleryData.map((item) => (
                <div key={item.id} className="relative group aspect-square">
                  <img src={item.img} className="w-full h-full object-cover rounded-lg" alt="Gallery" />
                  <button onClick={() => handleDelete('gallery', item.id)} className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700"><Trash2 size={16}/></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CLASS MANAGER */}
        {activeAdminTab === 'classes' && (
          <div className="space-y-6">
            <form onSubmit={(e) => handleAddItem('classes', e)} className="bg-white/5 p-6 rounded-xl border border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2"><h4 className="text-lg text-white mb-2 font-semibold">Add New Class</h4></div>
              <FloatingInput label="Class Title" name="title" value={newItem.title} onChange={(e) => setNewItem({...newItem, title: e.target.value})} />
              <FloatingInput label="Image URL" name="img" value={newItem.img} onChange={(e) => setNewItem({...newItem, img: e.target.value})} />
              <div className="md:col-span-2"><FloatingInput label="Description" name="desc" isTextArea value={newItem.desc} onChange={(e) => setNewItem({...newItem, desc: e.target.value})} /></div>
              <div className="md:col-span-2"><button type="submit" className="btn btn-primary w-full">Add Class</button></div>
            </form>
            <div className="space-y-2">
              {classesData.map((item) => (
                <div key={item.id} className="item-row justify-between">
                  <div className="flex items-center gap-4">
                    <img src={item.img} className="item-img" alt={item.title} />
                    <div><h5 className="text-white font-bold">{item.title}</h5><p className="text-xs text-slate-400 truncate max-w-xs">{item.desc}</p></div>
                  </div>
                  <button onClick={() => handleDelete('classes', item.id)} className="text-red-500 hover:text-red-400 p-2"><Trash2 size={18}/></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SHOW MANAGER */}
        {activeAdminTab === 'shows' && (
          <div className="space-y-6">
            <form onSubmit={(e) => handleAddItem('shows', e)} className="bg-white/5 p-6 rounded-xl border border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2"><h4 className="text-lg text-white mb-2 font-semibold">Add New Show</h4></div>
              <FloatingInput label="Show Title" name="title" value={newItem.title} onChange={(e) => setNewItem({...newItem, title: e.target.value})} />
              <FloatingInput label="Image URL" name="img" value={newItem.img} onChange={(e) => setNewItem({...newItem, img: e.target.value})} />
              <div className="md:col-span-2"><FloatingInput label="Description" name="desc" isTextArea value={newItem.desc} onChange={(e) => setNewItem({...newItem, desc: e.target.value})} /></div>
              <div className="md:col-span-2"><button type="submit" className="btn btn-primary w-full">Add Show</button></div>
            </form>
            <div className="space-y-2">
              {showsData.map((item) => (
                <div key={item.id} className="item-row justify-between">
                  <div className="flex items-center gap-4">
                    <img src={item.img} className="item-img" alt={item.title} />
                    <div><h5 className="text-white font-bold">{item.title}</h5><p className="text-xs text-slate-400 truncate max-w-xs">{item.desc}</p></div>
                  </div>
                  <button onClick={() => handleDelete('shows', item.id)} className="text-red-500 hover:text-red-400 p-2"><Trash2 size={18}/></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* UPCOMING MANAGER (New Tab) */}
        {activeAdminTab === 'upcoming' && (
          <div className="space-y-6">
            <form onSubmit={(e) => handleAddItem('upcoming', e)} className="bg-white/5 p-6 rounded-xl border border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2"><h4 className="text-lg text-white mb-2 font-semibold">Add Upcoming Event</h4></div>
              <FloatingInput label="Event Title" name="title" value={newItem.title} onChange={(e) => setNewItem({...newItem, title: e.target.value})} />
              <FloatingInput label="Image URL" name="img" value={newItem.img} onChange={(e) => setNewItem({...newItem, img: e.target.value})} />
              <FloatingInput label="Date (e.g. Oct 15, 2025)" name="date" value={newItem.date} onChange={(e) => setNewItem({...newItem, date: e.target.value})} />
              <FloatingInput label="Location" name="location" value={newItem.location} onChange={(e) => setNewItem({...newItem, location: e.target.value})} />
              <div className="md:col-span-2"><FloatingInput label="Description" name="desc" isTextArea value={newItem.desc} onChange={(e) => setNewItem({...newItem, desc: e.target.value})} /></div>
              <div className="md:col-span-2"><button type="submit" className="btn btn-primary w-full">Add Event</button></div>
            </form>
            <div className="space-y-2">
              {upcomingData.map((item) => (
                <div key={item.id} className="item-row justify-between">
                  <div className="flex items-center gap-4">
                    <img src={item.img} className="item-img" alt={item.title} />
                    <div>
                       <h5 className="text-white font-bold">{item.title}</h5>
                       <p className="text-xs text-yellow-500">{item.date} | {item.location}</p>
                    </div>
                  </div>
                  <button onClick={() => handleDelete('upcoming', item.id)} className="text-red-500 hover:text-red-400 p-2"><Trash2 size={18}/></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VLOGS MANAGER (New Tab) */}
        {activeAdminTab === 'vlogs' && (
          <div className="space-y-6">
            <form onSubmit={(e) => handleAddItem('vlogs', e)} className="bg-white/5 p-6 rounded-xl border border-white/10 grid grid-cols-1 gap-4">
              <div><h4 className="text-lg text-white mb-2 font-semibold">Add New Vlog</h4></div>
              <FloatingInput label="Video Title" name="title" value={newItem.title} onChange={(e) => setNewItem({...newItem, title: e.target.value})} />
              
              <div className="flex gap-2 mb-4">
                <button type="button" onClick={() => setNewItem({...newItem, type: 'link'})} className={`flex-1 py-2 rounded text-sm ${newItem.type === 'link' ? 'bg-yellow-500 text-black' : 'bg-white/10 text-white'}`}>YouTube Link</button>
                <button type="button" onClick={() => setNewItem({...newItem, type: 'local'})} className={`flex-1 py-2 rounded text-sm ${newItem.type === 'local' ? 'bg-yellow-500 text-black' : 'bg-white/10 text-white'}`}>Local File Path</button>
              </div>

              <FloatingInput 
                 label={newItem.type === 'link' ? "YouTube URL (e.g. https://youtu.be/...)" : "Local Path (e.g. /videos/myvlog.mp4)"} 
                 name="videoUrl" 
                 value={newItem.videoUrl} 
                 onChange={(e) => setNewItem({...newItem, videoUrl: e.target.value})} 
              />
              
              <button type="submit" className="btn btn-primary w-full">Add Vlog</button>
            </form>

            <div className="space-y-2">
              {vlogsData.map((item) => (
                <div key={item.id} className="item-row justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-800 rounded flex items-center justify-center text-yellow-500"><Video size={20} /></div>
                    <div>
                       <h5 className="text-white font-bold">{item.title}</h5>
                       <p className="text-xs text-slate-400 max-w-xs truncate">{item.videoUrl}</p>
                    </div>
                  </div>
                  <button onClick={() => handleDelete('vlogs', item.id)} className="text-red-500 hover:text-red-400 p-2"><Trash2 size={18}/></button>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* Enroll Modal */}
      <Modal isOpen={activeModal === 'enroll'} onClose={() => setActiveModal(null)} title="Enroll Now">
        <form onSubmit={handleModalSubmit}>
          <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-yellow-200 text-sm flex items-center gap-3"><span className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"/>Inquiring for: <strong className="tracking-wide">{selectedItem}</strong></div>
          <FloatingInput label="Student Name" name="name" value={modalForm.name} onChange={(e) => setModalForm({...modalForm, name: e.target.value})} />
          <FloatingInput label="Email Address" type="email" name="email" value={modalForm.email} onChange={(e) => setModalForm({...modalForm, email: e.target.value})} />
          <FloatingInput label="Phone Number" name="phone" value={modalForm.phone} onChange={(e) => setModalForm({...modalForm, phone: e.target.value})} />
          <button type="submit" className="btn btn-primary w-full mt-6 flex items-center justify-center gap-2">{isSubmittingModal ? <><Loader2 className="animate-spin" size={18} /> Sending</> : <>Submit Application <ChevronRight size={18} /></>}</button>
        </form>
      </Modal>

      {/* Register Modal */}
      <Modal isOpen={activeModal === 'register'} onClose={() => setActiveModal(null)} title="Book Tickets">
        <form onSubmit={handleModalSubmit}>
          <div className="mb-6 p-4 bg-violet-500/10 border border-violet-500/20 rounded-lg text-violet-200 text-sm flex items-center gap-3"><span className="w-2 h-2 bg-violet-500 rounded-full animate-pulse"/>Booking for: <strong className="tracking-wide">{selectedItem}</strong></div>
          <FloatingInput label="Full Name" name="name" value={modalForm.name} onChange={(e) => setModalForm({...modalForm, name: e.target.value})} />
          <FloatingInput label="Email Address" type="email" name="email" value={modalForm.email} onChange={(e) => setModalForm({...modalForm, email: e.target.value})} />
          <FloatingInput label="Phone Number" name="phone" value={modalForm.phone} onChange={(e) => setModalForm({...modalForm, phone: e.target.value})} />
          <button type="submit" className="btn btn-primary w-full mt-6 flex items-center justify-center gap-2">{isSubmittingModal ? <><Loader2 className="animate-spin" size={18} /> Processing</> : <>Proceed to Pay <Ticket size={18} /></>}</button>
        </form>
      </Modal>

      {/* Founders Modal */}
      <Modal isOpen={activeModal === 'founders'} onClose={() => setActiveModal(null)} title="Our Story">
        <div className="text-slate-300 space-y-6 leading-relaxed font-light">
          <p><strong className="text-white font-serif text-lg">Founded in 2025</strong> by Ms. Rutuparna Das Hota and Ms. Ishika Singh Rathore, the Natyaswara Foundation stands as a beacon of artistic excellence dedicated to preserving India’s classical dance heritage.</p>
          <p>Both celebrated names in the field of classical dance, Rutuparna and Ishika envision Natyaswara as a space where tradition meets creativity—where ancient aesthetics evolve through new interpretations.</p>
          <p>From intimate studio sessions to grand stage productions, Natyaswara is more than an institution; it is a vibrant community of artists, thinkers, and dreamers, bound together by a shared devotion to the rhythm of life.</p>
        </div>
      </Modal>

      {/* Gallery Modal */}
      <Modal isOpen={activeModal === 'gallery'} onClose={() => setActiveModal(null)} title="Full Gallery">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {galleryData.map((item, i) => (
            <div key={item.id || i} className="relative overflow-hidden rounded-lg group cursor-pointer aspect-square">
              <img src={item.img} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt={`Gallery ${i + 1}`} />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <span className="text-white font-light tracking-widest text-xs border border-white px-3 py-1">VIEW</span>
              </div>
            </div>
          ))}
        </div>
      </Modal>

    </div>
  );
}