"use client";
import { useEffect, useMemo, useState } from "react";

type Product = { id: string; name: string; cat: string; price: number; old?: number; stock: number; rating: number; reviews: number; desc: string; colors: string[]; img: string; sold: number; brand: string; featured?: boolean };
type CartItem = { pid: string; qty: number; color: string };
type OrderItem = { name: string; qty: number; price: number };
type Order = { id: string; customer: string; phone: string; city: string; address: string; items: OrderItem[]; total: number; discount: number; shipping: number; pay: string; status: string; date: string };
type Coupon = { code: string; pct: number; active: boolean };
type User = { name: string; email: string; phone: string } | null;

const CATS = ["الكل", "سماعات", "ساعات ذكية", "شواحن وكابلات", "إكسسوارات موبايل", "صوتيات", "أجهزة لوحية", "كمبيوتر"];
const STATUSES = ["جديد", "قيد التجهيز", "تم الشحن", "تم التسليم", "ملغي"];
const money = (n: number) => n.toLocaleString("en-US") + " ج.م";
const daysAgo = (d: number) => new Date(Date.now() - d * 864e5).toISOString();

const SEED_PRODUCTS: Product[] = [
  { id: "p1", name: "Anker Soundcore Liberty 4 سماعات بلوتوث لاسلكية بعزل ضوضاء ANC - أبيض", cat: "سماعات", price: 12499, old: 14999, stock: 18, rating: 4.8, reviews: 342, desc: "عزل ضوضاء نشط أقوى بمرتين، صوت محيطي، وعلبة شحن USB-C ببطارية تدوم 30 ساعة مع العلبة.", colors: ["#f5f5f4", "#111827"], img: "/products/earbuds.jpg", sold: 1242, brand: "Anker", featured: true },
  { id: "p2", name: "Amazfit GTR 4 ساعة ذكية شاشة AMOLED 1.43 بوصة GPS ومكالمات بلوتوث", cat: "ساعات ذكية", price: 18999, old: 21500, stock: 9, rating: 4.7, reviews: 198, desc: "شاشة أكثر سطوعًا، قياس أكسجين ونبض ونوم، ومقاومة مياه حتى 50 متر. رفيقك اليومي للصحة والرياضة.", colors: ["#111827", "#e7e5e4", "#7f1d1d"], img: "/products/smartwatch.jpg", sold: 958, brand: "Amazfit", featured: true },
  { id: "p3", name: "Anker 735 شاحن سريع GaN 65 وات 3 منافذ USB-C/USB-A", cat: "شواحن وكابلات", price: 1299, old: 1699, stock: 64, rating: 4.6, reviews: 521, desc: "تقنية GaN بحجم صغير وقدرة 65 وات: اشحن لابتوب وموبايل وسماعات في نفس الوقت بأمان كامل.", colors: ["#f5f5f4", "#111827"], img: "/products/charger.jpg", sold: 1755, brand: "Anker", featured: true },
  { id: "p4", name: "Sony WH-1000XM5 سماعات رأس لاسلكية عزل ضوضاء وبطارية 30 ساعة - أسود", cat: "سماعات", price: 16499, stock: 7, rating: 4.9, reviews: 267, desc: "أفضل عزل ضوضاء في فئتها، بطارية 30 ساعة، ومكالمات نقية بأربعة ميكروفونات. خفيفة ومريحة طوال اليوم.", colors: ["#111827", "#d6d3d1"], img: "/products/headphones.jpg", sold: 1946, brand: "Sony", featured: true },
  { id: "p5", name: "Xiaomi باور بانك 20000 مللي أمبير شحن سريع 22.5 وات منفذ Type-C", cat: "شواحن وكابلات", price: 1099, old: 1399, stock: 88, rating: 4.5, reviews: 764, desc: "سعة تكفي شحن موبايلك 4 مرات، شاشة رقمية لنسبة الشحن، ومنفذا USB-C وUSB-A.", colors: ["#111827", "#f5f5f4"], img: "/products/powerbank.jpg", sold: 2423, brand: "Xiaomi" },
  { id: "p6", name: "Spigen جراب شفاف مقاوم للصدمات متوافق مع الشحن اللاسلكي", cat: "إكسسوارات موبايل", price: 449, old: 649, stock: 140, rating: 4.4, reviews: 913, desc: "شفافية تدوم بدون اصفرار، حواف ممتصة للصدمات، وتوافق كامل مع الشحن اللاسلكي المغناطيسي.", colors: ["#e7e5e4", "#111827", "#1d4ed8"], img: "/products/phonecase.jpg", sold: 331, brand: "Spigen" },
  { id: "p7", name: "JBL Flip 6 مكبر صوت بلوتوث محمول مقاوم للمياه IP67", cat: "صوتيات", price: 5499, old: 6299, stock: 22, rating: 4.7, reviews: 431, desc: "صوت قوي بباس عميق، مقاومة مياه IP67، وبطارية 12 ساعة. جاهز للبحر والحفلات.", colors: ["#1d4ed8", "#111827", "#1d4ed8"], img: "/products/speaker.jpg", sold: 1065, brand: "JBL", featured: true },
  { id: "p8", name: "Samsung Galaxy Tab A9 تابلت 8.7 بوصة 64 جيجا رام 4 جيجا Wi-Fi", cat: "أجهزة لوحية", price: 21999, stock: 6, rating: 4.8, reviews: 154, desc: "شاشة 8.7 بوصة، ذاكرة 64 جيجا مع إمكانية كارت ميموري، وبطارية 5100 مللي أمبير.", colors: ["#d6d3d1", "#1d4ed8", "#f9a8d4"], img: "/products/tablet.jpg", sold: 750, brand: "Samsung" },
  { id: "p9", name: "Baseus حامل موبايل مغناطيسي للسيارة دوران 360 درجة", cat: "إكسسوارات موبايل", price: 349, stock: 3, rating: 4.3, reviews: 388, desc: "مغناطيس قوي يثبت موبايلك في أصعب الطرق، دوران 360 درجة، وتركيب في ثواني بدون أدوات.", colors: ["#111827"], img: "/products/carmount.jpg", sold: 471, brand: "Baseus" },
  { id: "p10", name: "Xiaomi Smart Band 8 سوار ذكي شاشة AMOLED ومقاومة مياه 5ATM", cat: "ساعات ذكية", price: 4299, old: 4999, stock: 31, rating: 4.5, reviews: 602, desc: "شاشة AMOLED كبيرة 1.97 بوصة، بطارية حتى 20 يوم، وأكثر من 150 وضع رياضي وتتبع نوم دقيق.", colors: ["#111827", "#e7e5e4"], img: "/products/watch2.jpg", sold: 855, brand: "Xiaomi" },
  { id: "p11", name: "Ugreen كابل USB-C مضفر شحن سريع 100 وات طول 2 متر", cat: "شواحن وكابلات", price: 299, old: 399, stock: 210, rating: 4.6, reviews: 1104, desc: "نايلون مضفر يتحمل 30 ألف ثنية، شحن سريع 100 وات ونقل بيانات سريع، طول عملي 2 متر.", colors: ["#111827", "#f5f5f4"], img: "/products/cable.jpg", sold: 393, brand: "Ugreen" },
  { id: "p12", name: "KZ EDX سماعات أذن سلكية Hi-Res بميكروفون - أسود", cat: "سماعات", price: 799, stock: 47, rating: 4.4, reviews: 256, desc: "درايفر 10مم بصوت نقي وباس متوازن، مايك واضح للمكالمات، وتصميم مريح لا يسقط أثناء الحركة.", colors: ["#111827", "#f5f5f4"], img: "/products/wiredearbuds.jpg", sold: 2340, brand: "KZ" },
  { id: "p13", name: "Redragon K552 كيبورد ميكانيكي RGB مفاتيح زرقاء - أسود", cat: "كمبيوتر", price: 1899, old: 2399, stock: 26, rating: 4.6, reviews: 187, desc: "مفاتيح ميكانيكية هادية، إضاءة RGB، وتوصيل بلوتوث أو USB-C. مناسب للشغل والجيمينج.", colors: ["#111827","#e7e5e4"], img: "/products/keyboard.jpg", sold: 640, brand: "Redragon", featured: true },
  { id: "p14", name: "Logitech M331 ماوس لاسلكي صامت 2.4 جيجا هرتز", cat: "كمبيوتر", price: 549, old: 749, stock: 73, rating: 4.5, reviews: 429, desc: "نقرات صامتة، بطارية تعيش شهور، وتصميم مريح لليد في الشغل الطويل.", colors: ["#111827","#e7e5e4"], img: "/products/mouse.jpg", sold: 1180, brand: "Logitech" },
  { id: "p15", name: "Lenovo IdeaPad Slim 3 لابتوب 14 بوصة Core i5 رام 16 جيجا SSD 512 جيجا", cat: "كمبيوتر", price: 28999, old: 32500, stock: 5, rating: 4.7, reviews: 96, desc: "شاشة FHD، رام 16 جيجا وهارد SSD سريع 512 جيجا. مناسب للدراسة والشغل والبرمجة.", colors: ["#d6d3d1"], img: "/products/laptop.jpg", sold: 210, brand: "Lenovo", featured: true },
];

const SEED_ORDERS: Order[] = [
  { id: "VT-1042", customer: "أحمد سامي", phone: "01001234567", city: "القاهرة", address: "مدينة نصر، شارع مكرم عبيد", items: [{ name: "Anker Soundcore Liberty 4 سماعات بلوتوث لاسلكية بعزل ضوضاء ANC - أبيض", qty: 1, price: 12499 }], total: 12599, discount: 0, shipping: 100, pay: "عند الاستلام", status: "تم التسليم", date: daysAgo(6) },
  { id: "VT-1043", customer: "سارة محمود", phone: "01119876543", city: "الجيزة", address: "الدقي، شارع التحرير", items: [{ name: "Xiaomi Smart Band 8 سوار ذكي شاشة AMOLED ومقاومة مياه 5ATM", qty: 1, price: 4299 }, { name: "Spigen جراب شفاف مقاوم للصدمات متوافق مع الشحن اللاسلكي", qty: 2, price: 449 }], total: 5297, discount: 0, shipping: 100, pay: "بطاقة", status: "تم التسليم", date: daysAgo(5) },
  { id: "VT-1044", customer: "محمد خالد", phone: "01223334455", city: "الإسكندرية", address: "سموحة، شارع فوزي معاذ", items: [{ name: "JBL Flip 6 مكبر صوت بلوتوث محمول مقاوم للمياه IP67", qty: 1, price: 5499 }], total: 5049, discount: 550, shipping: 100, pay: "عند الاستلام", status: "تم الشحن", date: daysAgo(3) },
  { id: "VT-1045", customer: "نورهان علي", phone: "01065557788", city: "شبين الكوم", address: "شارع الجلاء، أمام الاستاد", items: [{ name: "Anker 735 شاحن سريع GaN 65 وات 3 منافذ USB-C/USB-A", qty: 1, price: 1299 }, { name: "Ugreen كابل USB-C مضفر شحن سريع 100 وات طول 2 متر", qty: 1, price: 299 }], total: 1698, discount: 0, shipping: 100, pay: "عند الاستلام", status: "قيد التجهيز", date: daysAgo(1) },
  { id: "VT-1046", customer: "كريم وليد", phone: "01559998877", city: "المنصورة", address: "حي الجامعة، شارع الجيش", items: [{ name: "Sony WH-1000XM5 سماعات رأس لاسلكية عزل ضوضاء وبطارية 30 ساعة - أسود", qty: 1, price: 16499 }], total: 16599, discount: 0, shipping: 100, pay: "بطاقة", status: "جديد", date: daysAgo(0) },
  { id: "VT-1047", customer: "هبة رضا", phone: "01007776655", city: "طنطا", address: "شارع البحر، برج النور", items: [{ name: "Xiaomi باور بانك 20000 مللي أمبير شحن سريع 22.5 وات منفذ Type-C", qty: 2, price: 1099 }], total: 2298, discount: 0, shipping: 100, pay: "عند الاستلام", status: "ملغي", date: daysAgo(2) },
];
const SEED_COUPONS: Coupon[] = [
  { code: "VOLT10", pct: 10, active: true },
  { code: "WELCOME15", pct: 15, active: true },
  { code: "OLD5", pct: 5, active: false },
];
const REVIEWS = [
  { name: "أحمد سامي", stars: 5, text: "وصلني في يومين والتغليف محترم، والمنتج أصلي زي الوصف بالظبط. تجربة شراء مريحة من أولها لآخرها." },
  { name: "سارة محمود", stars: 5, text: "كنت مترددة أطلب أونلاين، بس تتبع الطلب طمني وخدمة العملاء ردت بسرعة. أكيد هطلب تاني." },
  { name: "محمد خالد", stars: 4, text: "جودة ممتازة والسعر أقل من المحلات. الشحن اتأخر يوم عن المتوقع بس المنتج يستاهل." },
];

const statusTag = (s: string) => s === "جديد" ? "new" : s === "تم التسليم" ? "done" : s === "ملغي" ? "cancel" : "ship";

export default function Store() {
  const [view, setView] = useState("home");
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(SEED_ORDERS);
  const [coupons, setCoupons] = useState<Coupon[]>(SEED_COUPONS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favs, setFavs] = useState<string[]>([]);
  const [user, setUser] = useState<User>(null);
  const [sel, setSel] = useState<Product | null>(null);
  const [toast, setToast] = useState("");
  const [loaded, setLoaded] = useState(false);
  // shop filters
  const [q, setQ] = useState(""); const [cat, setCat] = useState("الكل");
  const [maxPrice, setMaxPrice] = useState(25000); const [sort, setSort] = useState("pop");
  const [onlyFav, setOnlyFav] = useState(false);
  // product page
  const [pColor, setPColor] = useState(""); const [pQty, setPQty] = useState(1);
  // cart/checkout
  const [coupon, setCoupon] = useState(""); const [applied, setApplied] = useState<Coupon | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", city: "القاهرة", address: "", pay: "عند الاستلام", card: "" });
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [auth, setAuth] = useState({ name: "", email: "", phone: "" });
  // admin
  const [adminTab, setAdminTab] = useState("overview");
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [adminPass, setAdminPass] = useState("");
  const [adminErr, setAdminErr] = useState("");
  const [editP, setEditP] = useState<Product | null>(null);
  const [newCoupon, setNewCoupon] = useState({ code: "", pct: 10 });
  const [left, setLeft] = useState("");
  useEffect(() => { const t = setInterval(() => { const end = new Date(); end.setHours(23,59,59,999); const d = Math.max(0, end.getTime() - Date.now()); const h = Math.floor(d/36e5), m = Math.floor(d%36e5/6e4), sec = Math.floor(d%6e4/1e3); setLeft([h,m,sec].map(x=>String(x).padStart(2,"0")).join(" : ")); }, 1000); return () => clearInterval(t); }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("volt-store-v2");
      if (raw) { const d = JSON.parse(raw); setProducts(d.products); setOrders(d.orders); setCoupons(d.coupons); setCart(d.cart); setFavs(d.favs); setUser(d.user); }
    } catch {}
    // hidden admin entry: ?admin=1 or #admin (no public links anywhere)
    if (new URLSearchParams(location.search).get("admin") === "1" || location.hash === "#admin") {
      if (sessionStorage.getItem("volt-admin") === "1") { setAdminAuthed(true); setView("admin"); }
      else setView("adminLogin");
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem("volt-store-v2", JSON.stringify({ products, orders, coupons, cart, favs, user }));
  }, [products, orders, coupons, cart, favs, user, loaded]);

  const say = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2600); };
  const go = (v: string) => { setView(v); window.scrollTo({ top: 0 }); };
  const openProduct = (p: Product) => { setSel(p); setPColor(p.colors[0]); setPQty(1); go("product"); };
  const cartCount = cart.reduce((a, c) => a + c.qty, 0);
  const cartLines = cart.map(c => ({ ...c, p: products.find(p => p.id === c.pid)! })).filter(l => l.p);
  const subtotal = cartLines.reduce((a, l) => a + l.p.price * l.qty, 0);
  const discount = applied ? Math.round(subtotal * applied.pct / 100) : 0;
  const shipping = subtotal === 0 || subtotal - discount >= 2000 ? 0 : 100;
  const total = subtotal - discount + shipping;

  const addCart = (p: Product, qty = 1, color?: string) => {
    if (p.stock <= 0) return say("المنتج غير متوفر حاليًا");
    const col = color || p.colors[0];
    setCart(prev => {
      const i = prev.findIndex(c => c.pid === p.id && c.color === col);
      if (i >= 0) { const n = [...prev]; n[i] = { ...n[i], qty: Math.min(n[i].qty + qty, p.stock) }; return n; }
      return [...prev, { pid: p.id, qty, color: col }];
    });
    say("اتضاف للسلة: " + p.name);
  };
  const toggleFav = (id: string) => setFavs(f => f.includes(id) ? f.filter(x => x !== id) : [...f, id]);

  const filtered = useMemo(() => {
    let list = products.filter(p =>
      (cat === "الكل" || p.cat === cat) && p.price <= maxPrice &&
      (!onlyFav || favs.includes(p.id)) &&
      (q.trim() === "" || p.name.includes(q.trim()) || p.cat.includes(q.trim())));
    if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "rate") list = [...list].sort((a, b) => b.rating - a.rating);
    if (sort === "pop") list = [...list].sort((a, b) => b.reviews - a.reviews);
    return list;
  }, [products, cat, maxPrice, q, sort, onlyFav, favs]);

  const applyCoupon = () => {
    const c = coupons.find(x => x.code.toUpperCase() === coupon.trim().toUpperCase() && x.active);
    if (c) { setApplied(c); say(`اتطبق كوبون ${c.code} بخصم ${c.pct}%`); }
    else say("الكوبون غير صحيح أو منتهي");
  };

  const placeOrder = () => {
    if (!form.name.trim() || form.phone.trim().length < 10 || !form.address.trim()) return say("كمّل بياناتك: الاسم ورقم موبايل صحيح والعنوان");
    if (form.pay === "بطاقة" && form.card.replace(/\s/g, "").length < 12) return say("ادخل رقم بطاقة تجريبي صحيح (12 رقم على الأقل)");
    const order: Order = {
      id: "VT-" + (1048 + orders.length), customer: form.name, phone: form.phone, city: form.city,
      address: form.address, items: cartLines.map(l => ({ name: l.p.name, qty: l.qty, price: l.p.price })),
      total, discount, shipping, pay: form.pay, status: "جديد", date: new Date().toISOString(),
    };
    setOrders([order, ...orders]);
    setProducts(ps => ps.map(p => { const l = cartLines.find(x => x.pid === p.id); return l ? { ...p, stock: Math.max(0, p.stock - l.qty) } : p; }));
    setCart([]); setApplied(null); setCoupon(""); setLastOrder(order); go("success");
  };

  const myOrders = user ? orders.filter(o => o.phone === user.phone || o.customer === user.name) : [];

  const ProductCard = ({ p }: { p: Product }) => (
    <div className="card">
      <div className="thumb">
        {p.old && <span className="badge">-{Math.round((1 - p.price / p.old) * 100)}%</span>}
        <button className={"fav" + (favs.includes(p.id) ? " on" : "")} onClick={() => toggleFav(p.id)} aria-label="مفضلة">♥</button>
        <img src={p.img} alt={p.name} loading="lazy" onClick={() => openProduct(p)} />
      </div>
      <div className="cardBody">
        <div className="brandLine">{p.brand}</div>
        <h3 onClick={() => openProduct(p)}>{p.name}</h3>
        <div className="rate"><span className="stars">★★★★★</span> {p.rating.toLocaleString("ar-EG")} <span className="mut">({p.reviews.toLocaleString("ar-EG")})</span></div>
        <div className="priceRow"><span className="price">{money(p.price)}</span>{p.old && <span className="old">{money(p.old)}</span>}</div>
        <div className="meta">{p.price >= 2000 ? "توصيل مجاني" : "شحن 100 ج.م"} · يباع بواسطة Volt</div>
        <div className={"stock" + (p.stock <= 5 ? " low" : "")}>{p.stock <= 0 ? "غير متوفر حاليًا" : p.stock <= 5 ? `باقي ${p.stock} قطعة فقط` : `اتباع ${p.sold.toLocaleString("ar-EG")}+`}</div>
        <button className="btn small wide" disabled={p.stock <= 0} onClick={() => addCart(p)}>أضف إلى عربة التسوق</button>
      </div>
    </div>
  );

  return (
    <div>
      <div className="strip">شحن مجاني للطلبات فوق 2,000 ج.م · دفع عند الاستلام · استرجاع خلال 14 يوم · خدمة العملاء 0100 123 4567</div>
      <header className="top">
        <div className="wrap topbar">
          <div className="logo" onClick={() => go("home")}>volt<span>.store</span></div>
          <div className="searchBox">
            <select value={cat} onChange={e => setCat(e.target.value)} aria-label="الفئة">{CATS.map(c => <option key={c}>{c}</option>)}</select>
            <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === "Enter") go("shop"); }} placeholder="بتدور على إيه؟" />
            <button onClick={() => go("shop")}>بحث</button>
          </div>
          <div className="hlinks">
            <button onClick={() => go("account")}><small>مرحبًا{user ? " " + user.name.split(" ")[0] : ""}</small><b>الحساب</b></button>
            <button onClick={() => go(user ? "orders" : "account")}><small>تتبع</small><b>طلباتي</b></button>
            <button onClick={() => { setOnlyFav(true); go("shop"); }}><small>المحفوظة</small><b>المفضلة{favs.length > 0 ? ` (${favs.length})` : ""}</b></button>
            <button className="cartBtn" onClick={() => go("cart")}>🛒<span>العربة</span>{cartCount > 0 && <i>{cartCount}</i>}</button>
          </div>
        </div>
        <div className="catstrip"><div className="wrap catstripIn">
          <button onClick={() => { setCat("الكل"); setOnlyFav(false); go("shop"); }}>☰ كل الفئات</button>
          {CATS.slice(1).map(c => <button key={c} onClick={() => { setCat(c); setOnlyFav(false); go("shop"); }}>{c}</button>)}
          <button className="dealLink" onClick={() => go("home")}>عروض اليوم</button>
          <span className="hotline">الخط الساخن 0100 123 4567</span>
        </div></div>
      </header>

      <main className="wrap">
        {view === "home" && (<>
          <div className="promoRow">
            <div className="promoMain" onClick={() => { setCat("سماعات"); go("shop"); }}>
              <img src="/products/hero.jpg" alt="عروض السماعات" />
              <div className="promoTxt"><span>حتى نهاية الأسبوع</span><b>خصومات على السماعات والساعات الذكية</b><em>تبدأ من 799 ج.م · كوبون VOLT10</em></div>
            </div>
            <div className="promoSide">
              {products.filter(p => ["p15","p7"].includes(p.id)).map(p => (
                <div key={p.id} className="miniPromo" onClick={() => openProduct(p)}>
                  <img src={p.img} alt={p.name} />
                  <div><span>{p.brand}</span><b>{p.name.split(" ").slice(0,4).join(" ")}</b><em>{money(p.price)}{p.old ? ` بدل ${money(p.old)}` : ""}</em></div>
                </div>
              ))}
              <div className="miniPromo plain"><div><span>الشحن</span><b>توصيل مجاني فوق 2,000 ج.م</b><em>دفع عند الاستلام · استرجاع 14 يوم</em></div></div>
            </div>
          </div>

          <div className="catChips">
            {CATS.slice(1).map(c => (
              <button key={c} onClick={() => { setCat(c); setOnlyFav(false); go("shop"); }}>
                <img src={`/products/${c === "سماعات" ? "headphones" : c === "ساعات ذكية" ? "smartwatch" : c === "شواحن وكابلات" ? "charger" : c === "صوتيات" ? "speaker" : c === "أجهزة لوحية" ? "tablet" : c === "كمبيوتر" ? "keyboard" : "phonecase"}.jpg`} alt={c} />
                <span>{c}</span>
              </button>
            ))}
          </div>

          <section className="block">
            <div className="secHead"><h2>عروض اليوم</h2><span className="countdown">ينتهي خلال {left || "00 : 00 : 00"}</span><button onClick={() => go("shop")}>شوف الكل ‹</button></div>
            <div className="grid dense">{products.filter(p => p.old).slice(0, 10).map(p => <ProductCard key={p.id} p={p} />)}</div>
          </section>

          <section className="block">
            <div className="secHead"><h2>الأكثر مبيعًا</h2><button onClick={() => go("shop")}>شوف الكل ‹</button></div>
            <div className="grid dense">{[...products].sort((a,b) => b.sold - a.sold).slice(0, 5).map(p => <ProductCard key={p.id} p={p} />)}</div>
          </section>

          <div className="brandStrip">
            <span>تسوق حسب الماركة:</span>
            {["Anker","Sony","Samsung","Xiaomi","JBL","Logitech","Lenovo","Baseus"].map(b => <button key={b} onClick={() => { setQ(b); setCat("الكل"); go("shop"); }}>{b}</button>)}
          </div>

          <section className="block">
            <div className="secHead"><h2>وصل حديثًا</h2><button onClick={() => go("shop")}>شوف الكل ‹</button></div>
            <div className="grid dense">{products.slice(-5).reverse().map(p => <ProductCard key={p.id} p={p} />)}</div>
          </section>

          <div className="svcRow">
            <div><b>دفع عند الاستلام</b><span>كاش أو كارت عند الباب</span></div>
            <div><b>ضمان سنة</b><span>على كل الأجهزة بفاتورة</span></div>
            <div><b>استرجاع 14 يوم</b><span>لو المنتج وصلك فيه عيب</span></div>
            <div><b>توصيل 2-4 أيام</b><span>لجميع المحافظات</span></div>
          </div>
        </>)}

        {view === "shop" && (<section>
          <h2 className="sec">{onlyFav ? "منتجاتي المفضلة" : "كل المنتجات"}</h2>
          <p className="sub">{filtered.length} منتج — ابحث وفلتر ورتب براحتك.</p>
          <div className="filters">
            <div className="field"><label>ابحث عن منتج</label><input value={q} onChange={e => setQ(e.target.value)} placeholder="مثال: سماعات، ساعة، شاحن..." /></div>
            <div className="field"><label>الفئة</label><select value={cat} onChange={e => setCat(e.target.value)}>{CATS.map(c => <option key={c}>{c}</option>)}</select></div>
            <div className="field"><label>أقصى سعر: {money(maxPrice)}</label><input type="range" min={300} max={25000} step={100} value={maxPrice} onChange={e => setMaxPrice(+e.target.value)} /></div>
            <div className="field"><label>الترتيب</label><select value={sort} onChange={e => setSort(e.target.value)}>
              <option value="pop">الأكثر شعبية</option><option value="low">السعر: من الأقل</option>
              <option value="high">السعر: من الأعلى</option><option value="rate">الأعلى تقييمًا</option></select></div>
            {onlyFav && <button className="btn ghost" onClick={() => setOnlyFav(false)}>عرض الكل</button>}
          </div>
          {filtered.length === 0
            ? <div className="empty"><h3>مفيش منتجات مطابقة</h3><p>جرب توسع نطاق السعر أو تغير كلمة البحث.</p></div>
            : <div className="grid">{filtered.map(p => <ProductCard key={p.id} p={p} />)}</div>}
        </section>)}

        {view === "product" && sel && (<section>
          <button className="btn ghost small" onClick={() => go("shop")}>← رجوع للمنتجات</button>
          <div className="two" style={{ marginTop: 20 }}>
            <div className="thumb" style={{ height: 420, border: "1px solid var(--line)" }}>
              {sel.old && <span className="badge">خصم {Math.round((1 - sel.price / sel.old) * 100)}%</span>}
              <img src={sel.img} alt={sel.name} className="bigImg" />
            </div>
            <div>
              <span className="cat">{sel.cat}</span>
              <h2 style={{ fontSize: 32, margin: "8px 0" }}>{sel.name}</h2>
              <div className="rate">★ {sel.rating.toLocaleString("ar-EG")} <span>({sel.reviews.toLocaleString("ar-EG")} تقييم)</span></div>
              <p style={{ color: "var(--muted)", lineHeight: 2 }}>{sel.desc}</p>
              <div className="priceRow"><span className="price" style={{ fontSize: 30 }}>{money(sel.price)}</span>{sel.old && <span className="old">{money(sel.old)}</span>}</div>
              <div className="field" style={{ marginBottom: 14 }}><label>اللون</label>
                <div className="row">{sel.colors.map(c => <button key={c} className={"colorDot" + (pColor === c ? " on" : "")} style={{ background: c }} onClick={() => setPColor(c)} aria-label="لون" />)}</div>
              </div>
              <div className="row">
                <span className="qty"><button onClick={() => setPQty(Math.max(1, pQty - 1))}>−</button><b>{pQty}</b><button onClick={() => setPQty(Math.min(sel.stock, pQty + 1))}>+</button></span>
                <button className="btn" disabled={sel.stock <= 0} onClick={() => addCart(sel, pQty, pColor)}>أضف للسلة</button>
                <button className="btn ghost" onClick={() => { addCart(sel, pQty, pColor); go("cart"); }}>اشتري دلوقتي</button>
                <button className="iconbtn" onClick={() => toggleFav(sel.id)}>{favs.includes(sel.id) ? "♥ في المفضلة" : "♡ مفضلة"}</button>
              </div>
              <p className={"stock" + (sel.stock <= 5 ? " low" : "")} style={{ marginTop: 14 }}>
                {sel.stock <= 0 ? "غير متوفر حاليًا" : sel.stock <= 5 ? `الحق! باقي ${sel.stock} قطعة بس` : "متوفر — يتشحن خلال 24 ساعة"} · ضمان سنة · استرجاع 14 يوم
              </p>
            </div>
          </div>
          <section>
            <h2 className="sec">تقييمات العملاء</h2>
            <div className="panel">{REVIEWS.map((r, i) => (<div key={i} className="review"><b>{r.name}</b> <span className="rate">{"★".repeat(r.stars)}</span><p>{r.text}</p></div>))}</div>
          </section>
          <section>
            <h2 className="sec">منتجات مشابهة</h2><p className="sub">ممكن تعجبك كمان.</p>
            <div className="grid">{products.filter(p => p.cat === sel.cat && p.id !== sel.id).concat(products.filter(p => p.cat !== sel.cat)).slice(0, 4).map(p => <ProductCard key={p.id} p={p} />)}</div>
          </section>
        </section>)}

        {view === "cart" && (<section>
          <h2 className="sec">سلة الشراء</h2><p className="sub">{cartCount} قطعة في السلة.</p>
          {cartLines.length === 0 ? (
            <div className="empty"><h3>سلتك فاضية</h3><p>لسه ما اخترتش حاجة. شوف عروض الأسبوع يمكن يعجبك حاجة.</p>
              <button className="btn" onClick={() => go("shop")}>ابدأ التسوق</button></div>
          ) : (<div className="two">
            <div className="panel">
              {cartLines.map(l => (
                <div key={l.pid + l.color} className="cartItem">
                  <div className="thumb sm"><img src={l.p.img} alt={l.p.name} /></div>
                  <div style={{ flex: 1 }}><b>{l.p.name}</b><div className="stock">اللون: <span style={{ display: "inline-block", width: 12, height: 12, borderRadius: "50%", background: l.color, verticalAlign: "middle" }} /></div>
                    <div className="price" style={{ fontSize: 17 }}>{money(l.p.price * l.qty)}</div></div>
                  <span className="qty"><button onClick={() => setCart(cart.map(c => c.pid === l.pid && c.color === l.color ? { ...c, qty: Math.max(1, c.qty - 1) } : c))}>−</button><b>{l.qty}</b>
                    <button onClick={() => setCart(cart.map(c => c.pid === l.pid && c.color === l.color ? { ...c, qty: Math.min(l.p.stock, c.qty + 1) } : c))}>+</button></span>
                  <button className="btn danger small" onClick={() => setCart(cart.filter(c => !(c.pid === l.pid && c.color === l.color)))}>حذف</button>
                </div>
              ))}
            </div>
            <div className="panel">
              <h3 style={{ marginTop: 0 }}>ملخص الطلب</h3>
              <div className="row" style={{ marginBottom: 14 }}>
                <input style={{ flex: 1 }} value={coupon} onChange={e => setCoupon(e.target.value)} placeholder="كوبون خصم (جرّب VOLT10)" />
                <button className="btn ghost small" onClick={applyCoupon}>تطبيق</button>
              </div>
              <div className="line"><span>المجموع الفرعي</span><b>{money(subtotal)}</b></div>
              {discount > 0 && <div className="line"><span>خصم الكوبون</span><b style={{ color: "var(--em2)" }}>-{money(discount)}</b></div>}
              <div className="line"><span>الشحن</span><b>{shipping === 0 ? "مجاني" : money(shipping)}</b></div>
              <div className="line total"><span>الإجمالي</span><span>{money(total)}</span></div>
              <button className="btn" style={{ width: "100%", marginTop: 16 }} onClick={() => { if (user) setForm(f => ({ ...f, name: user.name, phone: user.phone })); go("checkout"); }}>إتمام الشراء</button>
              <button className="btn ghost" style={{ width: "100%", marginTop: 10 }} onClick={() => go("shop")}>كمّل تسوق</button>
            </div>
          </div>)}
        </section>)}

        {view === "checkout" && (<section>
          <h2 className="sec">إتمام الطلب</h2><p className="sub">خطوة واحدة ويبقى طلبك في الطريق.</p>
          <div className="two">
            <div className="panel">
              <h3 style={{ marginTop: 0 }}>بيانات التوصيل</h3>
              <div className="formGrid">
                <div className="field"><label>الاسم بالكامل</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="مثال: عبدالرحمن مصطفى" /></div>
                <div className="field"><label>رقم الموبايل</label><input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="01xxxxxxxxx" /></div>
                <div className="field"><label>المحافظة</label><select value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}>
                  {["القاهرة", "الجيزة", "الإسكندرية", "المنوفية", "الدقهلية", "الغربية", "أخرى"].map(c => <option key={c}>{c}</option>)}</select></div>
                <div className="field"><label>العنوان بالتفصيل</label><input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="الشارع، رقم العمارة، علامة مميزة" /></div>
              </div>
              <h3>طريقة الدفع</h3>
              <div className="formGrid">
                <div className={"payOpt" + (form.pay === "عند الاستلام" ? " on" : "")} onClick={() => setForm({ ...form, pay: "عند الاستلام" })}><b>الدفع عند الاستلام</b><span className="stock">كاش أو كارت عند الباب</span></div>
                <div className={"payOpt" + (form.pay === "بطاقة" ? " on" : "")} onClick={() => setForm({ ...form, pay: "بطاقة" })}><b>بطاقة بنكية</b><span className="stock">دفع تجريبي آمن</span></div>
              </div>
              {form.pay === "بطاقة" && (
                <div className="field" style={{ marginTop: 14 }}><label>رقم البطاقة (تجريبي — أي 12 رقم أو أكثر)</label>
                  <input value={form.card} onChange={e => setForm({ ...form, card: e.target.value })} placeholder="4242 4242 4242 4242" dir="ltr" style={{ textAlign: "left" }} /></div>
              )}
            </div>
            <div className="panel">
              <h3 style={{ marginTop: 0 }}>طلبك</h3>
              {cartLines.map(l => <div key={l.pid + l.color} className="line"><span>{l.p.name} × {l.qty}</span><b>{money(l.p.price * l.qty)}</b></div>)}
              {discount > 0 && <div className="line"><span>خصم الكوبون</span><b style={{ color: "var(--em2)" }}>-{money(discount)}</b></div>}
              <div className="line"><span>الشحن</span><b>{shipping === 0 ? "مجاني" : money(shipping)}</b></div>
              <div className="line total"><span>الإجمالي</span><span>{money(total)}</span></div>
              <button className="btn" style={{ width: "100%", marginTop: 16 }} disabled={cartLines.length === 0} onClick={placeOrder}>تأكيد الطلب</button>
              <p className="stock" style={{ marginTop: 12 }}>بالضغط على تأكيد الطلب أنت موافق على سياسة الاسترجاع خلال 14 يوم.</p>
            </div>
          </div>
        </section>)}

        {view === "success" && lastOrder && (<section>
          <div className="panel" style={{ textAlign: "center", padding: 48 }}>
            <div style={{ fontSize: 58, color: "var(--em)" }}>✓</div>
            <h2>تم استلام طلبك يا {lastOrder.customer.split(" ")[0]}!</h2>
            <p style={{ color: "var(--muted)", lineHeight: 2 }}>رقم الطلب <b style={{ color: "var(--em2)" }}>{lastOrder.id}</b> — الإجمالي {money(lastOrder.total)} ({lastOrder.pay}).<br />
              هنكلمك على {lastOrder.phone} للتأكيد، والتوصيل المتوقع خلال 2–4 أيام عمل.</p>
            <div className="row" style={{ justifyContent: "center", marginTop: 18 }}>
              <button className="btn" onClick={() => go(user ? "orders" : "account")}>تتبع طلبي</button>
              <button className="btn ghost" onClick={() => go("shop")}>كمّل تسوق</button>
            </div>
          </div>
        </section>)}

        {view === "account" && (<section>
          <h2 className="sec">حسابي</h2><p className="sub">حساب محلي تجريبي — بياناتك محفوظة على جهازك بس.</p>
          {user ? (
            <div className="panel" style={{ maxWidth: 560 }}>
              <h3 style={{ marginTop: 0 }}>أهلًا، {user.name}</h3>
              <div className="line"><span>الإيميل</span><b>{user.email}</b></div>
              <div className="line"><span>الموبايل</span><b>{user.phone}</b></div>
              <div className="line"><span>عدد طلباتي</span><b>{myOrders.length}</b></div>
              <div className="row" style={{ marginTop: 18 }}>
                <button className="btn" onClick={() => go("orders")}>طلباتي</button>
                <button className="btn ghost" onClick={() => { setUser(null); say("تم تسجيل الخروج"); }}>تسجيل الخروج</button>
              </div>
            </div>
          ) : (
            <div className="panel" style={{ maxWidth: 560 }}>
              <h3 style={{ marginTop: 0 }}>إنشاء حساب / تسجيل دخول</h3>
              <div className="formGrid">
                <div className="field full"><label>الاسم بالكامل</label><input value={auth.name} onChange={e => setAuth({ ...auth, name: e.target.value })} /></div>
                <div className="field"><label>الإيميل</label><input value={auth.email} onChange={e => setAuth({ ...auth, email: e.target.value })} placeholder="you@mail.com" /></div>
                <div className="field"><label>رقم الموبايل</label><input value={auth.phone} onChange={e => setAuth({ ...auth, phone: e.target.value })} placeholder="01xxxxxxxxx" /></div>
              </div>
              <button className="btn" style={{ marginTop: 18 }} onClick={() => {
                if (!auth.name.trim() || !auth.email.includes("@") || auth.phone.trim().length < 10) return say("كمّل الاسم وإيميل صحيح ورقم موبايل صحيح");
                setUser(auth); say("أهلًا بيك في Volt Store — فولت ستور"); go("orders");
              }}>دخول</button>
            </div>
          )}
        </section>)}

        {view === "orders" && (<section>
          <h2 className="sec">طلباتي</h2><p className="sub">تابع حالة كل طلب من الاستلام للتسليم.</p>
          {!user ? <div className="empty"><h3>سجل دخولك الأول</h3><button className="btn" onClick={() => go("account")}>تسجيل الدخول</button></div>
            : myOrders.length === 0 ? <div className="empty"><h3>لسه معندكش طلبات</h3><p>أول طلب ليك هيظهر هنا وتقدر تتبعه.</p><button className="btn" onClick={() => go("shop")}>ابدأ التسوق</button></div>
            : myOrders.map(o => {
              const step = Math.max(0, STATUSES.indexOf(o.status));
              return (<div key={o.id} className="panel" style={{ marginBottom: 16 }}>
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <b>طلب {o.id}</b><span className={"tag " + statusTag(o.status)}>{o.status}</span>
                </div>
                <p className="stock">{new Date(o.date).toLocaleDateString("ar-EG")} · {o.city} · {o.pay} · الإجمالي {money(o.total)}</p>
                {o.items.map((it, i) => <div key={i} className="line"><span>{it.name} × {it.qty}</span><b>{money(it.price * it.qty)}</b></div>)}
                {o.status !== "ملغي" && <div className="timeline">{STATUSES.slice(0, 4).map((s, i) => <div key={s} className={i <= step ? "on" : ""}>{s}</div>)}</div>}
              </div>);
            })}
        </section>)}


        {view === "adminLogin" && (
          <section style={{ maxWidth: 420, margin: "60px auto" }}>
            <div className="panel">
              <h2 className="sec" style={{ marginTop: 0 }}>دخول الإدارة</h2>
              <p className="sub">الصفحة دي للإدارة بس. ادخل كلمة السر عشان تكمل.</p>
              <div className="field full"><label>كلمة السر</label>
                <input type="password" value={adminPass} autoFocus
                  onChange={e => { setAdminPass(e.target.value); setAdminErr(""); }}
                  onKeyDown={e => { if (e.key === "Enter") document.getElementById("adminLoginBtn")?.click(); }}
                  placeholder="••••••••" /></div>
              {adminErr && <p style={{ color: "var(--red)", fontWeight: 700 }}>{adminErr}</p>}
              <button id="adminLoginBtn" className="btn wide" style={{ marginTop: 14 }} onClick={() => {
                if (adminPass === "volt2026") {
                  sessionStorage.setItem("volt-admin", "1");
                  setAdminAuthed(true); setAdminPass(""); setAdminErr(""); go("admin");
                } else setAdminErr("كلمة السر غلط، جرّب تاني.");
              }}>دخول</button>
              <button className="btn ghost wide" style={{ marginTop: 10 }} onClick={() => { history.replaceState(null, "", location.pathname); go("home"); }}>رجوع للمتجر</button>
            </div>
          </section>
        )}

        {view === "admin" && adminAuthed && (() => {
          const valid = orders.filter(o => o.status !== "ملغي");
          const revenue = valid.reduce((a, o) => a + o.total, 0);
          const customers = Object.values(orders.reduce((acc: any, o) => {
            acc[o.phone] = acc[o.phone] || { name: o.customer, phone: o.phone, city: o.city, count: 0, spent: 0 };
            acc[o.phone].count++; if (o.status !== "ملغي") acc[o.phone].spent += o.total; return acc;
          }, {})) as any[];
          const days = [...Array(7)].map((_, i) => {
            const d = new Date(Date.now() - (6 - i) * 864e5);
            const sum = valid.filter(o => new Date(o.date).toDateString() === d.toDateString()).reduce((a, o) => a + o.total, 0);
            return { label: d.toLocaleDateString("ar-EG", { weekday: "short" }), sum };
          });
          const maxDay = Math.max(1, ...days.map(d => d.sum));
          const lowStock = products.filter(p => p.stock <= 5);
          return (<section>
            <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
              <h2 className="sec">داش بورد الإدارة</h2>
              <button className="btn ghost small" onClick={() => { sessionStorage.removeItem("volt-admin"); setAdminAuthed(false); history.replaceState(null, "", location.pathname); go("home"); }}>تسجيل الخروج</button>
            </div>
            <p className="sub">كل اللي بيحصل في المتجر في مكان واحد — والطلبات الجديدة من واجهة العميل بتظهر هنا فورًا.</p>
            <div className="tabs">
              {[["overview", "نظرة عامة"], ["products", "المنتجات"], ["orders", "الطلبات"], ["customers", "العملاء"], ["coupons", "الكوبونات"]].map(([k, label]) =>
                <button key={k} className={adminTab === k ? "on" : ""} onClick={() => setAdminTab(k)}>{label}</button>)}
            </div>

            {adminTab === "overview" && (<>
              <div className="kpis">
                <div className="kpi"><span>إجمالي المبيعات</span><b>{money(revenue)}</b></div>
                <div className="kpi"><span>عدد الطلبات</span><b>{orders.length}</b></div>
                <div className="kpi"><span>طلبات جديدة</span><b>{orders.filter(o => o.status === "جديد").length}</b></div>
                <div className="kpi"><span>المنتجات</span><b>{products.length}</b></div>
                <div className="kpi"><span>العملاء</span><b>{customers.length}</b></div>
                <div className="kpi"><span>تنبيه مخزون</span><b style={{ color: lowStock.length ? "var(--amber)" : undefined }}>{lowStock.length}</b></div>
              </div>
              <div className="two">
                <div className="panel">
                  <h3 style={{ marginTop: 0 }}>مبيعات آخر 7 أيام</h3>
                  <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 190, paddingTop: 10 }}>
                    {days.map((d, i) => (
                      <div key={i} style={{ flex: 1, textAlign: "center" }} title={money(d.sum)}>
                        <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 6 }}>{d.sum ? Math.round(d.sum / 1000) + "k" : ""}</div>
                        <div style={{ height: Math.max(6, d.sum / maxDay * 130), background: "linear-gradient(180deg,var(--em2),#1d4ed8)", borderRadius: "8px 8px 0 0" }} />
                        <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 8 }}>{d.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="panel">
                  <h3 style={{ marginTop: 0 }}>تنبيهات المخزون</h3>
                  {lowStock.length === 0 ? <p className="stock">المخزون تمام، مفيش منتجات قربت تخلص.</p>
                    : lowStock.map(p => <div key={p.id} className="line"><span>{p.name}</span><b style={{ color: "var(--amber)" }}>باقي {p.stock}</b></div>)}
                  <h3>أحدث الطلبات</h3>
                  {orders.slice(0, 4).map(o => <div key={o.id} className="line"><span>{o.id} — {o.customer}</span><span className={"tag " + statusTag(o.status)}>{o.status}</span></div>)}
                </div>
              </div>
            </>)}

            {adminTab === "products" && (<div className="panel">
              <div className="row" style={{ justifyContent: "space-between", marginBottom: 14 }}>
                <h3 style={{ margin: 0 }}>إدارة المنتجات ({products.length})</h3>
                <button className="btn small" onClick={() => setEditP({ id: "p" + Date.now(), name: "", cat: "سماعات", price: 999, stock: 10, rating: 4.5, reviews: 0, desc: "", colors: ["#111827"], img: "/products/earbuds.jpg", sold: 0, brand: "" })}>+ منتج جديد</button>
              </div>
              <div style={{ overflowX: "auto" }}><table>
                <thead><tr><th>المنتج</th><th>الفئة</th><th>السعر</th><th>المخزون</th><th>التقييم</th><th></th></tr></thead>
                <tbody>{products.map(p => (
                  <tr key={p.id}><td><b>{p.name}</b></td><td>{p.cat}</td><td>{money(p.price)}</td>
                    <td style={{ color: p.stock <= 5 ? "var(--amber)" : undefined, fontWeight: p.stock <= 5 ? 800 : 400 }}>{p.stock}</td>
                    <td>★ {p.rating}</td>
                    <td><div className="row">
                      <button className="btn ghost small" onClick={() => setEditP({ ...p })}>تعديل</button>
                      <button className="btn danger small" onClick={() => { if (confirm("حذف المنتج نهائيًا؟")) { setProducts(products.filter(x => x.id !== p.id)); say("اتحذف المنتج"); } }}>حذف</button>
                    </div></td></tr>
                ))}</tbody>
              </table></div>
            </div>)}

            {adminTab === "orders" && (<div className="panel">
              <h3 style={{ marginTop: 0 }}>إدارة الطلبات ({orders.length})</h3>
              <div style={{ overflowX: "auto" }}><table>
                <thead><tr><th>رقم الطلب</th><th>العميل</th><th>المنتجات</th><th>الإجمالي</th><th>الدفع</th><th>الحالة</th></tr></thead>
                <tbody>{orders.map(o => (
                  <tr key={o.id}><td><b>{o.id}</b><div className="stock">{new Date(o.date).toLocaleDateString("ar-EG")}</div></td>
                    <td>{o.customer}<div className="stock">{o.phone} · {o.city}</div></td>
                    <td>{o.items.map(it => `${it.name} ×${it.qty}`).join("، ")}</td>
                    <td>{money(o.total)}</td><td>{o.pay}</td>
                    <td><select value={o.status} onChange={e => { setOrders(orders.map(x => x.id === o.id ? { ...x, status: e.target.value } : x)); say(`طلب ${o.id} بقى: ${e.target.value}`); }}>
                      {STATUSES.map(s => <option key={s}>{s}</option>)}</select></td></tr>
                ))}</tbody>
              </table></div>
            </div>)}

            {adminTab === "customers" && (<div className="panel">
              <h3 style={{ marginTop: 0 }}>العملاء ({customers.length})</h3>
              <div style={{ overflowX: "auto" }}><table>
                <thead><tr><th>الاسم</th><th>الموبايل</th><th>المدينة</th><th>الطلبات</th><th>إجمالي المشتريات</th></tr></thead>
                <tbody>{customers.map((c: any) => (
                  <tr key={c.phone}><td><b>{c.name}</b></td><td>{c.phone}</td><td>{c.city}</td><td>{c.count}</td><td>{money(c.spent)}</td></tr>
                ))}</tbody>
              </table></div>
            </div>)}

            {adminTab === "coupons" && (<div className="panel">
              <h3 style={{ marginTop: 0 }}>كوبونات الخصم</h3>
              <div className="row" style={{ marginBottom: 16 }}>
                <input value={newCoupon.code} onChange={e => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })} placeholder="كود الكوبون" />
                <input type="number" min={1} max={90} value={newCoupon.pct} onChange={e => setNewCoupon({ ...newCoupon, pct: +e.target.value })} style={{ width: 110 }} />
                <span className="stock">% خصم</span>
                <button className="btn small" onClick={() => {
                  if (!newCoupon.code.trim()) return say("اكتب كود الكوبون");
                  setCoupons([{ code: newCoupon.code.trim(), pct: newCoupon.pct, active: true }, ...coupons]);
                  setNewCoupon({ code: "", pct: 10 }); say("اتضاف الكوبون");
                }}>إضافة كوبون</button>
              </div>
              <table><thead><tr><th>الكود</th><th>الخصم</th><th>الحالة</th><th></th></tr></thead>
                <tbody>{coupons.map(c => (
                  <tr key={c.code}><td><b>{c.code}</b></td><td>{c.pct}%</td>
                    <td><span className={"tag " + (c.active ? "done" : "cancel")}>{c.active ? "فعّال" : "موقوف"}</span></td>
                    <td><div className="row">
                      <button className="btn ghost small" onClick={() => setCoupons(coupons.map(x => x.code === c.code ? { ...x, active: !x.active } : x))}>{c.active ? "إيقاف" : "تفعيل"}</button>
                      <button className="btn danger small" onClick={() => setCoupons(coupons.filter(x => x.code !== c.code))}>حذف</button>
                    </div></td></tr>
                ))}</tbody></table>
            </div>)}
          </section>);
        })()}
      </main>
      <footer className="foot"><div className="wrap footGrid">
        <div><div className="logo">V<b>O</b>LT<small>STORE</small></div><p>متجر إلكترونيات وإكسسوارات. منتجات أصلية بضمان، ودفع عند الاستلام.</p></div>
        <div><h4>خدمة العملاء</h4><a>تتبع طلبك</a><a>سياسة الاسترجاع والاستبدال</a><a>الضمان والصيانة</a><a>الأسئلة الشائعة</a></div>
        <div><h4>عن المتجر</h4><a>من نحن</a><a>فروعنا</a><a>الشروط والأحكام</a><a>سياسة الخصوصية</a></div>
        <div><h4>تواصل معانا</h4><p>الخط الساخن: 0100 123 4567<br/>واتساب: 0100 123 4567<br/>الإيميل: support@voltstore.example<br/>العنوان: شارع الجلاء، شبين الكوم، المنوفية<br/>يوميًا من 10 صباحًا لـ 10 مساءً</p></div>
      </div><div className="wrap copy">© 2026 Volt Store — جميع الحقوق محفوظة · الأسعار شاملة ضريبة القيمة المضافة</div></footer>



      {editP && (
        <div className="modalBg" onClick={() => setEditP(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>{products.some(p => p.id === editP.id) ? "تعديل منتج" : "منتج جديد"}</h3>
            <div className="formGrid">
              <div className="field full"><label>اسم المنتج</label><input value={editP.name} onChange={e => setEditP({ ...editP, name: e.target.value })} /></div>
              <div className="field"><label>الفئة</label><select value={editP.cat} onChange={e => setEditP({ ...editP, cat: e.target.value })}>{CATS.slice(1).map(c => <option key={c}>{c}</option>)}</select></div>
              <div className="field"><label>صورة المنتج</label><select value={editP.img} onChange={e => setEditP({ ...editP, img: e.target.value })}>{["earbuds","smartwatch","charger","headphones","powerbank","phonecase","speaker","tablet","carmount","watch2","cable","wiredearbuds","keyboard","mouse","laptop"].map(n => <option key={n} value={`/products/${n}.jpg`}>{n}</option>)}</select></div>
              <div className="field"><label>السعر (ج.م)</label><input type="number" value={editP.price} onChange={e => setEditP({ ...editP, price: +e.target.value })} /></div>
              <div className="field"><label>السعر قبل الخصم (اختياري)</label><input type="number" value={editP.old || ""} onChange={e => setEditP({ ...editP, old: +e.target.value || undefined })} /></div>
              <div className="field"><label>المخزون</label><input type="number" value={editP.stock} onChange={e => setEditP({ ...editP, stock: +e.target.value })} /></div>
              <div className="field"><label>مميز في الرئيسية؟</label><select value={editP.featured ? "yes" : "no"} onChange={e => setEditP({ ...editP, featured: e.target.value === "yes" })}><option value="no">لا</option><option value="yes">أيوه</option></select></div>
              <div className="field full"><label>الوصف</label><textarea rows={3} value={editP.desc} onChange={e => setEditP({ ...editP, desc: e.target.value })} /></div>
            </div>
            <div className="row" style={{ marginTop: 20 }}>
              <button className="btn" onClick={() => {
                if (!editP.name.trim() || editP.price <= 0) return say("اكتب اسم المنتج وسعر صحيح");
                setProducts(ps => ps.some(p => p.id === editP.id) ? ps.map(p => p.id === editP.id ? editP : p) : [editP, ...ps]);
                setEditP(null); say("اتحفظ المنتج");
              }}>حفظ</button>
              <button className="btn ghost" onClick={() => setEditP(null)}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
