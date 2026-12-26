import Footer from '../Footer';
import Header from '../Header';
import HelpChat from './HelpChat';
import PageOutlet from './PageOutlet';
import SkipLink from './SkipLink';

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <SkipLink />
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <PageOutlet />
      </main>
      <Footer />
      <HelpChat />
    </div>
  );
}
