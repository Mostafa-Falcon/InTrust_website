"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  ArrowLeft, Award, Check, CheckCircle2, ChevronDown, Download,
  MapPin, Menu, MessageCircle, Package, Route, ShieldCheck,
  Smartphone, Sparkles, Wallet, X, CarFront, Plane, Headphones,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { supabase } from "@/lib/supabaseClient";

const DEFAULT_APK_URL =
  process.env.NEXT_PUBLIC_APP_DOWNLOAD_URL ||
  "https://kgakvohamxyksxbigxhk.supabase.co/storage/v1/object/public/app-releases/InTrust_App.apk";
const DEFAULT_IOS_URL = process.env.NEXT_PUBLIC_IOS_DOWNLOAD_URL || "";

const faqs = [
  {
    q: "كيف أحجز رحلة من خلال InTrust؟",
    a: "أنشئ حسابك من التطبيق، ثم اختر خدمة الرحلات وحدد نقطة الانطلاق والوجهة وموعد الرحلة. يظهر السعر وفق قواعد التسعير المعتمدة داخل المنصة قبل تأكيد الطلب.",
  },
  {
    q: "كيف أستفيد من خدمة المطارات وأضف رقم الرحلة الجوية؟",
    a: "عند اختيار الانطلاق من أي مطار أو التوجه إلى مطار برج العرب، يظهر لك حقل رقم الرحلة الجوية لمتابعة موعد الوصول بدقة وتجهيز السائق في الوقت المناسب.",
  },
  {
    q: "كيف ينضم السائق إلى InTrust؟",
    a: "قدّم طلب الانضمام من هذه الصفحة، ثم أكمل تأكيد الحساب ورفع المستندات المطلوبة من تطبيق InTrust. يبدأ استقبال الرحلات بعد مراجعة المستندات واعتماد الحساب.",
  },
  {
    q: "ما رسوم قبول الرحلة للسائق؟",
    a: "يُخصم 50 جنيهًا من محفظة السائق عند قبول الرحلة. يجب أن يكون الرصيد كافيًا قبل القبول. وعند إلغاء الرحلة قبل بدء تنفيذها، تُعاد رسوم القبول إلى المحفظة وفق آلية المنصة.",
  },
  {
    q: "كيف يحصل العميل والسائق على النقاط؟",
    a: "تُضاف 10 نقاط للعميل و10 نقاط للسائق عند اكتمال الرحلة بنجاح، بالإضافة إلى 50 نقطة مكافأة دعوة صديق بعد إتمام أول رحلة له.",
  },
  {
    q: "هل يتوفر التطبيق لهواتف Android وiPhone؟",
    a: "نعم، يمكنك التبديل في قسم التحميل بين نسخة Android المباشرة ونسخة iPhone (iOS)، كما يمكنك مسح كود QR أو طباعته للمشاركة والدعاية.",
  },
];

function SectionLabel({ children }: { children: ReactNode }) {
  return <span className="section-label">{children}</span>;
}

export default function Home() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [accountType, setAccountType] = useState<"driver" | "customer">("driver");
  const [lastCreatedRole, setLastCreatedRole] = useState<"driver" | "customer">("driver");
  const [selectedPlatform, setSelectedPlatform] = useState<"android" | "ios">("android");
  const [androidUrl, setAndroidUrl] = useState(DEFAULT_APK_URL);
  const [iosUrl, setIosUrl] = useState(DEFAULT_IOS_URL);
  const [whatsappNumber, setWhatsappNumber] = useState(
    process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || "",
  );

  useEffect(() => {
    let active = true;
    async function loadRemoteSettings() {
      if (!supabase) return;
      try {
        const { data } = await supabase
          .from("app_settings")
          .select("key, value")
          .in("key", ["app_download_url", "ios_download_url", "support_whatsapp"]);
        if (!active || !data) return;
        for (const row of data) {
          const val = (row.value as string | null)?.trim() || "";
          if (row.key === "app_download_url" && val) setAndroidUrl(val);
          if (row.key === "ios_download_url" && val) setIosUrl(val);
          if (row.key === "support_whatsapp" && val) setWhatsappNumber(val);
        }
      } catch {
        // Keep env/default fallbacks cleanly.
      }
    }
    loadRemoteSettings();
    return () => {
      active = false;
    };
  }, []);

  const supportUrl = useMemo(() => {
    const number = whatsappNumber.replace(/\D/g, "");
    return number ? `https://wa.me/${number}` : null;
  }, [whatsappNumber]);

  const hasIosAvailable = iosUrl.trim().length > 0;
  const effectivePlatform = selectedPlatform === "ios" && hasIosAvailable ? "ios" : "android";
  const activeDownloadUrl = effectivePlatform === "android" ? androidUrl : iosUrl;

  const handleAccountSignUp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    setFormSuccess(false);

    const rawPhone = phone.replace(/[^\d+]/g, "");
    const normalizedPhone = rawPhone.startsWith("+20")
      ? `0${rawPhone.slice(3)}`
      : rawPhone.startsWith("20") && rawPhone.length === 12
        ? `0${rawPhone.slice(2)}`
        : rawPhone;
    if (fullName.trim().split(/\s+/).length < 3) {
      setFormError("اكتب اسمك الثلاثي على الأقل كما هو في مستنداتك الرسمية.");
      return;
    }
    if (!/^01[0125]\d{8}$/.test(normalizedPhone)) {
      setFormError("تأكد من كتابة رقم هاتف مصري صحيح.");
      return;
    }
    if (password.length < 8) {
      setFormError("يجب ألا تقل كلمة المرور عن 8 أحرف أو أرقام.");
      return;
    }

    if (!supabase) {
      setFormError("خدمة التسجيل غير متاحة حاليًا. حاول مرة أخرى لاحقًا.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: normalizedPhone,
            role: accountType,
            requested_account_type: accountType,
          },
        },
      });
      if (error) throw error;
      setLastCreatedRole(accountType);
      setFormSuccess(true);
      setFullName("");
      setEmail("");
      setPhone("");
      setPassword("");
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      setFormError(
        message.includes("already registered")
          ? "هذا البريد الإلكتروني مسجل بالفعل. سجّل الدخول من التطبيق لمتابعة طلبك."
          : "لم نتمكن من إرسال الطلب الآن. راجع البيانات وحاول مرة أخرى."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen overflow-hidden">
      <header className="site-header">
        <div className="site-container nav-wrap">
          <a href="#top" className="brand" aria-label="InTrust - الصفحة الرئيسية">
            <span className="brand-mark"><CarFront size={25} /></span>
            <span className="brand-copy">
              <strong>InTrust</strong>
              <small>MOVE WITH CONFIDENCE</small>
            </span>
          </a>
          <nav className={`${mobileMenu ? "nav-links nav-open" : "nav-links"}`}>
            <a href="#services" onClick={() => setMobileMenu(false)}>خدماتنا</a>
            <a href="#how-it-works" onClick={() => setMobileMenu(false)}>كيف تعمل</a>
            <a href="#drivers" onClick={() => setMobileMenu(false)}>للسائقين</a>
            <a href="#faq" onClick={() => setMobileMenu(false)}>الأسئلة الشائعة</a>
          </nav>
          <div className="nav-actions">
            <a className="nav-driver" href="#driver-join">انضم كسائق</a>
            <a className="button button-primary button-small" href="#download">حمّل التطبيق <Download size={16} /></a>
          </div>
          <button className="mobile-menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="فتح القائمة">
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <section id="top" className="hero-section">
        <div className="hero-orb orb-one" />
        <div className="hero-orb orb-two" />
        <div className="site-container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><Sparkles size={15} /> تنقّل أسهل. تجربة أوضح.</div>
            <h1>مشوارك يبدأ<br /><span>بثقة وراحة بال.</span></h1>
            <p className="hero-description">
              رحلات بين المدن، مشاوير المطار، وتوصيل الطرود — اطلب خدمتك من مكانك،
              وتابع تفاصيل طلبك من خلال تطبيق InTrust.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#download">اكتشف التطبيق <ArrowLeft size={18} /></a>
              <a className="button button-ghost" href="#driver-join">أنا سائق وأريد الانضمام</a>
            </div>
            <div className="hero-assurances">
              <span><ShieldCheck size={17} /> تفاصيل واضحة للطلب</span>
              <span><Wallet size={17} /> نقاط عند إكمال الرحلة</span>
            </div>
          </div>

          <div className="hero-visual" aria-label="تصميم توضيحي لتطبيق InTrust">
            <div className="visual-glow" />
            <div className="phone-shell">
              <div className="phone-top"><span /> <span /></div>
              <div className="phone-brand"><span className="mini-brand"><CarFront size={16} /></span><b>InTrust</b><span className="online-dot" /></div>
              <div className="phone-greeting">أهلاً بك 👋</div>
              <h3>إلى أين نذهب اليوم؟</h3>
              <div className="phone-map">
                <svg viewBox="0 0 320 180" role="img" aria-label="رسم توضيحي لمسار على الخريطة">
                  <path d="M-10 34 C55 12 70 80 132 61 S238 10 335 38" />
                  <path d="M-8 122 C55 92 82 130 145 111 S254 80 330 112" />
                  <path d="M35 -8 C58 44 100 57 92 188" />
                  <path d="M210 -8 C186 46 215 88 196 188" />
                  <path d="M-5 78 L330 78 M130 -5 L130 190 M270 -5 L270 190" />
                  <path className="route-line" d="M56 130 C90 115 94 74 145 76 S207 94 256 36" />
                  <circle cx="56" cy="130" r="7" className="map-start" />
                  <circle cx="256" cy="36" r="8" className="map-end" />
                </svg>
                <span className="map-tag tag-start">نقطة الانطلاق</span>
                <span className="map-tag tag-end">وجهتك</span>
                <span className="map-car"><CarFront size={18} /></span>
              </div>
              <div className="phone-service-row">
                <div><span className="service-icon"><CarFront size={19} /></span><b>رحلة</b><small>بين المدن</small></div>
                <div><span className="service-icon"><Plane size={19} /></span><b>المطار</b><small>برج العرب</small></div>
                <div><span className="service-icon"><Package size={19} /></span><b>طرد</b><small>توصيل</small></div>
              </div>
              <div className="phone-bottom"><span /> <span /> <span /></div>
            </div>
            <div className="floating-note note-top"><span className="note-icon"><Check size={16} /></span><span><b>طلبك في مكان واحد</b><small>تفاصيل واضحة وسهلة</small></span></div>
            <div className="floating-note note-bottom"><span className="note-icon points-icon"><Award size={17} /></span><span><b>10 نقاط</b><small>عند إكمال الرحلة</small></span></div>
          </div>
        </div>
        <div className="hero-bottom-line" />
      </section>

      <section className="value-strip">
        <div className="site-container value-grid">
          <div><span className="value-icon"><Route /></span><span><b>رحلات بين المدن</b><small>تنقّل منظم بين وجهاتك</small></span></div>
          <div><span className="value-icon"><Plane /></span><span><b>مشاوير جميع المطارات</b><small>من وإلى المطار برقم الرحلة</small></span></div>
          <div><span className="value-icon"><Package /></span><span><b>توصيل الطرود</b><small>أرسل طلبك بسهولة</small></span></div>
          <div><span className="value-icon"><Headphones /></span><span><b>دعم ومساعدة</b><small>قنوات تواصل عند توفرها</small></span></div>
        </div>
      </section>

      <section id="services" className="section-space">
        <div className="site-container">
          <div className="section-heading">
            <SectionLabel>خدمات InTrust</SectionLabel>
            <h2>خدمة تناسب <span>وجهتك واحتياجك</span></h2>
            <p>اختَر نوع الخدمة، وأدخل تفاصيل طلبك من التطبيق بخطوات بسيطة.</p>
          </div>
          <div className="services-grid">
            <article className="service-card service-card-featured">
              <div className="service-card-top"><span className="large-service-icon"><CarFront /></span><span className="service-index">01</span></div>
              <h3>رحلات بين المدن</h3>
              <p>خطّط لمشوارك بين المدن والمحافظات، وحدد نقطة الانطلاق والوجهة والموعد المناسب.</p>
              <a href="#download">ابدأ من التطبيق <ArrowLeft size={16} /></a>
            </article>
            <article className="service-card">
              <div className="service-card-top"><span className="large-service-icon"><Plane /></span><span className="service-index">02</span></div>
              <h3>من وإلى جميع المطارات</h3>
              <p>اطلب رحلتك من أي مطار أو إلى مطار برج العرب، وأضف رقم الرحلة الجوية لتجهيز السائق في موعد وصولك.</p>
              <a href="#download">احجز مشوارك <ArrowLeft size={16} /></a>
            </article>
            <article className="service-card">
              <div className="service-card-top"><span className="large-service-icon"><Package /></span><span className="service-index">03</span></div>
              <h3>توصيل الطرود</h3>
              <p>أدخل بيانات الاستلام والتسليم ومعلومات المستلم لمتابعة طلب توصيل الطرد.</p>
              <a href="#download">اطلب توصيلًا <ArrowLeft size={16} /></a>
            </article>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="steps-section section-space">
        <div className="site-container steps-grid">
          <div className="steps-intro">
            <SectionLabel>تجربة واضحة من البداية</SectionLabel>
            <h2>من الطلب إلى<br /><span>اكتمال المشوار.</span></h2>
            <p>صممنا خطوات الطلب لتكون مباشرة، مع إمكانية الرجوع إلى حالة الرحلة وتفاصيلها من حسابك.</p>
            <a className="text-link" href="#download">حمّل التطبيق الآن <ArrowLeft size={17} /></a>
          </div>
          <div className="steps-list">
            {[
              ["01", "حدّد الخدمة", "اختر رحلة بين المدن أو مشوار المطار أو توصيل طرد."],
              ["02", "أدخل التفاصيل", "أضف مواقع الاستلام والوجهة والموعد والبيانات المطلوبة."],
              ["03", "تابع حالة الطلب", "راجع حالة الطلب وتفاصيله من داخل التطبيق."],
            ].map(([number, title, description]) => (
              <div className="step-item" key={number}>
                <span className="step-number">{number}</span>
                <div><h3>{title}</h3><p>{description}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="map-section section-space">
        <div className="site-container map-feature">
          <div className="map-copy">
            <SectionLabel>اختيار المواقع بسهولة</SectionLabel>
            <h2>كل نقطة في<br /><span>مكانها الصحيح.</span></h2>
            <p>حدّد موقع الاستلام والوجهة على الخريطة، أو ابحث عن العنوان للوصول إلى المكان المطلوب بدقة أكبر.</p>
            <ul className="feature-list">
              <li><CheckCircle2 /> تحديد نقطة الاستلام والوجهة</li>
              <li><CheckCircle2 /> عرض العناوين على الخريطة</li>
              <li><CheckCircle2 /> فتح اتجاهات الرحلة للسائق عبر تطبيق الخرائط</li>
            </ul>
            <p className="map-disclaimer">المعروض هنا رسم توضيحي لطريقة عرض المسار، وليس خريطة مباشرة أو تتبعًا حيًا لمركبة.</p>
          </div>
          <div className="map-demo-card">
            <div className="map-demo-head">
              <span><MapPin size={18} /> معاينة توضيحية لمسار رحلة</span>
              <span className="demo-badge">تصميم توضيحي</span>
            </div>
            <div className="map-canvas">
              <svg viewBox="0 0 720 420" preserveAspectRatio="xMidYMid slice" role="img" aria-label="خريطة توضيحية لمسار بين نقطتين">
                <defs>
                  <pattern id="blocks" width="92" height="76" patternUnits="userSpaceOnUse">
                    <rect x="8" y="8" width="62" height="42" rx="8" fill="#e9f0eb" />
                    <path d="M8 61 H77 M79 8 V51" stroke="#d6e2dc" strokeWidth="2" />
                  </pattern>
                  <linearGradient id="routeGlow" x1="0" x2="1"><stop offset="0" stopColor="#12b981"/><stop offset="1" stopColor="#0d9f85"/></linearGradient>
                </defs>
                <rect width="720" height="420" fill="#f4f7f3"/>
                <rect width="720" height="420" fill="url(#blocks)" opacity=".8"/>
                <path d="M-20 300 C110 250 150 340 250 265 S430 210 740 260" fill="none" stroke="#c6d8d0" strokeWidth="20"/>
                <path d="M-20 300 C110 250 150 340 250 265 S430 210 740 260" fill="none" stroke="#fff" strokeWidth="13"/>
                <path d="M110 -20 C130 90 180 130 160 440 M410 -20 C370 90 460 220 430 440 M600 -20 C560 110 610 240 690 440" fill="none" stroke="#d0ddd7" strokeWidth="15"/>
                <path d="M110 -20 C130 90 180 130 160 440 M410 -20 C370 90 460 220 430 440 M600 -20 C560 110 610 240 690 440" fill="none" stroke="#fff" strokeWidth="9"/>
                <path d="M140 328 C210 310 215 180 325 190 S470 275 570 105" fill="none" stroke="#a9d8c7" strokeWidth="15" strokeLinecap="round" />
                <path d="M140 328 C210 310 215 180 325 190 S470 275 570 105" fill="none" stroke="url(#routeGlow)" strokeWidth="7" strokeLinecap="round" strokeDasharray="2 0" />
                <circle cx="140" cy="328" r="16" fill="#fff" stroke="#11a978" strokeWidth="6"/>
                <circle cx="570" cy="105" r="18" fill="#fff" stroke="#0e9382" strokeWidth="6"/>
                <circle cx="570" cy="105" r="5" fill="#0e9382"/>
                <g fill="#94a99f" fontSize="13" fontWeight="600"><text x="34" y="92">منطقة سكنية</text><text x="270" y="65">الطريق الرئيسي</text><text x="480" y="360">منطقة خدمية</text></g>
              </svg>
              <div className="map-location pickup-location"><span className="location-dot" /> نقطة الاستلام</div>
              <div className="map-location destination-location"><span className="destination-pin"><MapPin size={15}/></span> الوجهة</div>
              <div className="map-route-pill"><Route size={15} /> مسار الرحلة</div>
              <div className="map-legend"><span><i className="legend-start" /> الاستلام</span><span><i className="legend-end" /> الوجهة</span></div>
            </div>
          </div>
        </div>
      </section>

      <section id="drivers" className="driver-section section-space">
        <div className="site-container driver-grid">
          <div className="driver-copy">
            <SectionLabel>للسائقين والكباتن</SectionLabel>
            <h2>خلّي كل رحلة<br /><span>خطوة لقدّام.</span></h2>
            <p>انضم إلى شبكة سائقي InTrust، وأدر طلباتك ومحفظتك ونقاطك من واجهة مخصصة للسائق.</p>
            <div className="driver-benefits">
              <div><span><Wallet /></span><div><b>رسوم قبول واضحة</b><small>50 جنيهًا تُخصم عند قبول الرحلة، مع اشتراط توفر الرصيد.</small></div></div>
              <div><span><Award /></span><div><b>نقاط على الرحلات المكتملة</b><small>10 نقاط تُضاف إلى رصيدك عند إكمال الرحلة بنجاح.</small></div></div>
              <div><span><ShieldCheck /></span><div><b>حساب خاضع للمراجعة</b><small>استكمل مستنداتك، وانتظر اعتماد الحساب قبل استقبال الرحلات.</small></div></div>
              <div><span><Route /></span><div><b>إدارة الرحلات</b><small>استعرض الطلبات المتاحة وحدّث حالة الرحلة من التطبيق.</small></div></div>
            </div>
            <a className="button button-primary" href="#driver-join">ابدأ طلب الانضمام <ArrowLeft size={18} /></a>
          </div>

          <div id="driver-join" className="driver-form-card">
            <div className="form-heading">
              <span className="form-icon"><CarFront /></span>
              <div>
                <h3>{accountType === "driver" ? "ابدأ التسجيل كسائق" : "أنشئ حساب عميل جديد"}</h3>
                <p>
                  {accountType === "driver"
                    ? "أنشئ حسابك المبدئي هنا، ثم استكمل رفع مستنداتك من التطبيق."
                    : "أنشئ حسابك كعميل وابدأ حجز رحلاتك مباشرة من التطبيق."}
                </p>
              </div>
            </div>
            {formSuccess ? (
              <div className="form-success">
                <span><CheckCircle2 size={34} /></span>
                <h3>{lastCreatedRole === "driver" ? "تم إرسال طلب انضمام السائق" : "تم إنشاء حساب العميل بنجاح"}</h3>
                <p>
                  {lastCreatedRole === "driver"
                    ? "وصل طلبك إلى لوحة إدارة InTrust! الآن حمّل التطبيق وسجّل دخولك بنفس البريد وكلمة المرور لاستكمال رفع مستنداتك واعتماد الحساب."
                    : "يمكنك الآن تحميل تطبيق InTrust وتسجيل الدخول لطلب رحلاتك بين المدن أو من وإلى المطارات فورًا."}
                </p>
                <a className="button button-primary" href="#download">تحميل تطبيق InTrust</a>
                <button className="reset-form" onClick={() => setFormSuccess(false)}>تسجيل حساب آخر</button>
              </div>
            ) : (
              <form onSubmit={handleAccountSignUp} className="driver-form">
                <div className="role-switcher" role="tablist" aria-label="اختر نوع الحساب">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={accountType === "driver"}
                    className={`role-tab ${accountType === "driver" ? "role-tab-active" : ""}`}
                    onClick={() => setAccountType("driver")}
                  >
                    <CarFront size={16} /> تسجيل كسائق
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={accountType === "customer"}
                    className={`role-tab ${accountType === "customer" ? "role-tab-active" : ""}`}
                    onClick={() => setAccountType("customer")}
                  >
                    <ShieldCheck size={16} /> تسجيل كعميل
                  </button>
                </div>
                {formError && <div className="form-error" role="alert">{formError}</div>}
                <label>الاسم الكامل<input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="الاسم كما هو في البطاقة" autoComplete="name" required /></label>
                <label>البريد الإلكتروني<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@example.com" autoComplete="email" required /></label>
                <label>رقم الهاتف<input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="01xxxxxxxxx" autoComplete="tel" required /></label>
                <label>كلمة المرور<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="8 أحرف أو أرقام على الأقل" minLength={8} autoComplete="new-password" required /></label>
                <button className="button button-primary submit-button" type="submit" disabled={isSubmitting}>
                  {isSubmitting
                    ? "جارٍ إرسال الطلب..."
                    : accountType === "driver"
                      ? "إنشاء طلب انضمام سائق"
                      : "إنشاء حساب عميل"} <ArrowLeft size={18} />
                </button>
                <small className="form-privacy">
                  {accountType === "driver"
                    ? "بعد إرسال الطلب، يصل حسابك للإدارة ويُستكمل رفع الرخص والمستندات عبر تطبيق InTrust."
                    : "بإرسال الطلب، أنت توافق على إنشاء حساب العميل لاستخدام خدمات InTrust."}
                </small>
              </form>
            )}
          </div>
        </div>
      </section>

      <section id="download" className="download-section section-space">
        <div className="site-container download-card">
          <div className="download-copy">
            <SectionLabel>تطبيق InTrust</SectionLabel>
            <h2>كل خدماتك،<br /><span>في تطبيق واحد.</span></h2>
            <p>
              {hasIosAvailable
                ? "اختر نظام هاتفك لتحميل التطبيق مباشرة، أو امسح كود QR بكاميرا هاتفك للبدء فورًا."
                : "حمّل نسخة Android من التطبيق مباشرة، أو امسح كود QR بكاميرا هاتفك للبدء فورًا."}
            </p>

            {hasIosAvailable && (
              <div className="platform-switcher" role="tablist" aria-label="اختر نظام التشغيل">
                <button
                  type="button"
                  role="tab"
                  aria-selected={effectivePlatform === "android"}
                  className={`platform-tab ${effectivePlatform === "android" ? "platform-tab-active" : ""}`}
                  onClick={() => setSelectedPlatform("android")}
                >
                  <Smartphone size={17} /> Android (APK مباشر)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={effectivePlatform === "ios"}
                  className={`platform-tab ${effectivePlatform === "ios" ? "platform-tab-active" : ""}`}
                  onClick={() => setSelectedPlatform("ios")}
                >
                  <Smartphone size={17} /> iPhone (iOS)
                </button>
              </div>
            )}

            <div className="download-actions-row">
              {effectivePlatform === "android" ? (
                <a
                  className="button button-primary"
                  href={androidUrl || "#download"}
                  download="InTrust_App.apk"
                  aria-disabled={!androidUrl}
                >
                  تحميل تطبيق Android <Download size={18} />
                </a>
              ) : (
                <a
                  className="button button-primary"
                  href={iosUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  تنزيل لـ iPhone (iOS) <Download size={18} />
                </a>
              )}
            </div>

            <small className="download-note">
              {effectivePlatform === "android"
                ? "قد يطلب هاتفك السماح بتثبيت التطبيقات من خارج متجر Google Play."
                : "نسخة iOS متاحة رسميًا عبر رابط متجر Apple."}
            </small>
          </div>
          <div className="qr-panel">
            <div className="qr-platform-pill">
              {effectivePlatform === "android" ? "نسخة Android" : "نسخة iPhone (iOS)"}
            </div>
            <div className="qr-frame">
              {activeDownloadUrl ? (
                <QRCodeSVG
                  id="intrust-download-qr"
                  value={activeDownloadUrl}
                  size={188}
                  bgColor="#ffffff"
                  fgColor="#09251f"
                  includeMargin
                  level="H"
                />
              ) : (
                <span className="qr-empty-note">سيظهر كود QR هنا فور إضافة رابط iOS من لوحة التحكم</span>
              )}
            </div>
            <b>امسح الرمز بكاميرا هاتفك</b>
            <span>لفتح رابط تنزيل التطبيق مباشرة</span>
          </div>
        </div>
      </section>

      <section id="faq" className="section-space faq-section">
        <div className="site-container faq-wrap">
          <div className="section-heading">
            <SectionLabel>محتاج تعرف أكتر؟</SectionLabel>
            <h2>إجابات <span>لأسئلتك.</span></h2>
            <p>معلومات مختصرة تساعدك قبل استخدام التطبيق أو الانضمام كسائق.</p>
          </div>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <div className={`faq-item ${openFaq === index ? "faq-active" : ""}`} key={faq.q}>
                <button onClick={() => setOpenFaq(openFaq === index ? null : index)} aria-expanded={openFaq === index}>
                  <span>{faq.q}</span><ChevronDown size={19} />
                </button>
                {openFaq === index && <p>{faq.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="site-container footer-main">
          <div className="footer-brand">
            <a href="#top" className="brand"><span className="brand-mark"><CarFront size={25} /></span><span className="brand-copy"><strong>InTrust</strong><small>MOVE WITH CONFIDENCE</small></span></a>
            <p>رحلات وتوصيل بخطوات أوضح وتجربة أسهل.</p>
          </div>
          <div className="footer-links"><b>روابط سريعة</b><a href="#services">الخدمات</a><a href="#drivers">للسائقين</a><a href="#download">تحميل التطبيق</a><a href="#faq">الأسئلة الشائعة</a></div>
          <div className="footer-support"><b>تحتاج إلى مساعدة؟</b><p>تواصل معنا عبر قناة الدعم المعتمدة.</p>
            {supportUrl ? <a className="button button-whatsapp" href={supportUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} /> تواصل عبر واتساب</a> : <span className="support-config-note">قناة التواصل ستُتاح هنا بعد إعداد رقم خدمة العملاء.</span>}
          </div>
        </div>
        <div className="site-container footer-bottom"><span>© 2025 InTrust. جميع الحقوق محفوظة.</span><span>MOVE WITH CONFIDENCE</span></div>
      </footer>
    </main>
  );
}
