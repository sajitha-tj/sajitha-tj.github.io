import About from "@/components/About";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import Resume from "@/components/Resume";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <div className="font-archivo text-[17px] leading-normal text-ink">
          <About />
          <Projects />
          <Resume />
        </div>
      </main>
      <Footer />
    </>
  );
}
