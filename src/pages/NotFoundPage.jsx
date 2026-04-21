import { Link } from 'react-router-dom';
import { Home, Heart, SearchX } from 'lucide-react';
import Button from '../components/ui/Button';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 p-4">
      <div className="text-center max-w-md animate-slideUp">
        <div className="mb-8">
          <div className="relative inline-block">
            <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-2xl shadow-blue-500/30 mb-6 mx-auto">
              <SearchX className="h-14 w-14 text-white" />
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg animate-float">
              <span className="text-white text-xs font-bold">?</span>
            </div>
          </div>

          <h1 className="text-7xl font-extrabold gradient-text mb-3">404</h1>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Page Not Found</h2>
          <p className="text-slate-500 leading-relaxed">
            The page you are looking for does not exist or has been moved. Let us get you back on track.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/dashboard">
            <Button size="lg">
              <Home className="h-5 w-5" /> Back to Dashboard
            </Button>
          </Link>
        </div>

        <div className="mt-12 flex items-center justify-center gap-2 text-slate-400">
          <Heart className="h-4 w-4" />
          <span className="text-sm font-medium">HealthNav</span>
        </div>
      </div>
    </div>
  );
}
