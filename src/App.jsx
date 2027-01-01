import React, { useEffect, useMemo, useState, useRef } from "react";
import {
  CalendarDays,
  MapPin,
  Heart,
  Music2,
  VolumeX,
  Volume2,
  Clock3,
  Sparkles,
  Flower2,
  CheckCircle2,
  Pause,
  Play,
} from "lucide-react";

import weddingSound from "./assets/room_21-33.mp3";
const WEDDING = {
  groom: "محمود",
  bride: "؟؟",
  date: "2027-06-18T20:00:00+02:00",
  dateLabel: "الجمعة، 18 يونيو 2027",
  time: "الثامنة مساءً",
  venue: "قاعة ليلة العمر",
  address: "أسيوط، مصر",
  mapsUrl: "https://maps.google.com/?q=Asyut+Egypt",
  whatsapp: "201018253715",
};

function getRemaining(target) {
  const diff = Math.max(0, new Date(target).getTime() - Date.now());
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function App() {
  const [opened, setOpened] = useState(false);
  const [remaining, setRemaining] = useState(() => getRemaining(WEDDING.date));
  const [name, setName] = useState("");
  const [guests, setGuests] = useState("2");
  const [attendance, setAttendance] = useState("yes");
  const [sent, setSent] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(true);

  const toggleAutoScroll = () => {
    setAutoScrollEnabled((prev) => !prev);
  };

  const audioRef = useRef(null);
  const invitationRef = useRef(null);
  const openInvitation = async () => {
    setOpened(true);

    try {
      audioRef.current.volume = 0.5;
      await audioRef.current.play();
      setMusicOn(true);
    } catch (error) {
      console.log("Could not play audio:", error);
      setMusicOn(false);
    }
  };

  const toggleMusic = async () => {
    if (!audioRef.current) return;

    if (audioRef.current.paused) {
      try {
        await audioRef.current.play();
        setMusicOn(true);
      } catch (error) {
        setMusicOn(false);
      }
    } else {
      audioRef.current.pause();
      setMusicOn(false);
    }
  };
  const SCROLL_SPEED = 0.8; // pixels per frame
  useEffect(() => {
    if (!opened || !autoScrollEnabled) return;

    let animationFrame;
    let timer;

    let scrollPosition = window.scrollY;
    let scrollAccumulator = 0;

    const stopAutoScroll = () => {
      setAutoScrollEnabled(false);
      cancelAnimationFrame(animationFrame);
      clearTimeout(timer);
    };

    const handleUserInteraction = () => {
      stopAutoScroll();
    };

    window.addEventListener("wheel", handleUserInteraction, { passive: true });
    window.addEventListener("touchstart", handleUserInteraction, {
      passive: true,
    });
    window.addEventListener("keydown", handleUserInteraction);

    const autoScroll = () => {
      scrollAccumulator += SCROLL_SPEED;

      const pixelsToMove = Math.floor(scrollAccumulator);

      if (pixelsToMove >= 1) {
        scrollPosition += pixelsToMove;
        scrollAccumulator -= pixelsToMove;

        window.scrollTo(0, scrollPosition);
      }

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;

      if (scrollPosition < maxScroll) {
        animationFrame = requestAnimationFrame(autoScroll);
      } else {
        setAutoScrollEnabled(false);
      }
    };

    timer = setTimeout(() => {
      animationFrame = requestAnimationFrame(autoScroll);
    }, 500);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(animationFrame);

      window.removeEventListener("wheel", handleUserInteraction);
      window.removeEventListener("touchstart", handleUserInteraction);
      window.removeEventListener("keydown", handleUserInteraction);
    };
  }, [opened, autoScrollEnabled]);
  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining(getRemaining(WEDDING.date));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const calendarUrl = useMemo(() => {
    const start = new Date(WEDDING.date);
    const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
    const fmt = (d) =>
      d
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}/, "");
    const url = new URL("https://calendar.google.com/calendar/render");
    url.searchParams.set("action", "TEMPLATE");
    url.searchParams.set("text", `زفاف ${WEDDING.groom} و${WEDDING.bride}`);
    url.searchParams.set("dates", `${fmt(start)}/${fmt(end)}`);
    url.searchParams.set("details", "يسعدنا حضوركم ومشاركتنا فرحتنا.");
    url.searchParams.set("location", `${WEDDING.venue}، ${WEDDING.address}`);
    return url.toString();
  }, []);

  function submitRsvp(e) {
    e.preventDefault();

    const status = attendance === "yes" ? "سأحضر" : "لن أتمكن من الحضور";

    const message = `تأكيد حضور دعوة زفاف ${WEDDING.groom} و${WEDDING.bride}
الاسم: ${name}
الحالة: ${status}
عدد الأشخاص: ${guests}`;

    const whatsappUrl = `https://wa.me/${WEDDING.whatsapp}?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");

    setSent(true);
  }

  return (
    <main>
      <audio ref={audioRef} src={weddingSound} loop preload="auto" />

      {!opened && (
        <div className="intro">
          <div className="intro-flower flower-a">✿</div>
          <div className="intro-flower flower-b">✿</div>
          <div className="intro-card">
            <span className="eyebrow">
              <Sparkles size={15} /> دعوة من القلب
            </span>
            <div className="monogram">
              M <span>&</span> "?"
            </div>
            <p className="intro-kicker">بكل الحب نتشرف بدعوتكم</p>
            <h1>
              {WEDDING.groom} <i>&</i> {WEDDING.bride}
            </h1>
            <div className="thin-line" />
            <p className="intro-date">{WEDDING.dateLabel}</p>
            <button className="open-button" onClick={openInvitation}>
              افتحوا دعوتنا
              <Heart size={17} fill="currentColor" />
            </button>
            <small>وجودكم يكمل فرحتنا</small>
          </div>
        </div>
      )}

      <div
        ref={invitationRef}
        className={`invitation ${opened ? "is-open" : "is-hidden"}`}
      >
        <nav className="topbar">
          <a className="brand" href="#home">
            M <span>&</span> "?"
          </a>
          <a href="#rsvp" className="nav-link">
            تأكيد الحضور
          </a>
        </nav>
        <div className="floating-controls">
          <button
            className="control-button"
            onClick={toggleAutoScroll}
            aria-label={autoScrollEnabled ? "إيقاف التمرير" : "استئناف التمرير"}
          >
            {autoScrollEnabled ? <Pause size={18} /> : <Play size={18} />}
          </button>

          <button
            className="control-button"
            onClick={toggleMusic}
            aria-label={musicOn ? "إيقاف الموسيقى" : "تشغيل الموسيقى"}
          >
            {musicOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        </div>
        <section className="hero" id="home">
          <div className="hero-shade" />
          <div className="hero-content">
            <span className="hero-overline ">بسم الله نبدأ حكاية جديدة</span>
            <p className="hero-small hero-animate">دعوة لحضور حفل زفاف</p>
            <h1 className="hero-animate">
              {WEDDING.groom}
              <em>&</em>
              {WEDDING.bride}
            </h1>
            <div className="ornament hero-animate">
              <span /> <Flower2 size={21} /> <span />
            </div>
            <p className="hero-date hero-animate">{WEDDING.dateLabel}</p>
            <a href="#details" className="scroll-cue hero-animate">
              اكتشفوا التفاصيل <span>↓</span>
            </a>
          </div>
        </section>

        <section className="welcome section-pad">
          <span className="section-kicker">إلى أهلنا وأحبابنا</span>
          <h2>
            فرحتنا <i>تحلى</i> بوجودكم
          </h2>
          <p className="welcome-copy">
            في ليلة انتظرناها بكل شوق، نبدأ معًا فصلًا جديدًا من حكايتنا. يشرفنا
            أن تكونوا بيننا، تشاركونا الدعاء والفرحة، وتصنعوا معنا ذكرى لا
            تُنسى.
          </p>
          <div className="signature">
            {WEDDING.groom} & {WEDDING.bride}
          </div>
        </section>

        <section className="countdown-section section-pad">
          <span className="section-kicker">الوقت المتبقي على فرحتنا</span>
          <h2>
            نعدّ الأيام <i>بشوق</i>
          </h2>
          <div className="countdown" dir="ltr">
            {Object.entries({
              Days: remaining.days,
              Hours: remaining.hours,
              Minutes: remaining.minutes,
              Seconds: remaining.seconds,
            }).map(([label, value]) => (
              <div className="time-box" key={label}>
                <strong>{String(value).padStart(2, "0")}</strong>
                <span>
                  {label === "Days"
                    ? "يوم"
                    : label === "Hours"
                      ? "ساعة"
                      : label === "Minutes"
                        ? "دقيقة"
                        : "ثانية"}
                </span>
              </div>
            ))}
          </div>
          <h2>
            حتى نقول <i>نعم</i>
          </h2>
        </section>

        <section className="details section-pad" id="details">
          <span className="section-kicker">يسعدنا تشريفكم</span>
          <h2>
            موعد <i>لقائنا</i>
          </h2>
          <div className="detail-grid">
            <article className="detail-card">
              <div className="detail-icon">
                <CalendarDays />
              </div>
              <span>التاريخ</span>
              <h3>{WEDDING.dateLabel}</h3>
              <p>احفظوا الموعد وكونوا معنا</p>
              <a href={calendarUrl} target="_blank" rel="noreferrer">
                أضف إلى التقويم
              </a>
            </article>
            <article className="detail-card">
              <div className="detail-icon">
                <Clock3 />
              </div>
              <span>الوقت</span>
              <h3>{WEDDING.time}</h3>
              <p>ننتظركم بكل حب</p>
              <small>يرجى الحضور في الموعد</small>
            </article>
            <article className="detail-card">
              <div className="detail-icon">
                <MapPin />
              </div>
              <span>المكان</span>
              <h3>{WEDDING.venue}</h3>
              <p>{WEDDING.address}</p>
              <a href={WEDDING.mapsUrl} target="_blank" rel="noreferrer">
                افتح الموقع على الخريطة
              </a>
            </article>
          </div>
        </section>

        <section className="quote-section">
          <p className="basmala">بسم الله الرحمن الرحيم</p>
          {/* <p className="basmala">جدول الحفل   </p> */}
          <p>
            وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا
            لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً
          </p>
          <span>سورة الروم — ٢١</span>
        </section>

        <section className="rsvp section-pad" id="rsvp">
            <span className="section-kicker">ننتظر ردكم بكل حب</span>
            <h2>
              هل <i>ستشاركوننا</i> فرحتنا؟
            </h2>
            <p className="rsvp-sub">
              يساعدنا تأكيدكم في الاستعداد لاستقبالكم بأفضل صورة.
            </p>
          <div className="content">
            <form className="rsvp-form" onSubmit={submitRsvp}>
              <label>
                الاسم بالكامل
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="اكتب اسمك هنا"
                  required
                />
              </label>
              <label>
                هل ستتمكن من الحضور؟
                <select
                  value={attendance}
                  onChange={(e) => setAttendance(e.target.value)}
                >
                  <option value="yes">بكل سرور، سأحضر</option>
                  <option value="no">أعتذر، لن أتمكن من الحضور</option>
                </select>
              </label>
              <label>
                عدد الأشخاص
                <select
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                >
                  <option value="1">شخص واحد</option>
                  <option value="2">شخصان</option>
                  <option value="3">3 أشخاص</option>
                  <option value="4">4 أشخاص</option>
                  <option value="5">5 أشخاص</option>
                </select>
              </label>
              <button className="submit-button" type="submit">
                إرسال التأكيد <Heart size={16} />
              </button>
              {sent && (
                <p className="sent-note">
                  <CheckCircle2 size={16} /> تم تجهيز رسالة التأكيد؛ أكمل
                  إرسالها من واتساب.
                </p>
              )}
            </form>
          </div>
        </section>

        <footer className="footer">
          <div className="footer-monogram">
            M <span>&</span> "?"
          </div>
          <p>وجودكم بيننا هو أجمل هدية</p>
          <div className="footer-line" />
          <small>
            بكل الحب، {WEDDING.groom} و{WEDDING.bride} · 2027
          </small>
        </footer>
      </div>
    </main>
  );
}
