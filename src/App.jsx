import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Country, State, City } from 'country-state-city';
import worldCountries from 'world-countries';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CalendarDays, Check, Compass, Heart, MapPin, Menu, Search, SlidersHorizontal, Sparkles, Star, Users, X, Wifi, Coffee, Waves, Car, ShieldCheck, BedDouble, ExternalLink, UserRound } from 'lucide-react';
import AccountModal from './components/AccountModal';
import { supabase } from './lib/supabase';
import { addDays, calculateStayPrice, convertCurrencyFromUSD, createBookingReference, formatCurrency, formatStayDate, getBookingStatusLabel, getNightCount, toLocalISODate, validateStayDates } from './lib/booking';

const stays = [
  { id: 1, name: 'The Aster House', place: 'Amalfi Coast, Italy', price: 420, rating: '4.98', reviews: 128, tag: 'Exceptional design', image: 'photo-1533105079780-92b9be482077', description: 'A quiet hillside retreat above the Mediterranean, where sunlit terraces, thoughtful interiors and the rhythm of the coast shape every stay.', images: ['photo-1533105079780-92b9be482077','photo-1511818966892-d7d671e672a2','photo-1600607687939-ce8a6c25118c'], amenities: ['Sea-view terrace','Outdoor pool','Breakfast included','Complimentary Wi-Fi','Airport transfer'], rooms: [{name:'Classic sea-view room',detail:'King bed · 28 m² · Balcony',price:420},{name:'Terrace suite',detail:'King bed · 46 m² · Private terrace',price:560}] },
  { id: 2, name: 'Serein Desert Lodge', place: 'Marrakech, Morocco', price: 285, rating: '4.96', reviews: 94, tag: 'Quiet luxury', image: 'photo-1518005020951-eccb494ad742', description: 'An intimate desert-edge sanctuary balancing crafted architecture, warm hospitality and restorative stillness.', images: ['photo-1518005020951-eccb494ad742','photo-1600607687920-4e2a09cf159d','photo-1600210492486-724fe5c67fb0'], amenities: ['Garden courtyard','Spa access','Breakfast included','Complimentary Wi-Fi','On-site dining'], rooms: [{name:'Garden room',detail:'Queen bed · 25 m² · Garden view',price:285},{name:'Desert suite',detail:'King bed · 42 m² · Private patio',price:390}] },
  { id: 3, name: 'Casa Nalu', place: 'Uluwatu, Bali, Indonesia', price: 360, rating: '4.95', reviews: 216, tag: 'Ocean retreat', image: 'photo-1571896349842-33c89424de2d', description: 'A coastal hideaway made for long afternoons, open horizons and the easy beauty of island living.', images: ['photo-1571896349842-33c89424de2d','photo-1576013551627-0cc20b96c2a7','photo-1600607687939-ce8a6c25118c'], amenities: ['Infinity pool','Ocean-view deck','Breakfast included','Complimentary Wi-Fi','Yoga sessions'], rooms: [{name:'Ocean room',detail:'King bed · 30 m² · Ocean view',price:360},{name:'Nalu villa',detail:'King bed · 58 m² · Private plunge pool',price:520}] },
  { id: 4, name: 'The Rowan', place: 'Kyoto, Japan', price: 310, rating: '4.93', reviews: 76, tag: 'Cultural escape', image: 'photo-1493976040374-85c8e12f0c0e', description: 'A considered base for discovering Kyoto, pairing quiet contemporary rooms with a deep respect for local craft.', images: ['photo-1493976040374-85c8e12f0c0e','photo-1600210492486-724fe5c67fb0','photo-1600607687920-4e2a09cf159d'], amenities: ['Japanese garden','Tea lounge','Complimentary Wi-Fi','Breakfast available','Local experiences'], rooms: [{name:'Courtyard room',detail:'Queen bed · 26 m² · Garden view',price:310},{name:'Heritage suite',detail:'King bed · 44 m² · Lounge area',price:440}] },
  { id: 5, name: 'Maison Solène', place: 'Provence, France', price: 245, rating: '4.91', reviews: 163, tag: 'Countryside calm', image: 'photo-1494526585095-c41746248156', description: 'A relaxed country house surrounded by the landscapes, markets and slow pleasures of Provence.', images: ['photo-1494526585095-c41746248156','photo-1600607687939-ce8a6c25118c','photo-1600607687920-4e2a09cf159d'], amenities: ['Country garden','Seasonal breakfast','Complimentary Wi-Fi','Bicycle hire','Pool'], rooms: [{name:'Classic country room',detail:'Queen bed · 24 m² · Garden view',price:245},{name:'Lavender suite',detail:'King bed · 40 m² · Sitting area',price:335}] },
  { id: 6, name: 'Northlight Retreat', place: 'Reykjavík, Iceland', price: 390, rating: '4.97', reviews: 82, tag: 'Nature immersed', image: 'photo-1470770841072-f978cf4d019e', description: 'A design-led refuge for wide skies, dramatic landscapes and the restorative quiet of the Icelandic outdoors.', images: ['photo-1470770841072-f978cf4d019e','photo-1518837695005-2083093ee35b','photo-1600607687939-ce8a6c25118c'], amenities: ['Landscape views','Hot tub','Breakfast included','Complimentary Wi-Fi','Guided excursions'], rooms: [{name:'Northern light room',detail:'King bed · 29 m² · Mountain view',price:390},{name:'Panorama suite',detail:'King bed · 48 m² · Private hot tub',price:540}] }
];
const imageUrl = (id, w=1000) => id?.startsWith('http') ? id : `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`;
const money = (n, currency='USD', rates={USD:1}) => { const converted = convertCurrencyFromUSD(n, currency, rates); return formatCurrency(converted.amount, converted.currency); };
const CONTINENTS = ['Africa','Asia','Europe','North America','South America','Oceania','Antarctica'];
const CURRENCY_OPTIONS = ['USD','UGX','EUR','GBP','KES','TZS','RWF','ZAR','NGN','GHS','ETB','EGP','MAD','XOF','XAF','CAD','AUD','NZD','CHF','JPY','CNY','INR','AED','SAR','TRY','BRL'];

function App({ initialView = 'discover' }) {
  const navigate = useNavigate();
  const [destination, setDestination] = useState('');
  const [locationOpen, setLocationOpen] = useState(false);
  const [continent, setContinent] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [regionCode, setRegionCode] = useState('');
  const [cityName, setCityName] = useState('');
  const [locality, setLocality] = useState('');
  const countryRegions = useMemo(() => {
    const regionByCode = new Map(worldCountries.map(item => [item.cca2, item.region]));
    return Country.getAllCountries()
      .map(country => { const world = worldCountries.find(item => item.cca2 === country.isoCode); const region = regionByCode.get(country.isoCode) || ''; const continentName = region === 'Americas' ? (world?.subregion === 'South America' ? 'South America' : 'North America') : region; return { ...country, continent: continentName }; })
      .filter(country => !continent || country.continent === continent)
      .sort((a,b) => a.name.localeCompare(b.name));
  }, [continent]);
  const selectedCountry = useMemo(() => Country.getCountryByCode(countryCode), [countryCode]);
  const availableRegions = useMemo(() => countryCode ? State.getStatesOfCountry(countryCode) : [], [countryCode]);
  const availableCities = useMemo(() => {
    if (!countryCode) return [];
    const cities = regionCode
      ? City.getCitiesOfState(countryCode, regionCode)
      : City.getCitiesOfCountry(countryCode);
    return [...new Map(cities.map(city => [city.name, city])).values()].sort((a,b) => a.name.localeCompare(b.name));
  }, [countryCode, regionCode]);
  const today = toLocalISODate();
  const [dates, setDates] = useState(() => addDays(toLocalISODate(), 14));
  const [checkOut, setCheckOut] = useState(() => addDays(toLocalISODate(), 19));
  const [currency, setCurrency] = useState(() => { try { return localStorage.getItem('horizon-currency') || 'USD'; } catch { return 'USD'; } });
  const [exchangeRates, setExchangeRates] = useState({ USD: 1 });
  const [ratesReady, setRatesReady] = useState(false);
  const [rateUpdated, setRateUpdated] = useState('');
  const [sortOrder, setSortOrder] = useState('recommended');
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [interestEmail, setInterestEmail] = useState('');
  const [interestConsent, setInterestConsent] = useState(false);
  const [interestSubmitting, setInterestSubmitting] = useState(false);
  const [guests, setGuests] = useState('2');
  const [saved, setSaved] = useState(() => { try { return JSON.parse(localStorage.getItem('horizon-saved') || '[]'); } catch { return []; } });
  const [trips, setTrips] = useState(() => { try { return JSON.parse(localStorage.getItem('horizon-trips') || '[]'); } catch { return []; } });
  const [authUser, setAuthUser] = useState(null);
  const [accountDataLoading, setAccountDataLoading] = useState(false);
  const [showTrips, setShowTrips] = useState(initialView === 'trips');
  const [showSaved, setShowSaved] = useState(initialView === 'saved');
  const [showAccount, setShowAccount] = useState(false);
  useEffect(() => {
    if (!authUser) {
      try { localStorage.setItem('horizon-saved', JSON.stringify(saved)); } catch {}
    }
  }, [saved, authUser]);
  useEffect(() => {
    if (!authUser) {
      try { localStorage.setItem('horizon-trips', JSON.stringify(trips)); } catch {}
    }
  }, [trips, authUser]);

  useEffect(() => {
    let active = true;
    let cached = null;
    try {
      cached = JSON.parse(localStorage.getItem('horizon-fx-rates') || 'null');
      if (cached?.rates && cached.rates.USD === 1) {
        setExchangeRates(cached.rates);
        setRateUpdated(cached.updatedAt || '');
        setRatesReady(true);
      }
    } catch {}
    const refreshRates = async () => {
      try {
        const response = await fetch('https://open.er-api.com/v6/latest/USD', { headers: { Accept: 'application/json' } });
        if (!response.ok) throw new Error('Exchange-rate service unavailable');
        const payload = await response.json();
        if (payload.result !== 'success' || !payload.rates?.UGX) throw new Error('Exchange-rate response was incomplete');
        if (!active) return;
        setExchangeRates(payload.rates);
        setRateUpdated(payload.time_last_update_utc || '');
        setRatesReady(true);
        try {
          localStorage.setItem('horizon-fx-rates', JSON.stringify({ rates: payload.rates, updatedAt: payload.time_last_update_utc || '', expiresAt: (payload.time_next_update_unix || 0) * 1000 }));
        } catch {}
      } catch {
        if (active) {
          setExchangeRates(cached?.rates || { USD: 1 });
          setRateUpdated(cached?.updatedAt || '');
          setRatesReady(true);
        }
      }
    };
    if (!(cached?.rates && Number(cached.expiresAt) > Date.now())) refreshRates();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    try { localStorage.setItem('horizon-currency', currency); } catch {}
  }, [currency]);

  useEffect(() => {
    if (!lightboxImage) return undefined;
    const closeOnEscape = event => { if (event.key === 'Escape') setLightboxImage(null); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [lightboxImage]);

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    const loadAccountData = async user => {
      if (!user) {
        setAuthUser(null);
        try {
          setSaved(JSON.parse(localStorage.getItem('horizon-saved') || '[]'));
          setTrips(JSON.parse(localStorage.getItem('horizon-trips') || '[]'));
        } catch {}
        setAccountDataLoading(false);
        return;
      }
      setAuthUser(user);
      setAccountDataLoading(true);

      // Preserve guest work by importing browser-only saves and demo requests
      // into the signed-in account. Unique constraints make this safe to retry.
      let guestSaved = [];
      let guestTrips = [];
      try {
        guestSaved = JSON.parse(localStorage.getItem('horizon-saved') || '[]');
        guestTrips = JSON.parse(localStorage.getItem('horizon-trips') || '[]');
      } catch {}
      const savedRows = [...new Set(Array.isArray(guestSaved) ? guestSaved : [])].map(property_id => ({ user_id: user.id, property_id }));
      const bookingRows = (Array.isArray(guestTrips) ? guestTrips : []).filter(item => item.reference && item.stayId && item.stayName && item.place && item.roomName && item.checkIn && item.checkOut && item.guestName && item.email && item.nights > 0).map(item => ({
        user_id: user.id,
        reference: item.reference,
        property_id: item.stayId,
        property_name: item.stayName,
        destination: item.place,
        property_image: imageUrl(item.image, 900),
        room_name: item.roomName,
        check_in: item.checkIn,
        check_out: item.checkOut,
        guests: Number(item.guests) || 1,
        guest_name: item.guestName,
        guest_email: item.email,
        guest_phone: item.phone || null,
        special_requests: item.specialRequests || null,
        nights: Number(item.nights),
        estimated_total: Number(item.total) || 0,
        currency: 'USD',
        status: ['request_received','confirmed','cancelled','completed'].includes(item.status) ? item.status : 'request_received',
        is_demo: true
      }));
      const migrations = await Promise.all([
        savedRows.length ? supabase.from('saved_stays').upsert(savedRows, { onConflict: 'user_id,property_id', ignoreDuplicates: true }) : Promise.resolve({ error: null }),
        bookingRows.length ? supabase.from('bookings').upsert(bookingRows, { onConflict: 'reference', ignoreDuplicates: true }) : Promise.resolve({ error: null })
      ]);
      if (!active) return;
      if (migrations.every(result => !result.error)) {
        try {
          localStorage.removeItem('horizon-saved');
          localStorage.removeItem('horizon-trips');
        } catch {}
      }

      const [savedResult, bookingsResult, profileResult] = await Promise.all([
        supabase.from('saved_stays').select('property_id').order('created_at', { ascending: false }),
        supabase.from('bookings').select('*').order('created_at', { ascending: false }),
        supabase.from('profiles').select('full_name, phone, preferred_currency').eq('id', user.id).maybeSingle()
      ]);
      if (!active) return;
      if (migrations.some(result => result.error)) {
        notify('Some guest data could not be imported. Your original browser data has been preserved.');
      }
      if (savedResult.error || bookingsResult.error) {
        notify('We could not refresh all of your account data. Please try again.');
      } else {
        setSaved((savedResult.data || []).map(item => item.property_id));
        setTrips((bookingsResult.data || []).map(item => ({
          id: item.id,
          reference: item.reference,
          stayId: item.property_id,
          stayName: item.property_name,
          place: item.destination,
          image: item.property_image,
          roomName: item.room_name,
          checkIn: item.check_in,
          checkOut: item.check_out,
          guests: String(item.guests),
          guestName: item.guest_name,
          email: item.guest_email,
          nights: item.nights,
          total: Number(item.estimated_total),
          status: item.status,
          createdAt: item.created_at
        })));
      }
      if (!profileResult.error) {
        const savedCurrency = profileResult.data?.preferred_currency;
        if (savedCurrency) setCurrency(savedCurrency);
        const fullName = profileResult.data?.full_name || user.user_metadata?.full_name || '';
        const nameParts = fullName.trim().split(/\s+/);
        const firstName = nameParts[0] || '';
        const lastName = nameParts.slice(1).join(' ');
        setGuest(current => ({
          ...current,
          first: current.first || firstName,
          last: current.last || lastName,
          email: current.email || user.email || '',
          phone: current.phone || profileResult.data?.phone || ''
        }));
      }
      setAccountDataLoading(false);
    };
    supabase.auth.getSession().then(({ data, error }) => {
      if (active && !error) loadAccountData(data.session?.user ?? null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      loadAccountData(session?.user ?? null);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activeTab, setActiveTab] = useState('For you');
  const [budgetOnly, setBudgetOnly] = useState(false);
  const [toast, setToast] = useState('');
  const [selectedStay, setSelectedStay] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(0);
  const [bookingStep, setBookingStep] = useState('stay');
  const [guest, setGuest] = useState({first:'',last:'',email:'',phone:'',requests:''});
  const [confirmed, setConfirmed] = useState(false);
  const [confirmedReference, setConfirmedReference] = useState('');
  const nights = getNightCount(dates, checkOut);
  const dateError = validateStayDates(dates, checkOut, today);
  const displayCurrency = ratesReady && exchangeRates[currency] ? currency : 'USD';
  const filtered = useMemo(() => stays.filter(s => {
    const countryName = s.place.split(',').slice(-1)[0].trim();
    const countryInfo = worldCountries.find(item => item.name.common.toLowerCase() === countryName.toLowerCase());
    const stayContinent = countryInfo?.region === 'Americas' ? (countryInfo?.subregion === 'South America' ? 'South America' : 'North America') : countryInfo?.region;
    const matchesDestination = !destination || (s.place + s.name).toLowerCase().includes(destination.toLowerCase()) || (CONTINENTS.includes(destination) && stayContinent === destination);
    const matchesTab = activeTab === 'For you' || (activeTab === 'Coastal escapes' && /coast|bali|ocean/i.test(s.place+' '+s.tag)) || (activeTab === 'Design-led' && /design|cultural/i.test(s.tag)) || (activeTab === 'Under the radar' && /quiet|countryside|nature/i.test(s.tag));
    return matchesDestination && matchesTab && (!budgetOnly || s.price < 350);
  }).sort((a,b) => sortOrder === 'price-low' ? a.price-b.price : sortOrder === 'price-high' ? b.price-a.price : sortOrder === 'rating' ? Number(b.rating)-Number(a.rating) : 0), [destination, activeTab, budgetOnly, sortOrder]);
  const runStaySearch = () => {
    if (dateError) { notify(dateError); return; }
    const chosen = locality.trim() || cityName || (regionCode ? availableRegions.find(region => region.isoCode === regionCode)?.name : '') || selectedCountry?.name || continent;
    if (chosen) setDestination(chosen);
    setLocationOpen(false);
    document.getElementById('stays')?.scrollIntoView({ behavior: 'smooth' });
  };
  const resetLocation = () => {
    setContinent('');
    setCountryCode('');
    setRegionCode('');
    setCityName('');
    setLocality('');
    setDestination('');
  };
  const toggleSaved = async id => {
    const wasSaved = saved.includes(id);
    setSaved(current => wasSaved ? current.filter(value => value !== id) : [...current, id]);
    if (!authUser || !supabase) return;
    const result = wasSaved
      ? await supabase.from('saved_stays').delete().eq('property_id', id)
      : await supabase.from('saved_stays').insert({ user_id: authUser.id, property_id: id });
    if (result.error) {
      setSaved(current => wasSaved ? [...current, id] : current.filter(value => value !== id));
      notify('Your saved stays could not be updated. Please try again.');
    }
  };
  const notify = message => { setToast(message); window.setTimeout(() => setToast(''),2800); };
  const changeCurrency = async next => {
    const previous = currency;
    setCurrency(next);
    try {
      if (authUser && supabase) {
        const { error } = await supabase.from('profiles').upsert({ id: authUser.id, preferred_currency: next }, { onConflict: 'id' });
        if (error) throw error;
      }
      try { localStorage.setItem('horizon-currency', next); } catch {}
    } catch {
      setCurrency(previous);
      notify('Currency preference could not be saved. Your previous setting has been restored.');
    }
  };
  const joinEarlyAccess = async event => {
    event.preventDefault();
    const email = interestEmail.trim().toLowerCase();
    if (!interestConsent) { notify('Please confirm that you agree to receive Horizon updates.'); return; }
    if (!supabase) { notify('Early access sign-up is temporarily unavailable.'); return; }
    if (!email || email.length > 254) { notify('Enter a valid email address.'); return; }
    setInterestSubmitting(true);
    try {
      const { error } = await supabase.from('interest_signups').insert({
        email,
        consent: true,
        consent_at: new Date().toISOString()
      });
      if (error?.code === '23505') {
        notify('That email is already on the Horizon early-access list.');
        return;
      }
      if (error) throw error;
      setInterestEmail('');
      setInterestConsent(false);
      notify('Thank you. You are on the Horizon early-access list.');
    } catch {
      notify('We could not save your sign-up. Please try again.');
    } finally {
      setInterestSubmitting(false);
    }
  };
  const openStay = stay => { navigate('/'); setShowTrips(false); setShowSaved(false); setSelectedStay(stay); setSelectedRoom(0); setBookingStep('stay'); setConfirmed(false); setConfirmedReference(''); setLightboxImage(null); window.scrollTo({top:0,behavior:'smooth'}); };
  const closeStay = () => { setSelectedStay(null); setShowTrips(false); setShowSaved(false); setBookingStep('stay'); setConfirmed(false); navigate('/'); };
  const openTrips = () => { setSelectedStay(null); setShowSaved(false); setShowTrips(true); setMobileMenu(false); navigate('/trips'); window.scrollTo({top:0,behavior:'smooth'}); };
  const openSaved = () => { setSelectedStay(null); setShowTrips(false); setShowSaved(true); setMobileMenu(false); navigate('/saved'); window.scrollTo({top:0,behavior:'smooth'}); };
  const cancelDemoTrip = async id => {
    if (authUser && supabase) {
      const { error } = await supabase.from('bookings').update({ status: 'cancelled' }).eq('id', id);
      if (error) {
        notify('We could not cancel this request. Please try again.');
        return;
      }
    }
    setTrips(items => items.map(item => item.id === id ? {...item,status:'cancelled'} : item));
  };

  const createDemoTrip = async () => {
    const invalidDates = validateStayDates(dates, checkOut, today);
    if (invalidDates) { notify(invalidDates); return; }
    if (bookingSubmitting) return;
    if (!guest.first.trim() || !guest.last.trim() || !guest.email.trim()) { notify('Enter your first name, last name and email address.'); return; }
    setBookingSubmitting(true);
    try {
    const reference = createBookingReference(selectedStay.id);
    const trip = {
      id: Date.now() + '-' + selectedStay.id,
      reference,
      stayId: selectedStay.id,
      stayName: selectedStay.name,
      place: selectedStay.place,
      image: selectedStay.image,
      roomName: room.name,
      checkIn: dates,
      checkOut,
      guests,
      guestName: guest.first.trim() + ' ' + guest.last.trim(),
      email: guest.email.trim(),
      phone: guest.phone.trim(),
      specialRequests: guest.requests.trim(),
      nights,
      total,
      status: 'request_received',
      createdAt: new Date().toISOString()
    };
    if (authUser && supabase) {
      const { data, error } = await supabase.from('bookings').insert({
        user_id: authUser.id,
        reference,
        property_id: selectedStay.id,
        property_name: selectedStay.name,
        destination: selectedStay.place,
        property_image: imageUrl(selectedStay.image, 900),
        room_name: room.name,
        check_in: dates,
        check_out: checkOut,
        guests: Number(guests),
        guest_name: trip.guestName,
        guest_email: guest.email.trim(),
        guest_phone: guest.phone || null,
        special_requests: guest.requests || null,
        nights,
        estimated_total: total,
        currency: 'USD',
        status: 'request_received',
        is_demo: true
      }).select('id,created_at').single();
      if (error) {
        notify('Your demo request could not be saved. Please try again.');
        return;
      }
      trip.id = data.id;
      trip.createdAt = data.created_at;
    }
    setTrips(items => [trip, ...items]);
    setConfirmedReference(reference);
    setConfirmed(true);
    setBookingStep('stay');
    window.scrollTo({top:0,behavior:'smooth'});
    } catch (error) {
      notify(error?.message || 'We could not save your request. Please try again.');
    } finally { setBookingSubmitting(false); }
  };
  const room = selectedStay?.rooms[selectedRoom];
  const { subtotal, total } = calculateStayPrice(room?.price || 0, nights);

  return <div className="app-shell">
    <header className="topbar">
      <a className="wordmark" href="#" onClick={e=>{e.preventDefault();closeStay();}} aria-label="Horizon from VENUS"><span className="brand-mark">H</span><span className="brand-lockup"><span className="brand-name">horizon</span><span className="brand-signature">from VENUS</span></span></a>
      <nav id="main-navigation" className={mobileMenu?'main-nav open':'main-nav'}><a className={!selectedStay?'nav-active':''} href="#discover" onClick={()=>{closeStay();setMobileMenu(false);}}>Discover</a><a href="#collections" onClick={()=>{closeStay();setShowTrips(false);setShowSaved(false);setMobileMenu(false);}}>Collections</a><a href="#about" onClick={()=>{closeStay();setShowTrips(false);setShowSaved(false);setMobileMenu(false);}}>Our philosophy</a></nav>
      <div className="header-actions"><label className="currency-control"><span>DISPLAY</span><select aria-label="Display currency" value={displayCurrency} disabled={!ratesReady} onChange={e=>changeCurrency(e.target.value)}>{CURRENCY_OPTIONS.filter(code=>code==='USD'||Number.isFinite(Number(exchangeRates[code]))).map(code=><option key={code} value={code}>{code}</option>)}</select></label><button className="sign-in trips-nav-button" onClick={openTrips} aria-label={`My trips, ${trips.length} requests`}><CalendarDays size={14}/><span>My trips ({trips.length})</span></button><button className="sign-in saved-nav-button" onClick={openSaved} aria-label={`Saved stays, ${saved.length}`}><Heart size={14}/><span>Saved ({saved.length})</span></button><button className="sign-in account-trigger" onClick={()=>setShowAccount(true)} aria-label="Open account"><UserRound size={14}/><span>Account</span></button><button className="menu-toggle" onClick={()=>setMobileMenu(!mobileMenu)} aria-label="Toggle menu" aria-expanded={mobileMenu} aria-controls="main-navigation">{mobileMenu?<X/>:<Menu/>}</button></div>
    </header>

    {selectedStay ? <main className="property-page">
      <button className="back-link" onClick={closeStay}><ArrowLeft size={16}/> Back to discovery</button>
      <div className="property-heading"><div><div className="eyebrow"><span/> {selectedStay.tag.toUpperCase()}</div><h1>{selectedStay.name}</h1><p><MapPin size={15}/>{selectedStay.place} <span className="property-rating"><Star size={14} fill="currentColor"/> {selectedStay.rating} · preview score</span></p></div><button className={saved.includes(selectedStay.id)?'save-detail saved':'save-detail'} onClick={()=>toggleSaved(selectedStay.id)}><Heart size={17} fill={saved.includes(selectedStay.id)?'currentColor':'none'}/> {saved.includes(selectedStay.id)?'Saved':'Save stay'}</button></div>
      <div className="property-gallery"><button className="gallery-image gallery-main" onClick={()=>setLightboxImage({src:imageUrl(selectedStay.images[0],1800),alt:selectedStay.name})} aria-label="Expand main property photo"><img src={imageUrl(selectedStay.images[0],1400)} alt={selectedStay.name}/></button><button className="gallery-image" onClick={()=>setLightboxImage({src:imageUrl(selectedStay.images[1],1600),alt:"Property interior"})} aria-label="Expand interior photo"><img src={imageUrl(selectedStay.images[1],900)} alt="Property interior"/></button><button className="gallery-image" onClick={()=>setLightboxImage({src:imageUrl(selectedStay.images[2],1600),alt:"Property details"})} aria-label="Expand property detail photo"><img src={imageUrl(selectedStay.images[2],900)} alt="Property details"/></button></div>
      {confirmed ? <section className="confirmation-panel"><div className="confirmation-icon"><Check size={26}/></div><div className="eyebrow"><span/> REQUEST RECEIVED</div><h2>Your journey starts here.</h2><p>Thank you, {guest.first}. Your demo reservation request for {selectedStay.name} has been recorded in this preview.</p><div className="confirmation-reference">{confirmedReference}</div><p className="demo-note">This is a demonstration only. No room has been reserved and no payment has been taken.</p><button className="primary-action" onClick={closeStay}>Return to discovery <ArrowRight size={16}/></button></section> : <div className="property-layout">
        <div className="property-main-column">
          <section className="property-about"><div><div className="eyebrow"><span/> THE STAY</div><h2>A place to <em>settle in.</em></h2></div><p>{selectedStay.description}</p></section>
          <section className="amenities-section"><h3>Thoughtful details</h3><div className="amenity-grid">{selectedStay.amenities.map((a,i)=><div key={a}><span>{[<Waves/>,<Coffee/>,<ShieldCheck/>,<Wifi/>,<Car/>,<Sparkles/>][i%6]}</span>{a}</div>)}</div></section>
          <section className="rooms-section"><div className="eyebrow"><span/> MAKE IT YOURS</div><h2>Choose your <em>room.</em></h2><div className="room-list">{selectedStay.rooms.map((r,i)=><button key={r.name} className={selectedRoom===i?'room-option selected':'room-option'} onClick={()=>setSelectedRoom(i)}><span className="room-icon"><BedDouble size={21}/></span><span className="room-copy"><strong>{r.name}</strong><small>{r.detail}</small><small>Cancellation terms must be confirmed with a live property provider.</small></span><span className="room-price"><strong>{money(r.price,displayCurrency,exchangeRates)}</strong><small>per night</small></span><span className="room-radio">{selectedRoom===i?<Check size={15}/>:null}</span></button>)}</div></section>
        </div>
        <aside className="booking-card"><div className="eyebrow"><span/> YOUR STAY</div><div className="booking-price"><strong>{money(room.price,displayCurrency,exchangeRates)}</strong><span> / night</span></div><div className="booking-dates"><label>CHECK-IN<input type="date" value={dates} min={today} onChange={e=>{setDates(e.target.value);if(checkOut<=e.target.value)setCheckOut(addDays(e.target.value,1));}}/></label><label>CHECK-OUT<input type="date" value={checkOut} min={addDays(dates,1)} onChange={e=>setCheckOut(e.target.value)}/></label></div><label className="booking-guests">GUESTS<select value={guests} onChange={e=>setGuests(e.target.value)}>{Array.from({length:20},(_,index)=>index+1).map(count=><option key={count} value={String(count)}>{count} {count===1?'guest':'guests'}</option>)}</select></label><div className="price-breakdown"><div><span>{money(room.price,displayCurrency,exchangeRates)} × {nights} nights</span><strong>{money(subtotal,displayCurrency,exchangeRates)}</strong></div><div className="total-line"><span>Estimated stay subtotal</span><strong>{money(total,displayCurrency,exchangeRates)}</strong></div><p className="price-disclaimer">Taxes, property fees and availability are not verified in this preview.</p></div><button className="primary-action" disabled={Boolean(dateError)||!room} onClick={()=>dateError?notify(dateError):setBookingStep('guest')}>Continue to guest details <ArrowRight size={16}/></button><p className="booking-assurance"><ShieldCheck size={15}/> No payment required in this preview</p><p className="booking-footnote">Prices are illustrative. Availability and final charges are not yet connected to a live provider.</p></aside>
      </div>}
      {bookingStep==='guest' && <div className="guest-overlay"><section className="guest-modal"><button className="modal-close" onClick={()=>setBookingStep('stay')} aria-label="Close"><X/></button><div className="eyebrow"><span/> ALMOST THERE</div><h2>Your details, <em>please.</em></h2><p className="guest-intro">We'll use these details for your reservation request.</p><form onSubmit={async e=>{e.preventDefault();if(guest.first&&guest.last&&guest.email) await createDemoTrip();}}><div className="guest-fields"><label>FIRST NAME<input required value={guest.first} onChange={e=>setGuest({...guest,first:e.target.value})} placeholder="First name"/></label><label>LAST NAME<input required value={guest.last} onChange={e=>setGuest({...guest,last:e.target.value})} placeholder="Last name"/></label><label>EMAIL ADDRESS<input required type="email" value={guest.email} onChange={e=>setGuest({...guest,email:e.target.value})} placeholder="you@example.com"/></label><label>PHONE (OPTIONAL)<input value={guest.phone} onChange={e=>setGuest({...guest,phone:e.target.value})} placeholder="+256"/></label><label className="full-field">SPECIAL REQUESTS (OPTIONAL)<textarea value={guest.requests} onChange={e=>setGuest({...guest,requests:e.target.value})} placeholder="Anything you'd like the property to know?"/></label></div><div className="guest-total"><span>Estimated stay subtotal · {nights} nights</span><strong>{money(total,displayCurrency,exchangeRates)}</strong></div><button className="primary-action" type="submit" disabled={bookingSubmitting||Boolean(dateError)}>{bookingSubmitting?'Saving request…':'Submit demo request'} <ArrowRight size={16}/></button><p className="demo-note">Demo only — this does not create a real reservation or charge.</p></form></section></div>}
    </main> : showSaved ? <main className="saved-page">
      <button className="back-link" onClick={()=>setShowSaved(false)}><ArrowLeft size={16}/> Back to discovery</button>
      <div className="eyebrow"><span/> YOUR COLLECTION</div><h1>Places to <em>come back to.</em></h1>
      <p className="trips-intro">The stays you've saved for a future journey.</p>
      {accountDataLoading ? <div className="trips-empty"><Heart size={28}/><h2>Gathering your saved stays.</h2><p>Syncing your collection securely.</p></div> : saved.length===0 ? <div className="trips-empty"><Heart size={28}/><h2>Your collection is waiting.</h2><p>Save a stay you love and it will be kept here for later.</p><button className="primary-action" onClick={()=>setShowSaved(false)}>Explore stays <ArrowRight size={16}/></button></div> : <div className="stay-grid saved-stay-grid">{stays.filter(stay=>saved.includes(stay.id)).map(stay=><motion.article className="stay-card" key={stay.id} initial={{opacity:0,y:14}} animate={{opacity:1,y:0}}><button className="stay-open" onClick={()=>openStay(stay)} aria-label={`View ${stay.name}`}><div className="stay-photo"><img src={imageUrl(stay.image)} alt={stay.name} loading="lazy" decoding="async"/><span className="stay-tag">{stay.tag}</span><span className="view-stay">View stay <ArrowRight size={14}/></span></div></button><button className="save-button saved" onClick={()=>toggleSaved(stay.id)} aria-label="Remove saved stay"><Heart size={18} fill="currentColor"/></button><div className="stay-meta"><div><h3>{stay.name}</h3><p><MapPin size={13}/>{stay.place}</p></div><div className="rating"><Star size={13} fill="currentColor"/>{stay.rating} <span>preview</span></div></div><div className="stay-price"><strong>{money(stay.price,displayCurrency,exchangeRates)}</strong> <span>/ night · indicative</span></div></motion.article>)}</div>}
    </main> : showTrips ? <main className="trips-page">
      <button className="back-link" onClick={()=>setShowTrips(false)}><ArrowLeft size={16}/> Back to discovery</button>
      <div className="eyebrow"><span/> YOUR HORIZON</div><h1>Journeys, <em>kept close.</em></h1>
      <p className="trips-intro">Your reservation requests and travel details, all in one place.</p>
      {accountDataLoading ? <div className="trips-empty"><Compass size={30}/><h2>Gathering your journeys.</h2><p>Syncing your saved travel details securely.</p></div> : trips.length===0 ? <div className="trips-empty"><Compass size={30}/><h2>Your next journey starts here.</h2><p>When you submit a demo reservation request, its details will appear here.</p><button className="primary-action" onClick={()=>setShowTrips(false)}>Explore stays <ArrowRight size={16}/></button></div> :
      <div className="trip-list">{trips.map(trip=><article className="trip-card" key={trip.id}>
        <div className="trip-card-image" style={{backgroundImage:'url('+imageUrl(trip.image,900)+')'}}/>
        <div className="trip-card-content"><div className="trip-card-top"><span className="eyebrow"><span/> DEMO RESERVATION</span><span className={'trip-status '+trip.status}>{getBookingStatusLabel(trip.status)}</span></div>
        <h2>{trip.stayName}</h2><p className="trip-location"><MapPin size={14}/>{trip.place}</p>
        <div className="trip-details"><span><small>CHECK-IN</small>{formatStayDate(trip.checkIn)}</span><span><small>CHECK-OUT</small>{formatStayDate(trip.checkOut)}</span><span><small>GUESTS</small>{trip.guests}</span><span><small>ROOM</small>{trip.roomName}</span></div>
        <div className="trip-card-bottom"><div><small>DEMO REFERENCE</small><strong>{trip.reference}</strong></div><div className="trip-total"><small>ESTIMATED TOTAL</small><strong>{money(trip.total,displayCurrency,exchangeRates)}</strong></div></div>
        {trip.status==='request_received'&&<button className="trip-cancel" onClick={()=>cancelDemoTrip(trip.id)}>Cancel demo request</button>}</div></article>)}</div>}</main> : <main>
      <section className="hero" id="discover"><div className="hero-image"/><div className="hero-shade"/><div className="hero-content"><div className="preview-note"><span/> PREVIEW EXPERIENCE · SAMPLE STAYS & RATES</div><div className="eyebrow light"><span/> THE ART OF GETTING AWAY</div><h1>Some places<br/>stay with you<span>.</span></h1><p>Thoughtfully chosen stays for the journeys<br className="desktop-break"/> that become part of your story.</p><a className="hero-link" href="#stays">Find your somewhere <ArrowRight size={17}/></a></div><div className="hero-note"><span>01 / 04</span><i/> A slower kind of travel</div></section>
      <section className="search-wrap" aria-label="Find a stay"><div className="search-panel"><label className="search-field destination-field"><span className="field-icon"><MapPin size={18}/></span><span className="field-copy"><small>WHERE TO?</small><input list="horizon-destinations" value={destination} onChange={e=>setDestination(e.target.value)} placeholder="Explore destinations"/><datalist id="horizon-destinations">{stays.map(stay=><option key={stay.id} value={stay.place}/>)}</datalist></span></label><label className="search-field"><span className="field-icon"><CalendarDays size={18}/></span><span className="field-copy"><small>CHECK-IN</small><input type="date" value={dates} min={today} onChange={e=>{setDates(e.target.value);if(checkOut<=e.target.value)setCheckOut(addDays(e.target.value,1));}} aria-label="Check-in date"/></span></label><label className="search-field"><span className="field-icon"><CalendarDays size={18}/></span><span className="field-copy"><small>CHECK-OUT</small><input type="date" value={checkOut} min={addDays(dates,1)} onChange={e=>setCheckOut(e.target.value)} aria-label="Check-out date"/></span></label><label className="search-field guest-search"><span className="field-icon"><Users size={18}/></span><span className="field-copy"><small>WHO</small><select value={guests} onChange={e=>setGuests(e.target.value)} aria-label="Guests">{Array.from({length:20},(_,index)=>index+1).map(count=><option key={count} value={String(count)}>{count} {count===1?'guest':'guests'}</option>)}</select></span></label><button className="search-button" onClick={runStaySearch}><Search size={18}/><span>Search stays</span></button></div>
        <div className="location-refine"><button type="button" className="location-refine-toggle" aria-expanded={locationOpen} onClick={()=>setLocationOpen(value=>!value)}><MapPin size={14}/>{locationOpen?'Hide location options':'Choose a precise location'}<span>{continent||selectedCountry?.name||'Anywhere'}</span><span className="location-chevron">{locationOpen?'−':'+'}</span></button>
          {locationOpen&&<div className="location-selectors">
            <label><small>CONTINENT</small><select value={continent} onChange={e=>{setContinent(e.target.value);setCountryCode('');setRegionCode('');setCityName('');setLocality('');}}><option value="">All continents</option>{CONTINENTS.map(value=><option key={value} value={value}>{value}</option>)}</select></label>
            <label><small>COUNTRY</small><select value={countryCode} onChange={e=>{setCountryCode(e.target.value);setRegionCode('');setCityName('');setLocality('');}}><option value="">All countries</option>{countryRegions.map(country=><option key={country.isoCode} value={country.isoCode}>{country.flag} {country.name}</option>)}</select></label>
            <label><small>REGION / STATE / PROVINCE</small><select value={regionCode} disabled={!countryCode||availableRegions.length===0} onChange={e=>{setRegionCode(e.target.value);setCityName('');setLocality('');}}><option value="">All regions</option>{availableRegions.map(region=><option key={region.isoCode} value={region.isoCode}>{region.name}</option>)}</select></label>
            <label><small>CITY / TOWN / LOCALITY</small><input list="horizon-cities" value={cityName} disabled={!countryCode} onChange={e=>setCityName(e.target.value)} placeholder={countryCode?'Search cities and towns':'Choose a country first'}/><datalist id="horizon-cities">{availableCities.map((city,index)=><option key={city.name+'-'+index} value={city.name}/>)}</datalist></label>
            <label><small>DISTRICT / COUNTY / NEIGHBOURHOOD / VILLAGE / POSTCODE</small><input value={locality} onChange={e=>setLocality(e.target.value)} placeholder="Enter a smaller area (optional)"/></label>
            <button type="button" className="location-reset" onClick={resetLocation}>Clear location</button>
          </div>}
        </div></section>
      <section className="intro-section" id="collections"><div><div className="eyebrow"><span/> A WORLD OF POSSIBILITY</div><h2>Go beyond the<br/><em>usual getaway.</em></h2></div><div className="intro-aside"><p>From tucked-away hideaways to architectural icons, discover places with a point of view — and people who make you feel at home.</p><a href="#stays">Explore our world <ArrowRight size={16}/></a></div></section>
      <section className="stays-section" id="stays"><div className="section-heading"><div><div className="eyebrow"><span/> THE HORIZON EDIT</div><h2>Stays worth <em>the journey.</em></h2></div><a className="view-all" href="#stays">View all stays <ArrowRight size={16}/></a></div><div className="stay-toolbar"><div className="tabs">{['For you','Coastal escapes','Design-led','Under the radar'].map(t=><button key={t} className={activeTab===t?'tab active':'tab'} onClick={()=>setActiveTab(t)}>{t}</button>)}</div><button className={budgetOnly?'filter-button filter-active':'filter-button'} onClick={()=>setBudgetOnly(v=>!v)} aria-pressed={budgetOnly}><SlidersHorizontal size={15}/>{budgetOnly?'Under $350 USD · On':'Under $350 USD'}</button></div><div className="stay-sort"><label htmlFor="stay-sort-select">SORT</label><select id="stay-sort-select" value={sortOrder} onChange={e=>setSortOrder(e.target.value)}><option value="recommended">Recommended</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Preview score</option></select></div><div className="stay-grid">{filtered.map((stay,i)=><motion.article className="stay-card" key={stay.id} initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{duration:.45,delay:i*.06}}><button className="stay-open" onClick={()=>openStay(stay)} aria-label={`View ${stay.name}`}><div className="stay-photo"><img src={imageUrl(stay.image)} alt={stay.name}/><span className="stay-tag">{stay.tag}</span><span className="view-stay">View stay <ArrowRight size={14}/></span></div></button><button className={saved.includes(stay.id)?'save-button saved':'save-button'} onClick={()=>toggleSaved(stay.id)} aria-label={saved.includes(stay.id)?'Remove from saved':'Save stay'}><Heart size={18} fill={saved.includes(stay.id)?'currentColor':'none'}/></button><div className="stay-meta"><div><h3>{stay.name}</h3><p><MapPin size={13}/>{stay.place}</p></div><div className="rating"><Star size={13} fill="currentColor"/>{stay.rating} <span>preview</span></div></div><div className="stay-price"><strong>{money(stay.price,displayCurrency,exchangeRates)}</strong> <span>/ night · indicative</span></div></motion.article>)}</div>{filtered.length===0&&<div className="empty-state"><Compass size={26}/><h3>No stays found just yet</h3><p>Try another destination or explore all of our curated stays.</p><button onClick={()=>{setDestination('');setActiveTab('For you');setBudgetOnly(false);setSortOrder('recommended');}}>Reset search</button></div>}<div className="center-cta"><button onClick={()=>{setDestination('');setActiveTab('For you');setBudgetOnly(false);setSortOrder('recommended');}}>Reset discovery filters <ArrowRight size={16}/></button></div></section>
      <section className="manifesto" id="about"><div className="manifesto-image"><img src={imageUrl('photo-1449158743715-0a90ebb6d2d8',1200)} alt="Quiet architectural retreat surrounded by nature"/></div><div className="manifesto-copy"><div className="eyebrow light"><span/> A DIFFERENT WAY TO TRAVEL</div><h2>Not more places.<br/><em>More meaning.</em></h2><p>We believe the right place can change the way you see the world. So we look beyond the obvious, seeking out considered design, genuine hospitality and a sense of place you can feel.</p><a href="#stays">The Horizon approach <ArrowRight size={16}/></a></div></section>
      <section className="faq-section" id="faq"><div className="faq-heading"><div className="eyebrow"><span/> THE DETAILS</div><h2>Good to <em>know.</em></h2><p>A few clear answers before you start exploring.</p></div><div className="faq-list"><details><summary>Can I make a real hotel reservation here?<span>+</span></summary><p>Not yet. Horizon is currently an interactive product preview. Submitting a request creates a clearly labelled demo record; it does not contact a hotel or reserve a room.</p></details><details><summary>Are the properties, ratings and prices live?<span>+</span></summary><p>No. The current properties, editorial scores, photographs and nightly rates are sample content used to demonstrate the experience. Live inventory and verified property information are still to be integrated.</p></details><details><summary>What does the displayed price include?<span>+</span></summary><p>It is an indicative nightly rate multiplied by your selected number of nights. Taxes, local fees, deposits and supplier charges are not available in this preview and are not included.</p></details><details><summary>Can I cancel a request?<span>+</span></summary><p>You can cancel a pending demo request from My trips. A real booking cancellation flow will depend on the supplier's confirmed policy and reservation system.</p></details><details><summary>Where are my saved stays and account details stored?<span>+</span></summary><p>Signed-in profile, saved-stay and demo-trip records are stored in Horizon's Supabase project with owner-scoped access policies. Signed-out saved stays and requests remain in this browser until you sign in and import them.</p></details></div></section>
      <section className="newsletter"><Sparkles size={19}/><div><h2>Be first to find your somewhere.</h2><p>Join the Horizon early-access list for launch news and occasional travel inspiration.</p></div><form onSubmit={joinEarlyAccess}><input type="email" required maxLength={254} value={interestEmail} onChange={e=>setInterestEmail(e.target.value)} placeholder="Your email address" aria-label="Email address"/><button type="submit" disabled={interestSubmitting}>{interestSubmitting?'Joining…':'Join the list'} <ArrowRight size={15}/></button><label className="consent-check"><input type="checkbox" checked={interestConsent} onChange={e=>setInterestConsent(e.target.checked)}/> I agree to receive occasional Horizon launch and travel updates.</label></form></section><p className="fx-attribution">Indicative currency rates by <a href="https://www.exchangerate-api.com" target="_blank" rel="noreferrer">Exchange Rate API <ExternalLink size={11}/></a>. Rates refresh daily and are not transaction rates.{rateUpdated&&<span> Last updated: {rateUpdated}.</span>}</p>
    </main>}
    <footer><a className="wordmark footer-brand" href="#" onClick={e=>{e.preventDefault();closeStay();}} aria-label="Horizon from VENUS"><span className="brand-mark">H</span><span className="brand-lockup"><span className="brand-name">horizon</span><span className="brand-signature">from VENUS</span></span></a><span>Extraordinary stays, thoughtfully found.</span><div><a href="#about">About</a><a href="#stays">Explore</a><a href="#faq">Help & FAQs</a></div><small>© {new Date().getFullYear()} Horizon from VENUS. Preview experience.</small></footer>
    {toast&&<div className="toast" role="status" aria-live="polite">{toast}</div>}
    {showAccount&&<AccountModal onClose={()=>setShowAccount(false)} onProfileUpdated={profile=>{if(profile.preferred_currency)setCurrency(profile.preferred_currency);const fullName=(profile.full_name||'').trim();const nameParts=fullName.split(/\s+/);setGuest(current=>({...current,first:fullName?nameParts[0]:current.first,last:fullName?nameParts.slice(1).join(' '):current.last,phone:profile.phone||''}));}}/> }
    {lightboxImage&&<div className="lightbox-overlay" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setLightboxImage(null);}}><button className="lightbox-close" onClick={()=>setLightboxImage(null)} aria-label="Close photo viewer"><X/></button><img src={lightboxImage.src} alt={lightboxImage.alt}/><p>{lightboxImage.alt}</p></div> }
  </div>;
}
export default App;
