import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CalendarDays, ChevronDown, Compass, Heart, MapPin, Menu, Search, SlidersHorizontal, Sparkles, Star, Users, X } from 'lucide-react';

const stays = [
  { id: 1, name: 'The Aster House', place: 'Amalfi Coast, Italy', price: 420, rating: '4.98', reviews: 128, tag: 'Exceptional design', image: 'photo-1533105079780-92b9be482077' },
  { id: 2, name: 'Serein Desert Lodge', place: 'Marrakech, Morocco', price: 285, rating: '4.96', reviews: 94, tag: 'Quiet luxury', image: 'photo-1518005020951-eccb494ad742' },
  { id: 3, name: 'Casa Nalu', place: 'Uluwatu, Bali', price: 360, rating: '4.95', reviews: 216, tag: 'Ocean retreat', image: 'photo-1571896349842-33c89424de2d' },
  { id: 4, name: 'The Rowan', place: 'Kyoto, Japan', price: 310, rating: '4.93', reviews: 76, tag: 'Cultural escape', image: 'photo-1493976040374-85c8e12f0c0e' },
  { id: 5, name: 'Maison Solène', place: 'Provence, France', price: 245, rating: '4.91', reviews: 163, tag: 'Countryside calm', image: 'photo-1494526585095-c41746248156' },
  { id: 6, name: 'Northlight Retreat', place: 'Reykjavík, Iceland', price: 390, rating: '4.97', reviews: 82, tag: 'Nature immersed', image: 'photo-1470770841072-f978cf4d019e' }
];
const imageUrl = (id, w=1000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`;

function App() {
  const [destination, setDestination] = useState('');
  const [dates, setDates] = useState('12–17 Jan 2027');
  const [guests, setGuests] = useState('2 guests · 1 room');
  const [saved, setSaved] = useState([]);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('For you');
  const [budgetOnly, setBudgetOnly] = useState(false);
  const [toast, setToast] = useState('');
  const filtered = useMemo(() => stays.filter(s => {
    const matchesDestination = !destination || (s.place + s.name).toLowerCase().includes(destination.toLowerCase());
    const matchesTab = activeTab === 'For you'
      || (activeTab === 'Coastal escapes' && /coast|ulu watu|bali|ocean/i.test(s.place + ' ' + s.tag))
      || (activeTab === 'Design-led' && /design|cultural/i.test(s.tag))
      || (activeTab === 'Under the radar' && /quiet|countryside|nature/i.test(s.tag));
    return matchesDestination && matchesTab && (!budgetOnly || s.price < 350);
  }), [destination, activeTab, budgetOnly]);
  const toggleSaved = id => setSaved(v => v.includes(id) ? v.filter(x => x !== id) : [...v, id]);
  const runSearch = () => { setSearchOpen(false); setToast(destination ? `Showing stays matching “${destination}”` : 'Explore all extraordinary stays'); setTimeout(() => setToast(''), 2800); };

  return <div className="app-shell">
    <header className="topbar">
      <a className="wordmark" href="#" aria-label="Horizon from VENUS"><span className="brand-mark">H</span><span className="brand-lockup"><span className="brand-name">horizon</span><span className="brand-signature">from VENUS</span></span></a>
      <nav className={mobileMenu ? 'main-nav open' : 'main-nav'}>
        <a className="nav-active" href="#discover">Discover</a><a href="#collections">Collections</a><a href="#about">Our philosophy</a>
      </nav>
      <div className="header-actions"><button className="currency">USD <ChevronDown size={14}/></button><button className="sign-in">Sign in</button><button className="menu-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu ? <X/> : <Menu/>}</button></div>
    </header>

    <main>
      <section className="hero" id="discover">
        <div className="hero-image" />
        <div className="hero-shade" />
        <div className="hero-content">
          <div className="eyebrow light"><span /> THE ART OF GETTING AWAY</div>
          <h1>Some places<br/>stay with you<span>.</span></h1>
          <p>Thoughtfully chosen stays for the journeys<br className="desktop-break"/> that become part of your story.</p>
          <a className="hero-link" href="#stays">Find your somewhere <ArrowRight size={17}/></a>
        </div>
        <div className="hero-note"><span>01 / 04</span><i/> A slower kind of travel</div>
      </section>

      <section className="search-wrap" aria-label="Find a stay">
        <div className="search-panel">
          <label className="search-field destination-field"><span className="field-icon"><MapPin size={18}/></span><span className="field-copy"><small>WHERE TO?</small><input value={destination} onChange={e=>setDestination(e.target.value)} placeholder="Explore destinations"/></span></label>
          <label className="search-field"><span className="field-icon"><CalendarDays size={18}/></span><span className="field-copy"><small>WHEN</small><input value={dates} onChange={e=>setDates(e.target.value)} aria-label="Travel dates"/></span></label>
          <label className="search-field"><span className="field-icon"><Users size={18}/></span><span className="field-copy"><small>WHO</small><select value={guests} onChange={e=>setGuests(e.target.value)} aria-label="Guests"><option>2 guests · 1 room</option><option>1 guest · 1 room</option><option>3 guests · 1 room</option><option>4 guests · 2 rooms</option><option>Family · 2 rooms</option></select></span></label>
          <button className="search-button" onClick={runSearch}><Search size={18}/><span>Search stays</span></button>
        </div>
      </section>

      <section className="intro-section" id="collections">
        <div><div className="eyebrow"><span/> A WORLD OF POSSIBILITY</div><h2>Go beyond the<br/><em>usual getaway.</em></h2></div>
        <div className="intro-aside"><p>From tucked-away hideaways to architectural icons, discover places with a point of view — and people who make you feel at home.</p><a href="#stays">Explore our world <ArrowRight size={16}/></a></div>
      </section>

      <section className="stays-section" id="stays">
        <div className="section-heading"><div><div className="eyebrow"><span/> THE HORIZON EDIT</div><h2>Stays worth <em>the journey.</em></h2></div><a className="view-all" href="#stays">View all stays <ArrowRight size={16}/></a></div>
        <div className="stay-toolbar"><div className="tabs">{['For you','Coastal escapes','Design-led','Under the radar'].map(t=><button key={t} className={activeTab===t?'tab active':'tab'} onClick={()=>setActiveTab(t)}>{t}</button>)}</div><button className={budgetOnly ? "filter-button filter-active" : "filter-button"} onClick={() => setBudgetOnly(v => !v)} aria-pressed={budgetOnly}><SlidersHorizontal size={15}/>{budgetOnly ? "Under $350 · On" : "Under $350"}</button></div>
        <div className="stay-grid">{filtered.map((stay,i)=><motion.article className="stay-card" key={stay.id} initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{duration:.45,delay:i*.06}}>
          <div className="stay-photo"><img src={imageUrl(stay.image)} alt={stay.name}/><span className="stay-tag">{stay.tag}</span><button className={saved.includes(stay.id)?'save-button saved':'save-button'} onClick={()=>toggleSaved(stay.id)} aria-label={saved.includes(stay.id)?'Remove from saved':'Save stay'}><Heart size={18} fill={saved.includes(stay.id)?'currentColor':'none'}/></button></div>
          <div className="stay-meta"><div><h3>{stay.name}</h3><p><MapPin size={13}/>{stay.place}</p></div><div className="rating"><Star size={13} fill="currentColor"/>{stay.rating} <span>({stay.reviews})</span></div></div>
          <div className="stay-price"><strong>${stay.price.toLocaleString('en-US')}</strong> <span>/ night · before taxes</span></div>
        </motion.article>)}</div>
        {filtered.length===0 && <div className="empty-state"><Compass size={26}/><h3>No stays found just yet</h3><p>Try another destination or explore all of our curated stays.</p><button onClick={()=>setDestination('')}>Clear search</button></div>}
        <div className="center-cta"><button onClick={()=>setToast('More curated stays are coming soon.')}>Discover more stays <ArrowRight size={16}/></button></div>
      </section>

      <section className="manifesto" id="about"><div className="manifesto-image"><img src={imageUrl('photo-1449158743715-0a90ebb6d2d8',1200)} alt="Quiet architectural retreat surrounded by nature"/></div><div className="manifesto-copy"><div className="eyebrow light"><span/> A DIFFERENT WAY TO TRAVEL</div><h2>Not more places.<br/><em>More meaning.</em></h2><p>We believe the right place can change the way you see the world. So we look beyond the obvious, seeking out considered design, genuine hospitality and a sense of place you can feel.</p><a href="#stays">The Horizon approach <ArrowRight size={16}/></a></div></section>

      <section className="newsletter"><Sparkles size={19}/><div><h2>A little inspiration, now and then.</h2><p>Thoughtful destinations and remarkable stays, delivered occasionally.</p></div><form onSubmit={e=>{e.preventDefault();setToast('Thank you — you are on the list.');setTimeout(()=>setToast(''),2800)}}><input type="email" required placeholder="Your email address" aria-label="Email address"/><button type="submit">Join us <ArrowRight size={15}/></button></form></section>
    </main>
    <footer><a className="wordmark footer-brand" href="#" aria-label="Horizon from VENUS"><span className="brand-mark">H</span><span className="brand-lockup"><span className="brand-name">horizon</span><span className="brand-signature">from VENUS</span></span></a><span>Extraordinary stays, thoughtfully found.</span><div><a href="#about">About</a><a href="#stays">Explore</a><a href="mailto:hello@horizon.example">Contact</a></div><small>© 2027 Horizon from VENUS. Concept experience.</small></footer>
    {toast && <div className="toast">{toast}</div>}
  </div>;
}
export default App;