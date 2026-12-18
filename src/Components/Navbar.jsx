import { useEffect, useRef, useState } from "react"
import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
} from "@headlessui/react"
import {
  Menu,
  X,
  ChevronDown,
  ArrowRight,
  Building2,
  Download,
  MessageCircle,
  Truck,
  BatteryCharging,
  CircleDot,
  Mountain,
  Bike,
  Cable,
  TriangleAlert,
  ShieldCheck,
  MapPin,
  Info,
  BookOpen,
  Handshake,
} from "lucide-react"
import { useLocation, Link, useParams } from "react-router-dom"
import DarkMode from "./DarkMode"
import LanguageSwitcher from "./LanguageSwitcher"
import { useTranslation } from "react-i18next"
import { HashLink } from "react-router-hash-link"
import useLangLink from "../hooks/useLangLink"
import { SERVICES, AREAS } from "./Footer"
import { prefetchRoute } from "../routePrefetch"
import useDownloadLink from "../hooks/useDownloadLink"
import { whatsappLinkProps } from "../utils/whatsapp"

function classNames(...classes) {
  return classes.filter(Boolean).join(" ")
}

// Shared focus ring for every interactive nav element — on-brand yellow
// instead of the browser's default blue outline, which clashed with the
// yellow/black identity on keyboard focus.
const FOCUS_RING = "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-yellow)]"

// One icon per SERVICES entry, same order as SERVICES in Footer.jsx:
// car, battery, tyre, desert, bike, towing, accident, roadside.
const SERVICE_ICONS = [
  Truck,
  BatteryCharging,
  CircleDot,
  Mountain,
  Bike,
  Cable,
  TriangleAlert,
  ShieldCheck,
]

// Same store targets as the "Download The App" button on the service pages:
// App Store on iOS, Google Play everywhere else. The delegated click tracker
// (utils/adsTracking.js) classifies these as app_download_click.

export default function Navbar({ isDark, setIsDark }) {
  const location = useLocation()
  const { lang } = useParams()
  const { t } = useTranslation()
  const langLink = useLangLink()
  const dl = useDownloadLink()
  const fleetLoginUrl = `${import.meta.env.VITE_BASE_URL}/login`

  // Trailing slash stripped (except for the bare "/" home path) so the
  // `current` checks below match both "/en/about" and the "/en/about/"
  // form that every direct load lands on after the host's slash redirect.
  const rawBarePath = lang
    ? location.pathname.replace(`/${lang}`, "")
    : location.pathname
  const barePath =
    rawBarePath.length > 1 ? rawBarePath.replace(/\/+$/, "") : rawBarePath || "/"

  // Glass header gains a solid backdrop + soft shadow once the page scrolls,
  // so it stays legible over a hero photo without looking heavy at the top.
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Measure the actual rendered bar height instead of guessing at it via
  // Tailwind's h-16/sm:h-20 breakpoints, so the drawer/backdrop always
  // start exactly where the bar ends regardless of viewport width, zoom,
  // or font-loading-induced height shifts.
  const barRef = useRef(null)
  const [barHeight, setBarHeight] = useState(64)
  useEffect(() => {
    const el = barRef.current
    if (!el) return
    const update = () => setBarHeight(el.getBoundingClientRect().height)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Expand/collapse state for whichever dropdown accordion is open inside
  // the mobile drawer — keyed by item.name so Services/Locations/Company
  // each get independent, mutually-exclusive expansion instead of the old
  // single boolean that only ever tracked one dropdown.
  const [openMobileGroup, setOpenMobileGroup] = useState(null)

  // Labels come from footer.services (i18n) by index, same as Footer.jsx —
  // SERVICES itself keeps its English .title as the untranslated fallback.
  const serviceLabels = t("footer.services", { returnObjects: true, defaultValue: [] })
  // English labels drop the trailing " Dubai" in the menus (it is on every
  // item, so it only adds width); the full label stays in the footer and on
  // the pages. Arabic/Urdu labels are used as written.
  const menuLabel = (label) => (lang === "en" || !lang ? label.replace(/ Dubai$/, "") : label)
  const megaDescs = t("navbar.mega.descs", { returnObjects: true, defaultValue: [] })
  const megaBadges = t("navbar.mega.badges", { returnObjects: true, defaultValue: {} })
  const serviceBadge = (i) =>
    i === 0 ? megaBadges.most : i === 1 ? megaBadges.urgent : i === 7 ? megaBadges.all : null
  const serviceLinks = SERVICES.map((service, i) => ({
    label: menuLabel(serviceLabels[i] || service.title),
    href: langLink(service.href),
    Icon: SERVICE_ICONS[i],
    desc: Array.isArray(megaDescs) ? megaDescs[i] : "",
    badge: serviceBadge(i),
  }))

  // Area names are proper nouns and stay in English across all locales
  // (same convention as Footer.jsx's own AREAS list).
  const locationLinks = AREAS.map((area) => ({
    label: area.label,
    href: langLink(area.href),
    Icon: MapPin,
  }))

  const companyDescs = t("navbar.mega.companyDescs", { returnObjects: true, defaultValue: [] })
  const companyDesc = (i) => (Array.isArray(companyDescs) ? companyDescs[i] : "")
  const companyLinks = [
    { label: t("navbar.about"), href: langLink("/about"), Icon: Info, desc: companyDesc(0) },
    { label: t("navbar.blogs"), href: langLink("/blogs"), Icon: BookOpen, desc: companyDesc(1) },
    { label: t("navbar.partners"), href: langLink("/become-a-partner"), Icon: Handshake, desc: companyDesc(2) },
    {
      label: t("navbar.fleetLogin", "Fleet Login"),
      href: fleetLoginUrl,
      Icon: Building2,
      desc: t("navbar.mega.fleetDesc"),
      external: true,
    },
  ]
  const companyPaths = ["/about", "/blogs", "/become-a-partner"]

  const navigation = [
    { name: t("navbar.home"), href: langLink("/"), current: barePath === "/" },
    {
      name: t("navbar.service"),
      href: langLink("/service"),
      current:
        barePath === "/service" ||
        SERVICES.some((service) => barePath === service.href),
      dropdown: serviceLinks,
      mega: "wide",
      megaCols: "grid-cols-3",
      megaEyebrow: t("navbar.mega.eyebrow"),
      megaViewAll: t("navbar.mega.viewAll"),
    },
    {
      name: t("navbar.locations"),
      href: langLink("/areas"),
      current:
        barePath === "/areas" ||
        AREAS.some((area) => barePath === area.href),
      dropdown: locationLinks,
      mega: "areas",
      megaCols: "grid-cols-2",
      megaEyebrow: t("navbar.mega.areasEyebrow"),
      megaViewAll: t("navbar.mega.areasViewAll"),
    },
    {
      name: t("navbar.pricing"),
      href: langLink("/pricing"),
      current: barePath === "/pricing",
    },
    {
      name: t("navbar.company"),
      href: langLink("/about"),
      current: companyPaths.includes(barePath) || barePath.startsWith("/page/"),
      dropdown: companyLinks,
      mega: "list",
      megaCols: "grid-cols-1",
    },
    { name: t("navbar.contact"), href: langLink("/#contact") },
  ]

  return (
    // `Disclosure` itself is the fixed, full-width shell now — NOT wrapped
    // in a `backdrop-blur-xl` ancestor. backdrop-filter (like transform)
    // establishes a new containing block for `position: fixed` descendants,
    // which was pinning the mobile backdrop/drawer to the ~70px-tall bar
    // instead of the viewport and collapsing them to nothing. The blur now
    // lives only on the inner bar div, which has no fixed descendants.
    <Disclosure as="nav" className="fixed top-0 left-0 w-full z-50">
      {({ open, close }) => {
        // Collapse the mobile dropdown accordion whenever the drawer closes.
        useEffect(() => {
          if (!open) setOpenMobileGroup(null)
        }, [open])

        // Lock background scroll while the slide-in drawer is open.
        useEffect(() => {
          document.body.style.overflow = open ? "hidden" : ""
          return () => {
            document.body.style.overflow = ""
          }
        }, [open])

        return (
          <>
            {/* Bar — blur/background/shadow live here only */}
            <div
              ref={barRef}
              className={classNames(
                "relative backdrop-blur-xl transition-all duration-300",
                isDark ? "bg-[#0b0d10]" : "bg-white",
                scrolled
                  ? isDark
                    ? "shadow-[0_8px_30px_rgba(0,0,0,0.35)] border-b border-white/[0.06]"
                    : "shadow-[0_8px_30px_rgba(0,0,0,0.08)] border-b border-black/5"
                  : "border-b border-transparent",
              )}
            >
              {/* Utility strip (desktop only): live-dispatch signal, contact
                  and fleet login. Sits inside the measured bar div so the
                  mobile drawer offset and the mega menu anchor still line up. */}
              <div className="hidden lg:block bg-[#0b0d10] border-b border-white/[0.08]">
                <div className="mx-auto flex h-9 items-center justify-between px-4 sm:px-6 lg:px-8 max-w-7xl 2xl:max-w-[1600px] text-xs text-white/70">
                  <div className="flex items-center gap-2.5">
                    <span className="relative flex h-1.5 w-1.5 shrink-0">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--primary-yellow)] opacity-75" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--primary-yellow)]" />
                    </span>
                    <span className="font-semibold uppercase tracking-wider text-white">24/7 Dispatch</span>
                  </div>
                  <div className="flex items-center gap-5">
                    <a href={fleetLoginUrl} className={classNames("inline-flex items-center gap-1.5 hover:text-white", FOCUS_RING)}>
                      <Building2 className="h-3.5 w-3.5" />
                      {t("navbar.fleetLogin", "Fleet Login")}
                    </a>
                    <span className="h-3 w-px bg-white/20" aria-hidden="true" />
                    <a href="mailto:info@tareeqk.ae" className={classNames("hover:text-white", FOCUS_RING)}>info@tareeqk.ae</a>
                  </div>
                </div>
              </div>

              <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl 2xl:max-w-[1600px]">
                <div className="flex h-16 sm:h-20 items-center justify-between">
                  {/* Left section */}
                  <div className="flex shrink-0 items-center gap-2">
                    {/* Mobile menu button */}
                    <div className="flex lg:hidden">
                      <DisclosureButton
                        className={classNames(
                          "inline-flex items-center justify-center rounded-full p-2.5 transition-colors",
                          isDark
                            ? "text-white/80 hover:text-white hover:bg-white/10"
                            : "text-gray-700 hover:text-gray-900 hover:bg-black/5",
                          FOCUS_RING,
                        )}
                      >
                        <span className="sr-only">
                          {open ? t("navbar.closeMenu", "Close main menu") : t("navbar.openMenu", "Open main menu")}
                        </span>
                        {open ? (
                          <X className="h-6 w-6" aria-hidden="true" />
                        ) : (
                          <Menu className="h-6 w-6" aria-hidden="true" />
                        )}
                      </DisclosureButton>
                    </div>

                    {/* Logo + live-dispatch pulse, echoes the "24/7 ·
                        Dispatching now" badge on the hero so the brand's
                        urgency signal follows you as you scroll */}
                    <Link to={langLink("/")} viewTransition className="flex items-center gap-2.5">
                      {/* This mark is dark-on-transparent with no white
                          variant, so on the dark navbar it disappears into
                          the near-black background without a light backing
                          chip behind it. */}
                      <span
                        className={classNames(
                          "flex items-center justify-center rounded-xl transition-transform duration-300 hover:scale-105",
                          isDark ? "bg-white/95 p-1.5" : "",
                        )}
                      >
                        <img
                          src="/TAREEQK LOGO.webp"
                          alt="Tareeqk"
                          className="h-8 sm:h-9 w-auto"
                          loading="eager"
                          fetchpriority="high"
                        />
                      </span>

                    </Link>
                  </div>

                  {/* Center section - Desktop Navigation */}
                  <div className="hidden lg:flex mx-3 xl:mx-4 min-w-0 flex-1 justify-center">
                    <div className="flex items-center gap-0 xl:gap-1">
                      {navigation.map((item) => {
                        // Active state is a light brand-yellow tint + bold
                        // text, never a full solid fill — the solid yellow
                        // is reserved exclusively for the "Book Now" CTA so
                        // it stays the one unambiguous thing to click,
                        // instead of competing visually with "here's the
                        // page you're on."
                        const linkClasses = classNames(
                          "relative flex items-center gap-1 xl:gap-1.5 px-2.5 xl:px-4 py-2.5 text-sm font-bold rounded-full transition-all duration-300 whitespace-nowrap",
                          FOCUS_RING,
                          item.current
                            ? isDark
                              ? "text-[var(--primary-yellow)] bg-white/10"
                              : "text-black bg-[rgba(247,178,5,0.16)]"
                            : isDark
                              ? "text-white/75 hover:text-white hover:bg-white/10"
                              : "text-gray-700 hover:text-black hover:bg-black/5",
                        )

                        // Always mounted (not conditionally rendered) so
                        // every item shares the same footprint at rest —
                        // only its width animates between "current" (on)
                        // and hover (grows in), instead of some items
                        // reserving the space and others not.
                        const underline = (
                          <span
                            className={classNames(
                              "absolute left-1/2 bottom-1 h-0.5 -translate-x-1/2 rounded-full bg-[var(--primary-yellow)] transition-all duration-300",
                              item.current ? "w-8" : "w-0 group-hover:w-8",
                            )}
                            aria-hidden="true"
                          />
                        )

                        // Dropdown items get their own wrapper so hovering
                        // the trigger OR the panel below it keeps it open.
                        if (item.dropdown) {
                          // Mega menus anchor to the full-width bar (their
                          // wrapper is `static`), plain dropdowns anchor to
                          // their own trigger. The trigger wrapper is as
                          // tall as the bar so the pointer never leaves the
                          // hover area on its way down to the panel.
                          return (
                            <div
                              key={item.name}
                              className={classNames(
                                "group flex h-16 sm:h-20 items-center",
                                item.mega === "wide" ? "static" : "relative",
                              )}
                            >
                              <Link
                                to={item.href}
                                onClick={() => window.scrollTo(0, 0)}
                                onMouseEnter={() => prefetchRoute(item.href)}
                                viewTransition
                                className={linkClasses}
                              >
                                {item.name}
                                <ChevronDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-180" />
                                {underline}
                              </Link>

                              {item.mega ? (
                                <div
                                  className={classNames(
                                    "absolute left-1/2 top-full z-50 -translate-x-1/2",
                                    item.mega === "wide"
                                      ? "w-[min(1120px,calc(100vw-48px))]"
                                      : item.mega === "areas"
                                        ? "w-[min(720px,calc(100vw-48px))]"
                                        : "w-[min(460px,calc(100vw-48px))]",
                                    "opacity-0 invisible -translate-y-1",
                                    "transition-all duration-200",
                                    "group-hover:opacity-100 group-hover:visible group-hover:translate-y-0",
                                    "group-focus-within:opacity-100 group-focus-within:visible group-focus-within:translate-y-0",
                                  )}
                                >
                                  <div
                                    className={classNames(
                                      "flex overflow-hidden rounded-b-3xl border border-t-0 shadow-[0_30px_70px_rgba(0,0,0,0.22)]",
                                      isDark
                                        ? "bg-[#0b0d10] border-white/10"
                                        : "bg-white border-black/5",
                                    )}
                                  >
                                    <div className="flex-1 min-w-0 p-6 pb-5">
                                      {item.megaEyebrow && (
                                      <div className="mb-3 flex items-baseline justify-between gap-4 px-2">
                                        <span
                                          className={classNames(
                                            "text-[11px] font-bold uppercase tracking-[0.16em]",
                                            isDark ? "text-[var(--primary-yellow)]" : "text-[#7a5200]",
                                          )}
                                        >
                                          {item.megaEyebrow}
                                        </span>
                                        <Link
                                          to={item.href}
                                          onClick={() => window.scrollTo(0, 0)}
                                          viewTransition
                                          className={classNames(
                                            "inline-flex items-center gap-1.5 text-[13px] font-semibold",
                                            FOCUS_RING,
                                            isDark ? "text-white" : "text-black",
                                          )}
                                        >
                                          {item.megaViewAll}
                                          <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                                        </Link>
                                      </div>
                                      )}
                                      <div className={classNames("grid gap-1.5", item.megaCols)}>
                                        {item.dropdown.map((sub) => {
                                          const SubTag = sub.external ? "a" : Link
                                          const subProps = sub.external
                                            ? { href: sub.href }
                                            : {
                                                to: sub.href,
                                                onClick: () => window.scrollTo(0, 0),
                                                onMouseEnter: () => prefetchRoute(sub.href),
                                                viewTransition: true,
                                              }
                                          return (
                                          <SubTag
                                            key={sub.href}
                                            {...subProps}
                                            className={classNames(
                                              "flex gap-3 rounded-2xl p-3 transition-colors",
                                              sub.desc ? "items-start" : "items-center",
                                              FOCUS_RING,
                                              isDark ? "hover:bg-white/10" : "hover:bg-[#f6f4ec]",
                                            )}
                                          >
                                            <span
                                              className={classNames(
                                                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                                                isDark
                                                  ? "bg-white/10 text-[var(--primary-yellow)]"
                                                  : "bg-[#fff3cc] text-[#6b4700]",
                                              )}
                                            >
                                              <sub.Icon className="h-5 w-5" aria-hidden="true" />
                                            </span>
                                            <span className="flex min-w-0 flex-col gap-0.5">
                                              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                                <span
                                                  className={classNames(
                                                    "text-sm font-semibold leading-snug",
                                                    isDark ? "text-white" : "text-[#0b0d10]",
                                                  )}
                                                >
                                                  {sub.label}
                                                </span>
                                                {sub.badge && (
                                                  <span className="rounded-full bg-[#0b0d10] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--primary-yellow)]">
                                                    {sub.badge}
                                                  </span>
                                                )}
                                              </span>
                                              {sub.desc && (
                                                <span
                                                  className={classNames(
                                                    "text-[12.5px] leading-snug",
                                                    isDark ? "text-white/60" : "text-[#5b6068]",
                                                  )}
                                                >
                                                  {sub.desc}
                                                </span>
                                              )}
                                            </span>
                                          </SubTag>
                                          )
                                        })}
                                      </div>
                                    </div>

                                    {item.mega === "wide" && (
                                    <div className="hidden xl:flex w-[300px] shrink-0 flex-col gap-3 bg-[#0b0d10] p-7 text-white">
                                      <span className="text-xl font-bold leading-tight">
                                        {t("navbar.mega.stuckTitle")}
                                      </span>
                                      <span className="text-[13px] leading-relaxed text-white/65">
                                        {t("navbar.mega.stuckBody")}
                                      </span>
                                      <Link
                                        {...dl.linkProps}
                                        className={classNames(
                                          "mt-1 inline-flex h-12 items-center justify-center gap-2 rounded-xl text-[15px] font-bold text-black",
                                          FOCUS_RING,
                                        )}
                                        style={{ background: "linear-gradient(135deg, var(--seconday-yellow), var(--primary-yellow))" }}
                                      >
                                        <Download className="h-[18px] w-[18px]" />
                                        {t("service.downloadApp", "Download App")}
                                      </Link>
                                      <a
                                        {...whatsappLinkProps()}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={classNames(
                                          "inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/25 text-[15px] font-semibold text-white hover:bg-white/10",
                                          FOCUS_RING,
                                        )}
                                      >
                                        <MessageCircle className="h-[18px] w-[18px]" />
                                        {t("navbar.mega.whatsapp")}
                                      </a>
                                    </div>
                                    )}
                                  </div>
                                </div>
                              ) : (
                              <div
                                className={classNames(
                                  "absolute left-1/2 top-full z-50 -translate-x-1/2 pt-0",
                                  "opacity-0 invisible -translate-y-1",
                                  "transition-all duration-200",
                                  "group-hover:opacity-100 group-hover:visible group-hover:translate-y-0",
                                  "group-focus-within:opacity-100 group-focus-within:visible group-focus-within:translate-y-0",
                                )}
                              >
                                <div
                                  className={classNames(
                                    "w-64 rounded-2xl border p-2 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.15)]",
                                    isDark
                                      ? "bg-[#0b0d10]/95 border-white/10"
                                      : "bg-white/95 border-black/5",
                                  )}
                                >
                                  {item.dropdown.map((sub) => (
                                    <Link
                                      key={sub.href}
                                      to={sub.href}
                                      onClick={() => window.scrollTo(0, 0)}
                                      onMouseEnter={() => prefetchRoute(sub.href)}
                                      viewTransition
                                      className={classNames(
                                        "flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
                                        FOCUS_RING,
                                        isDark
                                          ? "text-white/75 hover:bg-white/10 hover:text-white"
                                          : "text-gray-600 hover:bg-black/5 hover:text-black",
                                      )}
                                    >
                                      <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[var(--primary-yellow)]" />
                                      {sub.label}
                                    </Link>
                                  ))}
                                  {item.footerLink && (
                                    <a
                                      href={item.footerLink.href}
                                      className={classNames(
                                        "mt-1 flex items-center gap-2.5 rounded-xl border-t px-4 py-2.5 text-sm font-medium transition-colors",
                                        FOCUS_RING,
                                        isDark
                                          ? "border-white/10 text-white/75 hover:bg-white/10 hover:text-white"
                                          : "border-black/5 text-gray-600 hover:bg-black/5 hover:text-black",
                                      )}
                                    >
                                      <Building2 className="h-4 w-4" />
                                      {item.footerLink.label}
                                    </a>
                                  )}
                                </div>
                              </div>
                              )}
                            </div>
                          )
                        }

                        return (
                          <div key={item.name} className="relative group">
                            {item.name === t("navbar.contact") ? (
                              <HashLink to={item.href} className={linkClasses}>
                                {item.name}
                                {underline}
                              </HashLink>
                            ) : (
                              <Link
                                onClick={() => window.scrollTo(0, 0)}
                                onMouseEnter={() => prefetchRoute(item.href)}
                                viewTransition
                                to={item.href}
                                className={linkClasses}
                              >
                                {item.name}
                                {underline}
                              </Link>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* Right section */}
                  <div className="flex shrink-0 items-center gap-2 sm:gap-3 relative">
                    <div
                      className={classNames(
                        "flex items-center gap-1 rounded-full p-1",
                        isDark ? "bg-white/10" : "bg-black/5",
                      )}
                    >
                      <div className="relative z-50">
                        <LanguageSwitcher />
                      </div>
                      {/* Dark/light toggle — temporarily restricted to
                          light mode only. Hidden (not removed) at every
                          breakpoint so it can be re-shown later; the
                          isDark/setIsDark wiring stays untouched. */}
                      <span
                        className={classNames(
                          "hidden h-4 w-px",
                          isDark ? "bg-white/15" : "bg-black/10",
                        )}
                        aria-hidden="true"
                      />
                      <span className="hidden">
                        <DarkMode isDark={isDark} setIsDark={setIsDark} />
                      </span>
                    </div>

                    {/* Thin separator so "Book Now" reads as the one
                        primary action on the bar instead of just another
                        pill sitting next to the language switcher. */}
                    <span
                      className={classNames(
                        "hidden lg:block h-6 w-px",
                        isDark ? "bg-white/10" : "bg-black/10",
                      )}
                      aria-hidden="true"
                    />

                    {/* Icon-only between lg (1024px) and xl (1280px) so the
                        bar isn't crowded; the label returns at xl+. */}
                    <Link
                      {...dl.linkProps}
                      aria-label={t("service.downloadApp", "Download App")}
                      title={t("service.downloadApp", "Download App")}
                      className={classNames(
                        "hidden lg:inline-flex shrink-0 items-center gap-0 xl:gap-2.5 whitespace-nowrap rounded-full py-1.5 ps-1.5 pe-1.5 xl:pe-4 text-sm font-semibold transition-all duration-300 hover:scale-105",
                        isDark
                          ? "bg-white text-black hover:bg-white/90"
                          : "bg-[#0b0d10] text-white hover:bg-black",
                        FOCUS_RING,
                      )}
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary-yellow)] text-black">
                        <Download className="h-4 w-4" />
                      </span>
                      <span className="hidden xl:inline">{t("service.downloadApp", "Download App")}</span>
                    </Link>

                    <a
                      href="https://booking.tareeqk.ae/login"
                      className={classNames(
                        "hidden lg:inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 xl:px-5 py-2.5 text-sm font-semibold text-black shadow-[0_8px_24px_rgba(247,178,5,0.35)] transition-all duration-300 hover:scale-105 hover:shadow-[0_10px_30px_rgba(247,178,5,0.5)]",
                        FOCUS_RING,
                      )}
                      style={{ background: "linear-gradient(135deg, var(--seconday-yellow), var(--primary-yellow))" }}
                    >
                      {t("landing.book", "Book Now")}
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Dashed "road marking" accent instead of a plain gradient
                  line — small brand touch, only once the header has a
                  backdrop so it doesn't compete with the hero above it.
                  `absolute` (not `fixed`), so it's unaffected by the
                  containing-block issue described above. */}
              {scrolled && (
                <div
                  className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-full opacity-70"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(90deg, var(--primary-yellow) 0px, var(--primary-yellow) 16px, transparent 16px, transparent 32px)",
                  }}
                  aria-hidden="true"
                />
              )}
            </div>

            {/* Backdrop — dims the page below the header while the drawer
                is open; stays mounted so opacity can transition both ways
                instead of popping in/out. Sibling of the bar div above, not
                a descendant, so its `fixed` positioning resolves against
                the viewport. `top`/`height` are the bar's measured height,
                not a guessed breakpoint value, so this always starts
                exactly where the bar ends. */}
            <div
              style={{ top: barHeight, height: `calc(100dvh - ${barHeight}px)` }}
              className={classNames(
                "lg:hidden fixed inset-x-0 z-40 bg-black/50 transition-opacity duration-500 ease-out",
                open ? "opacity-100" : "opacity-0 pointer-events-none",
              )}
              aria-hidden="true"
              onClick={close}
            />

            {/* Mobile Menu — slides in from the side (end edge: right in
                LTR, left in RTL) instead of dropping down from the top.
                `static` keeps it always mounted so the slide is driven
                directly off `open` with plain classes. Sized to its
                content (no bottom-0) instead of stretching to the full
                viewport height with empty space below the links. */}
            <DisclosurePanel
              static
              style={{ top: barHeight, maxHeight: `calc(100dvh - ${barHeight}px)` }}
              className={classNames(
                "lg:hidden fixed right-0 rtl:right-auto rtl:left-0 z-50",
                "w-[82%] max-w-sm overflow-y-auto",
                "border-l rtl:border-l-0 rtl:border-r rounded-bl-2xl rtl:rounded-bl-none rtl:rounded-br-2xl",
                isDark
                  ? "bg-[#0b0d10] border-white/[0.06]"
                  : "bg-white border-black/5",
                "shadow-2xl will-change-transform",
                "transition-transform duration-700 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
                open
                  ? "translate-x-0"
                  : "translate-x-full rtl:-translate-x-full pointer-events-none",
              )}
            >
              <div className="flex flex-col gap-1 p-4">
                {navigation.map((item, i) => {
                  const itemClasses = classNames(
                    "flex items-center justify-between px-4 py-3 rounded-xl text-base font-medium transition-all duration-300",
                    FOCUS_RING,
                    item.current && !item.dropdown
                      ? "text-black bg-[var(--primary-yellow)]"
                      : item.current && item.dropdown
                        ? isDark
                          ? "text-[var(--primary-yellow)] bg-white/5"
                          : "text-[var(--primary-yellow)] bg-black/[0.03]"
                        : isDark
                          ? "text-white/80 hover:bg-white/8"
                          : "text-gray-700 hover:bg-black/5",
                  )

                  // Cascade entrance: each item fades/slides in slightly
                  // after the last, only while opening — closing skips the
                  // stagger so the drawer feels snappy on the way out.
                  const itemMotion = {
                    className: classNames(
                      "transition-all duration-400 ease-out",
                      open ? "opacity-100 translate-x-0" : "opacity-0 translate-x-4",
                    ),
                    style: { transitionDelay: open ? `${180 + i * 70}ms` : "0ms" },
                  }

                  if (item.dropdown) {
                    const isGroupOpen = openMobileGroup === item.name
                    return (
                      <div
                        key={item.name}
                        style={itemMotion.style}
                        className={classNames(itemMotion.className, "flex flex-col")}
                      >
                        <div className={itemClasses}>
                          <Link
                            to={item.href}
                            onClick={() => {
                              window.scrollTo(0, 0)
                              close()
                            }}
                            onMouseEnter={() => prefetchRoute(item.href)}
                            viewTransition
                            className="flex-1"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenMobileGroup((prev) => (prev === item.name ? null : item.name))
                            }
                            aria-label={`Toggle ${item.name} list`}
                            aria-expanded={isGroupOpen}
                            className={classNames(
                              "-mr-1 rounded-full p-1.5 transition-colors hover:bg-black/10",
                              FOCUS_RING,
                            )}
                          >
                            <ChevronDown
                              className={classNames(
                                "h-4 w-4 transition-transform duration-300",
                                isGroupOpen && "rotate-180",
                              )}
                            />
                          </button>
                        </div>

                        {isGroupOpen && (
                          <div className="flex flex-col gap-1 py-1 pl-4">
                            {item.dropdown.filter((sub) => !sub.external).map((sub) => (
                              <Link
                                key={sub.href}
                                to={sub.href}
                                onClick={() => {
                                  window.scrollTo(0, 0)
                                  close()
                                }}
                                onMouseEnter={() => prefetchRoute(sub.href)}
                                viewTransition
                                className={classNames(
                                  "flex items-center gap-2.5 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors",
                                  FOCUS_RING,
                                  isDark
                                    ? "text-white/70 hover:bg-white/10 hover:text-white"
                                    : "text-gray-600 hover:bg-black/5 hover:text-black",
                                )}
                              >
                                {sub.Icon ? (
                                  <span
                                    className={classNames(
                                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                                      isDark
                                        ? "bg-white/10 text-[var(--primary-yellow)]"
                                        : "bg-[#fff3cc] text-[#6b4700]",
                                    )}
                                  >
                                    <sub.Icon className="h-4 w-4" aria-hidden="true" />
                                  </span>
                                ) : (
                                  <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[var(--primary-yellow)]" />
                                )}
                                <span className="flex-1">{sub.label}</span>
                                {sub.badge && (
                                  <span className="rounded-full bg-[#0b0d10] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--primary-yellow)]">
                                    {sub.badge}
                                  </span>
                                )}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  }

                  return item.name === t("navbar.contact") ? (
                    <HashLink
                      key={item.name}
                      to={item.href}
                      onClick={() => close()}
                      style={itemMotion.style}
                      className={classNames(itemMotion.className, itemClasses)}
                    >
                      {item.name}
                    </HashLink>
                  ) : (
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={() => {
                        window.scrollTo(0, 0)
                        close()
                      }}
                      onMouseEnter={() => prefetchRoute(item.href)}
                      viewTransition
                      style={itemMotion.style}
                      className={classNames(itemMotion.className, itemClasses)}
                    >
                      {item.name}
                    </Link>
                  )
                })}

                <div
                  style={{ transitionDelay: open ? `${180 + navigation.length * 70}ms` : "0ms" }}
                  className={classNames(
                    "transition-all duration-400 ease-out",
                    open ? "opacity-100 translate-x-0" : "opacity-0 translate-x-4",
                  )}
                >
                  <Link
                    {...dl.linkProps}
                    onClick={(e) => {
                      dl.onClick(e)
                      close()
                    }}
                    className={classNames(
                      "mb-2 flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-black shadow-[0_8px_24px_rgba(247,178,5,0.3)] transition-transform duration-300 hover:scale-[1.02]",
                      FOCUS_RING,
                    )}
                    style={{ background: "linear-gradient(135deg, var(--seconday-yellow), var(--primary-yellow))" }}
                  >
                    <Download className="h-4 w-4" />
                    {t("service.downloadApp", "Download App")}
                  </Link>
                  <div className="flex gap-2">
                    <a
                      href="https://booking.tareeqk.ae/login"
                      onClick={() => close()}
                      className={classNames(
                        "flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-transform duration-300 hover:scale-[1.02]",
                        isDark ? "bg-white text-black" : "bg-[#0b0d10] text-white",
                        FOCUS_RING,
                      )}
                    >
                      {t("landing.book", "Book Now")}
                    </a>
                    <a
                      href={fleetLoginUrl}
                      onClick={() => close()}
                      className={classNames(
                        "flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-transform duration-300 hover:scale-[1.02]",
                        isDark
                          ? "border-white/20 text-white"
                          : "border-black/15 text-black",
                        FOCUS_RING,
                      )}
                    >
                      <Building2 className="h-4 w-4" />
                      {t("navbar.fleetLogin", "Fleet Login")}
                    </a>
                  </div>
                </div>
              </div>
            </DisclosurePanel>
          </>
        )
      }}
    </Disclosure>
  )
}
