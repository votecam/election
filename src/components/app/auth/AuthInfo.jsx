import { useState, useEffect } from 'react';

const images = [
  '/images/people(15).png',
  '/images/people(8).png',
  '/images/people(12).png',
];

// One slide per thing the portal manages: a big title with a short line under it.
const slides = [
  {
    title: 'Voter Guides',
    text: 'Publish clear, step-by-step guides that show citizens how to register, where to vote and what to bring on election day.',
  },
  {
    title: 'Candidate Profiles',
    text: "Keep every candidate's photo, party, position and biography accurate and up to date for voters.",
  },
  {
    title: 'Polling Locations',
    text: 'Manage polling centres across every region so citizens can find where they vote and how long the wait is.',
  },
  {
    title: 'Key Dates',
    text: 'Share registration deadlines, campaign periods and election-day timings so no one misses a step.',
  },
  {
    title: 'Civic Education',
    text: 'Send notifications and resources that help citizens understand their rights and the electoral process.',
  },
  {
    title: 'Citizen Feedback',
    text: 'Read what citizens report from the field, follow up on issues and export feedback for review.',
  },
];

const SLIDE_MS = 6000;

const AuthSidebar = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCurrent((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => clearInterval(timer);
  }, [current]);

  useEffect(() => {
    images.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  const imageIndex = current % images.length;

  return (
    <div className="hidden lg:block lg:w-3/5 bg-slate-900">
      <style>{`
        @keyframes authSlideIn {
          from { transform: translateY(14px); }
          to { transform: translateY(0); }
        }
        .auth-slide-in { animation: authSlideIn .6s ease-out; }
        @media (prefers-reduced-motion: reduce) { .auth-slide-in { animation: none; } }
      `}</style>

      <div className="relative h-full overflow-hidden">
        {images.map((src, index) => (
          <img
            key={src}
            src={src}
            alt=""
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out ${
              index === imageIndex ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}

        {/* Light at the top, dark at the bottom so the photo shows and the text stays readable */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.25) 40%, rgba(0,0,0,0.7) 72%, rgba(0,0,0,0.88) 100%)',
          }}
        />

        <div className="absolute inset-x-0 bottom-0 z-10 px-12 pb-12">
          <div key={current} className="auth-slide-in max-w-xl">
            <h2 className="text-5xl font-semibold leading-tight text-white">{slides[current].title}</h2>
            <p className="mt-4 text-lg leading-relaxed text-white/85">{slides[current].text}</p>
          </div>

          <div className="mt-8 flex items-center gap-2">
            {slides.map((slide, index) => (
              <button
                key={slide.title}
                type="button"
                onClick={() => setCurrent(index)}
                aria-label={`Show ${slide.title}`}
                aria-current={index === current ? 'true' : undefined}
                className="py-2 focus:outline-none"
              >
                <span
                  className={`block h-1 rounded-full transition-all duration-300 ${
                    index === current ? 'w-10 bg-white' : 'w-4 bg-white/35 hover:bg-white/60'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthSidebar;
