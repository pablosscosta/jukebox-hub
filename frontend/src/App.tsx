import { Route, Routes } from 'react-router';
import { Footer } from './components/Footer';
import { AuthCallbackPage } from './pages/AuthCallbackPage';
import { GuestPage } from './pages/GuestPage';
import { HomePage } from './pages/HomePage';
import { HostPage } from './pages/HostPage';
import { PrivacyPage } from './pages/legal/PrivacyPage';
import { TermsPage } from './pages/legal/TermsPage';

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/auth/callback" element={<AuthCallbackPage />} />
        <Route path="/host" element={<HostPage />} />
        <Route path="/p/:partyId" element={<GuestPage />} />
        <Route path="/privacidade" element={<PrivacyPage />} />
        <Route path="/termos" element={<TermsPage />} />
      </Routes>
      <Footer />
    </>
  );
}

export default App;
