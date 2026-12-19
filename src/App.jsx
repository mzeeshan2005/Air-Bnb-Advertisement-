import { Nav, Hero, Facts } from "./components/Top.jsx";
import Walkthrough from "./components/Walkthrough.jsx";
import Gallery from "./components/Gallery.jsx";
import { Highlights, Sleeping, Amenities, Reviews, Location, HostAndRules, FinalCTA, Footer, MobileBar } from "./components/Details.jsx";

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Facts />
        <Walkthrough />
        <Highlights />
        <Gallery />
        <Sleeping />
        <Amenities />
        <Reviews />
        <Location />
        <HostAndRules />
        <FinalCTA />
      </main>
      <Footer />
      <MobileBar />
    </>
  );
}
