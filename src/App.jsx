import { SiteLayout } from './components/SiteLayout';
import Home from './pages/Home';
import { NotFound } from './pages/Information';

export default function App({ page }) {
    return <SiteLayout page={page}>{page.kind === 'home' ? <Home /> : <NotFound />}</SiteLayout>;
}
