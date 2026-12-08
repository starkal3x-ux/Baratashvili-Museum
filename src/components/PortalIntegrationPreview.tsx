import {
  ArrowUpRight,
  BookOpen,
  Box,
  Clock,
  Compass,
  Feather,
  GraduationCap,
  HelpCircle,
  Landmark,
  Layers,
  MapPin,
  Monitor,
  Puzzle,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import type { RoomId } from '../data/exhibits';

interface MuseumCardData {
  id: string;
  name: string;
  loc: string;
  founded: string;
  hours: string;
  mapUrl: string;
  desc: string;
  hasVirtualTour?: boolean;
}

const PORTAL_TABS = [
  { id: 'movements', label: 'მიმდინარეობები', icon: Layers },
  { id: 'presentations', label: 'პრეზენტაციები', icon: Monitor },
  { id: 'authors', label: 'ავტორები', icon: Feather },
  { id: 'museums', label: 'სახლ-მუზეუმები', icon: Landmark },
  { id: 'poems', label: 'ლექსების კატალოგი', icon: BookOpen },
  { id: 'quizzes', label: 'ქვიზები', icon: HelpCircle },
  { id: 'tests', label: 'ტესტები', icon: GraduationCap },
  { id: 'games', label: 'თამაშები', icon: Puzzle },
] as const;

const MUSEUMS_DATA: MuseumCardData[] = [
  {
    id: 'chavchavadze',
    name: 'ალექსანდრე ჭავჭავაძის სახლ-მუზეუმი',
    loc: 'სოფ. წინანდალი, თელავის მუნიციპალიტეტი',
    founded: '1946 წ.',
    hours: 'ყოველდღე: 10:00 – 18:00',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Tsinandali+Estate+Alexander+Chavchavadze+House+Museum',
    desc: 'ისტორიული სასახლე, XIX საუკუნის უნიკალური დეკორატიული ბაღი, ენოთეკა და უძველესი ღვინის მარანი, სადაც იკრიბებოდნენ ქართველი და ევროპელი მწერლები.',
  },
  {
    id: 'baratashvili',
    name: 'ნიკოლოზ ბარათაშვილის მემორიალური სახლ-მუზეუმი',
    loc: 'ქ. თბილისი, ჩახრუხაძის ქ. №17',
    founded: '1982 წ.',
    hours: 'სამშაბათი – კვირა: 10:00 – 18:00',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Nikoloz+Baratashvili+Memorial+House+Museum+Tbilisi',
    desc: 'განთავსებულია სახლში, სადაც პოეტმა გაატარა ცხოვრების მნიშვნელოვანი წლები; დაცულია პირადი ნივთები, ხელნაწერების ასლები და ეპოქის ავეჯი.',
    hasVirtualTour: true,
  },
  {
    id: 'ilia-kvareli',
    name: 'ილია ჭავჭავაძის სახელმწიფო მუზეუმი (ყვარელი)',
    loc: 'ქ. ყვარელი, შოთა რუსთაველის ქ. №2',
    founded: '1937 წ.',
    hours: 'სამშაბათი – კვირა: 10:00 – 17:30',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ilia+Chavchavadze+State+Museum+Kvareli',
    desc: 'მოიცავს ჭავჭავაძეების საგვარეულო სათავდაცვო კოშკს, მარანს, წყლის წისქვილს, ორსართულიან სახლსა და მემორიალურ ნივთებს.',
  },
  {
    id: 'ilia-saguramo',
    name: 'ილია ჭავჭავაძის საგურამოს სახელმწიფო მუზეუმი',
    loc: 'სოფ. საგურამო, მცხეთის მუნიციპალიტეტი',
    founded: '1951 წ.',
    hours: 'სამშაბათი – კვირა: 10:00 – 17:30',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ilia+Chavchavadze+Saguramo+State+Museum',
    desc: 'ილია ჭავჭავაძისა და ოლღა გურამიშვილის საზაფხულო რეზიდენცია, სადაც იმართებოდა ცნობილი „ილიაობები“.',
  },
  {
    id: 'akaki',
    name: 'აკაკი წერეთლის სახელმწიფო მუზეუმი',
    loc: 'სოფ. სხვიტორი, საჩხერის მუნიციპალიტეტი',
    founded: '1940 წ.',
    hours: 'სამშაბათი – კვირა: 10:00 – 17:00',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Akaki+Tsereteli+State+Museum+Skhvitori',
    desc: 'წერეთლების საგვარეულო ორსართულიანი სასახლე, პოეტის სამუშაო კაბინეტი, მდიდარი ბიბლიოთეკა და უნიკალური ფოტოარქივი.',
  },
  {
    id: 'vazha',
    name: 'ვაჟა-ფშაველას სახლ-მუზეუმი',
    loc: 'სოფ. ჩარგალი, დუშეთის მუნიციპალიტეტი',
    founded: '1961 წ.',
    hours: 'სამშაბათი – კვირა: 10:00 – 17:00',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Vazha-Pshavela+House+Museum+Chargali',
    desc: 'მოკრძალებული ფშაური ქვითკირის სახლი, სადაც ცხოვრობდა და ქმნიდა გენიალური მწერალი; დაცულია მისი სამუშაო მაგიდა და პირადი ნივთები.',
  },
];

interface PortalIntegrationPreviewProps {
  onLaunchVirtualMuseum: (startRoom: RoomId) => void;
}

export function PortalIntegrationPreview({ onLaunchVirtualMuseum }: PortalIntegrationPreviewProps) {
  const [otherTabNotice, setOtherTabNotice] = useState<string | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-[#faf9f6] text-slate-800 selection:bg-red-900 selection:text-white">
      {/* ზედა სანავიგაციო პანელი — make-public-41adb6.netlify.app-ის იდენტური სტილი */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between py-3 gap-3">
            {/* ლოგო და სათაური */}
            <div className="flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center font-portal-serif font-bold text-xl shadow-sm border border-slate-700">
                  XI
                </div>
                <div>
                  <h1 className="font-portal-serif font-bold text-lg sm:text-xl text-slate-900 leading-tight">
                    ქართული ლიტერატურა
                  </h1>
                  <p className="text-xs text-stone-500 font-medium">
                    XIX საუკუნის სასწავლო-ანალიტიკური პორტალი
                  </p>
                </div>
              </div>
            </div>

            {/* მთავარი მენიუ — აქტიურია „სახლ-მუზეუმები“ */}
            <nav
              aria-label="პორტალის ნავიგაცია"
              className="flex flex-wrap items-center gap-1.5 bg-stone-100 p-1.5 rounded-xl border border-stone-200/80"
            >
              {PORTAL_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = tab.id === 'museums';
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      if (tab.id === 'museums') {
                        setOtherTabNotice(null);
                      } else {
                        setOtherTabNotice(tab.label);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1.5 whitespace-nowrap ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-stone-600 hover:text-slate-900 hover:bg-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* მთავარი კონტენტი — სახლ-მუზეუმების განყოფილება */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {otherTabNotice && (
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs sm:text-sm text-amber-950 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p>
              განყოფილება <strong>„{otherTabNotice}“</strong> უცვლელად რჩება თქვენს ძირითად პორტალზე — ეს
              პრევიუ აჩვენებს მხოლოდ <strong>„სახლ-მუზეუმების“</strong> და{' '}
              <strong>ბარათაშვილის 3D მუზეუმის</strong> გაერთიანებას.
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href="https://make-public-41adb6.netlify.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 text-xs font-semibold inline-flex items-center gap-1.5 transition"
              >
                <span>ორიგინალი საიტი</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setOtherTabNotice(null)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-amber-800 hover:bg-amber-200/60 transition"
              >
                დახურვა
              </button>
            </div>
          </div>
        )}

        <section id="tab-museums">
          <div className="mb-8 border-b border-stone-200 pb-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 inline-block">
                ლიტერატურული გეოგრაფია
              </span>
              <h2 className="font-portal-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
                მწერალთა მემორიალური სახლ-მუზეუმები
              </h2>
              <p className="text-stone-600 text-sm sm:text-base mt-1">
                ისტორიული ადგილები, სადაც ცხოვრობდნენ და ქმნიდნენ XIX საუკუნის ქართველი კლასიკოსები.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onLaunchVirtualMuseum('main-salon')}
              className="self-start md:self-auto px-4 py-2.5 rounded-xl bg-[#0b3d2e] hover:bg-[#082d22] text-amber-100 text-xs sm:text-sm font-semibold transition flex items-center gap-2 shadow-sm shrink-0"
            >
              <Box className="w-4 h-4 text-amber-300" />
              <span>ბარათაშვილის 3D მუზეუმში შესვლა</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {MUSEUMS_DATA.map((m) => (
              <article
                key={m.id}
                className={`bg-white rounded-2xl p-6 transition flex flex-col justify-between ${
                  m.hasVirtualTour
                    ? 'border-2 border-emerald-800/35 shadow-sm hover:shadow-md ring-1 ring-amber-400/20'
                    : 'border border-stone-200 shadow-xs hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-emerald-800 font-semibold mb-2">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      {m.loc}
                    </span>
                    {m.hasVirtualTour && (
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-amber-900 bg-amber-100/90 border border-amber-300/70 px-2 py-0.5 rounded-md shrink-0">
                        3D ტური
                      </span>
                    )}
                  </div>

                  <h3 className="font-portal-serif font-bold text-lg text-slate-900 mb-2 leading-snug">
                    {m.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed mb-4">{m.desc}</p>
                </div>

                <div className="pt-3 border-t border-stone-100 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                    <span>
                      დაარსდა: <strong className="text-slate-800">{m.founded}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1 text-right">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      {m.hours}
                    </span>
                  </div>

                  {m.hasVirtualTour && (
                    <div className="rounded-xl bg-[#07291f] p-3 border border-emerald-900/80 space-y-2">
                      <button
                        type="button"
                        onClick={() => onLaunchVirtualMuseum('main-salon')}
                        className="w-full py-2.5 px-4 rounded-lg bg-amber-300 hover:bg-amber-200 text-emerald-950 text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Compass className="w-4 h-4 shrink-0" />
                        <span>3D ვირტუალური ტური (I დარბაზი)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onLaunchVirtualMuseum('adjoining-room')}
                        className="w-full py-2 px-3 rounded-lg bg-white/10 hover:bg-white/15 text-amber-100 text-xs font-medium transition flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                        <span>II დარბაზი · „მერანის“ ჰოლოგრამა</span>
                      </button>
                    </div>
                  )}

                  <a
                    href={m.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-700 text-emerald-900 hover:text-white border border-emerald-200 hover:border-emerald-700 text-xs font-semibold transition flex items-center justify-center gap-2"
                  >
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>ლოკაცია რუკაზე (Google Maps)</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
