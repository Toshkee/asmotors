import { Logo } from "./Logo";

/**
 * Logo intro shown on the first visit of a session (like autoprestige.me's splash),
 * but it never blocks loading: it's static HTML + CSS that fades out on its own
 * after ~1.5s while the page and photos load underneath.
 */
export function Intro() {
  return (
    <div className="intro" aria-hidden>
      <div>
        <div className="intro-logo">
          <Logo asClassName="intro-as" motorsClassName="intro-motors" />
        </div>
        <div className="intro-bar" />
        <p className="intro-tag">Tirana</p>
      </div>
    </div>
  );
}

/**
 * Runs before first paint: skip the intro if it was already shown this session.
 * Safety net: always remove it after 2.2s, even if CSS animations are paused
 * (background tab, battery saver), so it can never cover the site.
 */
export const introScript = `(function(){var d=document.documentElement;function done(){d.classList.add('intro-seen')}try{if(sessionStorage.getItem('as-intro'))done();else sessionStorage.setItem('as-intro','1')}catch(e){}setTimeout(done,2200)})()`;
