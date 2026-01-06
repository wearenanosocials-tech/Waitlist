import Header from './components/Header';
import Hero from './components/Hero';
import Stats from './components/Stats';
import Statement from './components/Statement';
import Capabilities from './components/Capabilities';
import Status from './components/Status';
import WaitlistForm from './components/WaitlistForm';
import Footer from './components/Footer';

export default function Home() {
    return (
        <>
            <Header />
            <Hero />
            <Stats />
            <Statement />
            <Capabilities />
            <Status />
            <WaitlistForm />
            <Footer />
        </>
    );
}
