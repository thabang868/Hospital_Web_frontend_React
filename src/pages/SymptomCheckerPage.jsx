import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ChevronRight, Stethoscope, Clock, AlertCircle, CheckCircle, Lightbulb, ShieldCheck } from 'lucide-react';
import * as symptomsApi from '../api/symptoms.api';
import * as familyApi from '../api/family.api';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Alert from '../components/ui/Alert';
import EmptyState from '../components/ui/EmptyState';
import { COMMON_SYMPTOMS, SYMPTOM_DURATIONS, TRIAGE_LEVELS } from '../utils/constants';
import { formatTimeAgo, capitalize } from '../utils/formatters';

function TriageResult({ result, onNewCheck }) {
  const triage = TRIAGE_LEVELS[result.triage_level];
  return (
    <div className="space-y-5 animate-slideUp">
      <div className={`rounded-2xl border-2 p-6 text-center ${triage?.borderClass || 'border-slate-200'} ${triage?.bgClass || 'bg-slate-50'}`}>
        <div className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold mb-3 bg-gradient-to-r ${triage?.gradient || 'from-gray-500 to-gray-600'} text-white shadow-lg`}>
          <AlertCircle className="h-4 w-4" />
          {triage?.label || capitalize(result.triage_level)} Priority
        </div>
        <h3 className="text-xl font-bold text-slate-800 mt-3">AI Triage Assessment</h3>
        <p className="text-sm text-slate-500 mt-1">Based on your reported symptoms</p>
      </div>

      {result.possible_conditions?.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <Stethoscope className="h-4 w-4 text-blue-600" />
            </div>
            <h4 className="font-bold text-slate-800">Possible Conditions</h4>
          </div>
          <ul className="space-y-2">
            {result.possible_conditions.map((c, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-slate-600 p-2 rounded-lg hover:bg-slate-50">
                <span className="mt-1.5 h-2 w-2 rounded-full bg-blue-500 flex-shrink-0" />
                {typeof c === 'string' ? c : c.name}
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.recommendations?.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
              <CheckCircle className="h-4 w-4 text-emerald-600" />
            </div>
            <h4 className="font-bold text-slate-800">Recommendations</h4>
          </div>
          <ul className="space-y-2">
            {result.recommendations.map((r, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-slate-600 p-2 rounded-lg hover:bg-slate-50">
                <span className="mt-1.5 h-2 w-2 rounded-full bg-emerald-500 flex-shrink-0" />
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.warning_signs?.length > 0 && (
        <div className="bg-red-50 rounded-2xl border border-red-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center">
              <AlertCircle className="h-4 w-4 text-red-600" />
            </div>
            <h4 className="font-bold text-red-800">Warning Signs to Watch</h4>
          </div>
          <ul className="space-y-2">
            {result.warning_signs.map((w, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-red-700">
                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                {w}
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.self_care_tips?.length > 0 && (
        <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
              <Lightbulb className="h-4 w-4 text-emerald-600" />
            </div>
            <h4 className="font-bold text-emerald-800">Self-Care Tips</h4>
          </div>
          <ul className="space-y-2">
            {result.self_care_tips.map((t, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-emerald-700">
                <span className="mt-1.5 h-2 w-2 rounded-full bg-emerald-500 flex-shrink-0" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
        <p className="text-xs text-slate-400 text-center">This is an AI-powered assessment and should not replace professional medical advice. Consult a healthcare provider for proper diagnosis.</p>
      </div>

      <div className="text-center pt-2">
        <Button onClick={onNewCheck} variant="secondary">Start New Check</Button>
      </div>
    </div>
  );
}

export default function SymptomCheckerPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [symptomSearch, setSymptomSearch] = useState('');
  const [duration, setDuration] = useState('');
  const [severity, setSeverity] = useState(5);
  const [notes, setNotes] = useState('');
  const [familyMemberId, setFamilyMemberId] = useState('');
  const [familyMembers, setFamilyMembers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [historyRes, familyRes] = await Promise.allSettled([
          symptomsApi.getSymptomHistory(),
          familyApi.getFamilyMembers(),
        ]);
        if (historyRes.status === 'fulfilled') {
          const h = historyRes.value.data;
          setHistory(Array.isArray(h) ? h : []);
        }
        if (familyRes.status === 'fulfilled') {
          const f = familyRes.value.data;
          setFamilyMembers(Array.isArray(f) ? f : []);
        }
      } catch {} finally {
        setHistoryLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredSymptoms = COMMON_SYMPTOMS.filter(
    (s) => s.toLowerCase().includes(symptomSearch.toLowerCase()) && !selectedSymptoms.includes(s)
  );

  const addSymptom = (symptom) => {
    if (!selectedSymptoms.includes(symptom)) setSelectedSymptoms([...selectedSymptoms, symptom]);
    setSymptomSearch('');
  };

  const addCustomSymptom = () => {
    const trimmed = symptomSearch.trim();
    if (trimmed && !selectedSymptoms.includes(trimmed)) {
      setSelectedSymptoms([...selectedSymptoms, trimmed]);
      setSymptomSearch('');
    }
  };

  const removeSymptom = (symptom) => setSelectedSymptoms(selectedSymptoms.filter((s) => s !== symptom));

  const handleSubmit = async () => {
    if (selectedSymptoms.length === 0 || !duration) return;
    try {
      setSubmitting(true);
      setError('');
      const payload = { symptoms: selectedSymptoms, duration, severity, notes: notes || undefined, family_member_id: familyMemberId || undefined };
      const { data } = await symptomsApi.checkSymptoms(payload);
      setResult(data);
      try { const h = await symptomsApi.getSymptomHistory(); setHistory(Array.isArray(h.data) ? h.data : []); } catch {}
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to check symptoms. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setStep(1); setSelectedSymptoms([]); setSymptomSearch(''); setDuration(''); setSeverity(5); setNotes(''); setFamilyMemberId(''); setResult(null); setError('');
  };

  const severityColor = severity <= 3 ? 'text-emerald-600' : severity <= 6 ? 'text-amber-600' : 'text-red-600';

  return (
    <div className="space-y-8 animate-fadeIn">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-800">Symptom Checker</h1>
        <p className="text-slate-500 mt-1">Describe your symptoms for an AI-powered assessment</p>
      </div>

      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}

      {result ? (
        <TriageResult result={result} onNewCheck={resetForm} />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          {/* Progress bar */}
          <div className="h-1.5 bg-slate-100">
            <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500 rounded-full" style={{ width: `${(step / 3) * 100}%` }} />
          </div>

          {/* Step indicator */}
          <div className="px-6 py-5 border-b border-slate-100">
            <div className="flex items-center gap-3">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex items-center gap-3">
                  <div className={`h-9 w-9 rounded-xl flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                    step >= s ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25' : 'bg-slate-100 text-slate-400'
                  }`}>
                    {s}
                  </div>
                  {s < 3 && <div className={`h-0.5 w-8 rounded-full transition-all duration-500 ${step > s ? 'bg-blue-500' : 'bg-slate-200'}`} />}
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Step 1 */}
            {step === 1 && (
              <div className="space-y-5">
                <h3 className="text-lg font-bold text-slate-800">What symptoms are you experiencing?</h3>
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={symptomSearch}
                    onChange={(e) => setSymptomSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (filteredSymptoms.length > 0 ? addSymptom(filteredSymptoms[0]) : addCustomSymptom())}
                    placeholder="Search or type a symptom..."
                    className="w-full pl-10 pr-4 h-12 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>

                {selectedSymptoms.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedSymptoms.map((s) => (
                      <span key={s} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 rounded-xl text-sm font-medium border border-blue-200">
                        {s}
                        <button onClick={() => removeSymptom(s)} className="hover:text-blue-900 transition-colors">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {symptomSearch && (
                  <div className="border border-slate-200 rounded-xl max-h-48 overflow-y-auto shadow-lg">
                    {filteredSymptoms.slice(0, 8).map((s) => (
                      <button key={s} onClick={() => addSymptom(s)} className="w-full text-left px-4 py-3 text-sm hover:bg-blue-50 border-b border-slate-50 last:border-0 transition-colors text-slate-700">
                        {s}
                      </button>
                    ))}
                    {filteredSymptoms.length === 0 && symptomSearch.trim() && (
                      <button onClick={addCustomSymptom} className="w-full text-left px-4 py-3 text-sm text-blue-600 hover:bg-blue-50 font-medium">
                        Add &quot;{symptomSearch.trim()}&quot;
                      </button>
                    )}
                  </div>
                )}

                {!symptomSearch && (
                  <div>
                    <p className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wide">Common symptoms</p>
                    <div className="flex flex-wrap gap-2">
                      {COMMON_SYMPTOMS.filter((s) => !selectedSymptoms.includes(s)).slice(0, 12).map((s) => (
                        <button key={s} onClick={() => addSymptom(s)} className="px-3.5 py-2 bg-slate-50 text-slate-600 rounded-xl text-sm font-medium hover:bg-blue-50 hover:text-blue-600 border border-slate-200 hover:border-blue-200 transition-all">
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <Button onClick={() => setStep(2)} disabled={selectedSymptoms.length === 0}>Continue</Button>
                </div>
              </div>
            )}

            {/* Step 2 */}
            {step === 2 && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-slate-800">Duration and severity</h3>
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1.5">How long have you had these symptoms?</label>
                  <select value={duration} onChange={(e) => setDuration(e.target.value)} className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white">
                    <option value="">Select duration</option>
                    {SYMPTOM_DURATIONS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-3">
                    Severity: <span className={`font-bold text-lg ${severityColor}`}>{severity}/10</span>
                  </label>
                  <input type="range" min="1" max="10" value={severity} onChange={(e) => setSeverity(Number(e.target.value))} className="w-full" />
                  <div className="flex justify-between text-xs text-slate-400 mt-1 font-medium">
                    <span className="text-emerald-500">Mild</span>
                    <span className="text-amber-500">Moderate</span>
                    <span className="text-red-500">Severe</span>
                  </div>
                </div>
                <div className="flex justify-between pt-2">
                  <Button variant="secondary" onClick={() => setStep(1)}>Back</Button>
                  <Button onClick={() => setStep(3)} disabled={!duration}>Continue</Button>
                </div>
              </div>
            )}

            {/* Step 3 */}
            {step === 3 && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-slate-800">Additional information</h3>
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1.5">Additional notes (optional)</label>
                  <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any additional context..." rows={3} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none" />
                </div>
                {familyMembers.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1.5">Check for (optional)</label>
                    <select value={familyMemberId} onChange={(e) => setFamilyMemberId(e.target.value)} className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white">
                      <option value="">Myself</option>
                      {familyMembers.map((m) => <option key={m._id || m.id} value={m._id || m.id}>{m.first_name} {m.last_name} ({capitalize(m.relationship)})</option>)}
                    </select>
                  </div>
                )}
                <div className="bg-slate-50 rounded-xl p-4 space-y-2 border border-slate-200">
                  <h4 className="text-sm font-bold text-slate-700">Summary</h4>
                  <p className="text-sm text-slate-600"><span className="font-medium">Symptoms:</span> {selectedSymptoms.join(', ')}</p>
                  <p className="text-sm text-slate-600"><span className="font-medium">Duration:</span> {SYMPTOM_DURATIONS.find((d) => d.value === duration)?.label}</p>
                  <p className="text-sm text-slate-600"><span className="font-medium">Severity:</span> {severity}/10</p>
                </div>
                <div className="flex justify-between pt-2">
                  <Button variant="secondary" onClick={() => setStep(2)}>Back</Button>
                  <Button onClick={handleSubmit} loading={submitting}>
                    <Stethoscope className="h-4 w-4" /> Analyze Symptoms
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* History */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 mb-4">Symptom Check History</h2>
        {historyLoading ? (
          <LoadingSpinner size="sm" />
        ) : history.length === 0 ? (
          <EmptyState icon={Stethoscope} title="No symptom checks yet" description="Your symptom check history will appear here" />
        ) : (
          <div className="space-y-3">
            {history.map((check) => {
              const triage = TRIAGE_LEVELS[check.triage_level];
              return (
                <div key={check._id || check.id} onClick={() => navigate(`/symptoms/${check._id || check.id}`)} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm hover:shadow-lg hover:scale-[1.01] transition-all duration-300 cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: triage?.bgColor || '#f3f4f6' }}>
                      <Stethoscope className="h-5 w-5" style={{ color: triage?.color || '#6b7280' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-700 truncate">{(() => { const s = check.symptoms?.reported || check.symptoms; const arr = Array.isArray(s) ? s : typeof s === 'string' ? (() => { try { const p = JSON.parse(s); return Array.isArray(p) ? p : [s]; } catch { return [s]; } })() : []; return arr.join(', ') || 'Symptoms'; })()}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Clock className="h-3 w-3 text-slate-400" />
                        <span className="text-xs text-slate-400">{formatTimeAgo(check.created_at)}</span>
                      </div>
                    </div>
                    <Badge color={check.triage_level === 'emergency' ? 'red' : check.triage_level === 'urgent' ? 'orange' : 'green'}>
                      {triage?.label || capitalize(check.triage_level)}
                    </Badge>
                    <ChevronRight className="h-4 w-4 text-slate-300 flex-shrink-0" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
