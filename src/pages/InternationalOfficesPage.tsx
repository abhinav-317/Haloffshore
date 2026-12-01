import type { ComponentType, ReactNode } from "react"
import {
  BadgeCheck,
  Building2,
  FileText,
  Globe2,
  Landmark,
  Mail,
  MapPin,
  Phone,
  UserRound,
} from "lucide-react"
import { Link } from "react-router"
import { Footer } from "../sections/footer"
import { PageSeo } from "../components/seo"
import { ROUTE_SEO } from "../config/site"
import "./InternationalOfficesPage.css"

type Icon = ComponentType<{ className?: string }>

const offices = [
  {
    accent: "orange",
    icon: Landmark,
    title: "HAL Energy LLC – KSA",
    location: "Al Khobar, Kingdom of Saudi Arabia",
    information: [
      ["Commercial Registration No.", "705224715", FileText],
      ["Nationalization Certificate ID", "187666-11704606", BadgeCheck],
      ["Aramco ANID Number", "AN11240217165", FileText],
      ["Aramco Vendor Code", "10120609", BadgeCheck],
    ] as const,
    address: (
      <>
        <strong>BANDARIYAH TOWER – A</strong><br />
        Office No. 501, 5th Floor<br />
        Prince Faisal Bin Fahd Road (Pepsi Road)<br />
        Al Bandariyah District, Al Khobar 34424<br />
        Eastern Province, Kingdom of Saudi Arabia
      </>
    ),
    person: "Ms. Fadella Abdullah",
    role: "HR & Admin Officer",
    phone: "+966 55 652 4049",
    phoneHref: "tel:+966556524049",
    email: "fadella@halenergysaudi.com",
  },
  {
    accent: "blue",
    icon: Building2,
    title: "HAL Contracting LLC – UAE",
    location: "Abu Dhabi, United Arab Emirates",
    information: [
      ["Licence No.", "CN – 6327005", FileText],
      ["ADCCI No.", "8800136055", BadgeCheck],
      ["ICP Establishment Card No.", "934269", BadgeCheck],
    ] as const,
    address: (
      <>
        Company Name: HAL Contracting LLC<br />
        Office: Level 8, Aya Business Center – Branch 1<br />
        Building: Al Ghaith Tower<br />
        Street: Hamdan Street<br />
        P.O. Box: 45526<br />
        Emirate: Abu Dhabi<br />
        Country: United Arab Emirates
      </>
    ),
    person: "Mr. Shefin Yoosaf Idukki",
    role: "PRO & HR Coordinator",
    phone: "+971 56 661 9162",
    phoneHref: "tel:+971566619162",
    email: "shefin@haloffshore.com",
  },
] as const

function SectionLabel({ children }: { children: ReactNode }) {
  return <h4 className="io-section-label">{children}</h4>
}

function InfoRow({ icon: Icon, label, value }: { icon: Icon; label: string; value: string }) {
  return (
    <div className="io-info-row">
      <Icon className="io-row-icon" aria-hidden="true" />
      <span className="io-row-label">{label}</span>
      <span className="io-row-value">{value}</span>
    </div>
  )
}

function OfficeCard({ office }: { office: (typeof offices)[number] }) {
  const Icon = office.icon
  return (
    <article className={`io-card io-card-${office.accent}`}>
      <header className="io-card-header">
        <div className="io-company-icon"><Icon aria-hidden="true" /></div>
        <div>
          <h2>{office.title}</h2>
          <div className="io-location"><MapPin aria-hidden="true" /> {office.location}</div>
        </div>
      </header>

      <div className="io-card-section">
        <SectionLabel>Company Information</SectionLabel>
        <div className="io-info-list">
          {office.information.map(([label, value, RowIcon]) => (
            <InfoRow key={label} icon={RowIcon} label={label} value={value} />
          ))}
        </div>
      </div>

      <div className="io-card-section">
        <SectionLabel>Office Address</SectionLabel>
        <div className="io-address"><MapPin aria-hidden="true" /><p>{office.address}</p></div>
      </div>

      <div className="io-card-section io-contact-section">
        <SectionLabel>Contact Person</SectionLabel>
        <div className="io-person"><UserRound aria-hidden="true" /><p><strong>{office.person}</strong><span>{office.role}</span></p></div>
        <a className="io-contact-row" href={office.phoneHref}><Phone aria-hidden="true" /> {office.phone}</a>
        <a className="io-contact-row" href={`mailto:${office.email}`}><Mail aria-hidden="true" /> <span>{office.email}</span></a>
      </div>
    </article>
  )
}

export function InternationalOfficesPage() {
  const seo = ROUTE_SEO["/about/international-offices"]
  return (
    <div className="io-page">
      <PageSeo title={seo.title} description={seo.description} path={seo.path} />
      <main className="io-main">
        <div className="io-map" aria-hidden="true" />
        <div className="io-container">
          <nav className="io-breadcrumb" aria-label="Breadcrumb"><Link to="/about">About Us</Link><span>/</span><span>International Presence</span></nav>
          <div className="io-intro">
            <p className="io-eyebrow">HAL GROUP</p>
            <h1>International Presence</h1>
            <p className="io-lead">Subsidiary companies in Saudi Arabia and the UAE.<br className="io-desktop-break" /> Mumbai remains the registered headquarters of HAL Offshore Limited.</p>
          </div>
          <div className="io-grid">{offices.map((office) => <OfficeCard key={office.title} office={office} />)}</div>
          <a className="io-cta" href="mailto:info@haloffshore.com"><Globe2 aria-hidden="true" /> For more inquiries or collaborations, we’d love to hear from you.</a>
        </div>
      </main>
      <Footer />
    </div>
  )
}
