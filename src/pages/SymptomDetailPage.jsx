import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Stethoscope, Clock, Activity, CheckCircle, Lightbulb, Shield, Brain, HeartPulse } from 'lucide-react';
import * as symptomsApi from '../api/symptoms.api';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Alert from '../components/ui/Alert';
import { formatDateTime, capitalize } from '../utils/formatters';
import { TRIAGE_LEVELS, SYMPTOM_DURATIONS } from '../utils/constants';

function parseSymptoms(s) {
  if (!s) return [];
  if (Array.isArray(s)) return s;
  if (typeof s === 'object' && s.reported) return Array.isArray(s.reported) ? s.reported : [s.reported];
  if (typeof s === 'string') {
    try { const p = JSON.parse(s); return parseSymptoms(p); } catch { return [s]; }
  }
  return [];
}

function parseAiResponse(r) {
  if (!r) return {};
  if (typeof r === 'string') { try { return JSON.parse(r); } catch { return {}; } }
  return r;
}

export default function SymptomDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [check, setCheck] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCheck = async () => {
      try {
        const { data } = await symptomsApi.getSymptomCheck(id);
        setCheck(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load symptom check');
      } finally {
        setLoading(false);
      }
    };
    fetchCheck();
  }, [id]);

  if (loading) return <LoadingSpinner size="lg" message="Loading details..." className="min-h-[50vh]" />;
  if (error) return <Alert variant="error">{error}</Alert>;
  if (!check) return <Alert variant="error">Symptom check not found</Alert>;

  const triage = TRIAGE_LEVELS[check.triage_level];
  const symptomsData = typeof check.symptoms === 'object' && !Array.isArray(check.symptoms) ? check.symptoms : {};
  const symptomsList = parseSymptoms(check.symptoms);
  const duration = symptomsData.duration || check.duration;
  const severity = symptomsData.severity || check.severity;
  const durationLabel = SYMPTOM_DURATIONS?.find((d) => d.value === duration)?.label || duration || 'Not specified';
  const ai = parseAiResponse(check.ai_response);

  const conditions = ai.possible_conditions || check.possible_conditions || [];
  const warningsSigns = ai.warning_signs || check.warning_signs || [];
  const selfCareTips = ai.self_care_tips || check.self_care_tips || [];
  const recommendedAction = ai.recommended_action || check.recommended_action || '';
  const followUp = ai.follow_up_timeline || '';
  const seekEmergency = ai.when_to_seek_emergency || '';
  const modelUsed = ai.model_used || '';
  const confidence = ai.confidence || '';
  const disclaimer = ai.disclaimer || 'This is an AI-generated assessment. Please consult a healthcare professional.';

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-fadeIn">
      <button onClick={() => navigate('/symptoms')} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 font-medium transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Symptom Checker
      </button>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-800">Symptom Check Results</h1>
        <span className="text-sm text-slate-400">{formatDateTime(check.created_at)}</span>
      </div>

      {/* Triage Level Banner */}
      <div className={`flex items-center gap-4 p-5 rounded-2xl border-2 ${triage?.borderClass || 'border-slate-200'} ${triage?.bgClass || 'bg-slate-50'}`}>
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${triage?.gradient || 'from-gray-500 to-gray-600'} flex items-center justify-center shadow-lg`}>
          <AlertCircle className="h-5 w-5 text-white" />
        </div>
        <div className="flex-1">
          <p className={`font-bold text-lg ${triage?.textClass || 'text-slate-700'}`}>
            {triage?.label || capitalize(check.triage_level)} Priority
          </p>
          <p className="text-sm text-slate-500">Triage assessment level</p>
        </div>
        {confidence && (
          <Badge color={confidence === 'high' ? 'green' : confidence === 'medium' ? 'yellow' : 'gray'}>
            {capitalize(confidence)} confidence
          </Badge>
        )}
      </div>

      {/* Recommended Action */}
      {recommendedAction && (
        <div className="bg-blue-50 rounded-2xl border border-blue-200 p-6">
          <div className="flex items-center gap-2 mb-3">
            <HeartPulse className="h-5 w-5 text-blue-700" />
            <h3 className="font-bold text-blue-800">Recommended Action</h3>
          </div>
          <p className="text-sm text-blue-800 leading-relaxed">{recommendedAction}</p>
          {followUp && (
            <p className="text-xs text-blue-600 mt-3 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> Follow-up: {followUp}
            </p>
          )}
        </div>
      )}

      {/* Reported Symptoms */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-4">
          <Stethoscope className="h-5 w-5 text-blue-600" />
          <h3 className="font-bold text-slate-800">Reported Symptoms</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {symptomsList.map((s, i) => (
            <Badge key={i} color="blue">{typeof s === 'string' ? s : s.name || JSON.stringify(s)}</Badge>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
            <Clock className="h-4 w-4 text-amber-600" />
            <div>
              <p className="text-[10px] font-medium text-slate-400 uppercase">Duration</p>
              <p className="text-sm font-bold text-slate-700">{durationLabel}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
            <Activity className="h-4 w-4 text-violet-600" />
            <div>
              <p className="text-[10px] font-medium text-slate-400 uppercase">Severity</p>
              <p className="text-sm font-bold text-slate-700">{severity ? `${severity}/10` : 'Not rated'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Possible Conditions */}
      {conditions.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="h-5 w-5 text-purple-600" />
            <h3 className="font-bold text-slate-800">Possible Conditions</h3>
          </div>
          <div className="space-y-3">
            {conditions.map((c, i) => {
              const name = typeof c === 'string' ? c : c.name;
              const explanation = typeof c === 'object' ? c.explanation : '';
              const likelihood = typeof c === 'object' ? c.likelihood : '';
              const likelihoodColor = likelihood === 'high' ? 'red' : likelihood === 'medium' ? 'yellow' : 'gray';
              return (
                <div key={i} className="p-4 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 text-xs font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                    <p className="text-sm font-bold text-slate-800 flex-1">{name}</p>
                    {likelihood && <Badge color={likelihoodColor}>{capitalize(likelihood)} likelihood</Badge>}
                  </div>
                  {explanation && <p className="text-xs text-slate-500 mt-2 ml-9 leading-relaxed">{explanation}</p>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Warning Signs */}
      {warningsSigns.length > 0 && (
        <div className="bg-red-50 rounded-2xl border border-red-200 p-6">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="h-5 w-5 text-red-700" />
            <h3 className="font-bold text-red-800">Warning Signs to Watch For</h3>
          </div>
          <ul className="space-y-2">
            {warningsSigns.map((w, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-red-700">
                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" /> {w}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* When to Seek Emergency */}
      {seekEmergency && (
        <div className="bg-orange-50 rounded-2xl border border-orange-200 p-6">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="h-5 w-5 text-orange-700" />
            <h3 className="font-bold text-orange-800">When to Seek Emergency Care</h3>
          </div>
          <p className="text-sm text-orange-700 leading-relaxed">{seekEmergency}</p>
        </div>
      )}

      {/* Self-Care Tips */}
      {selfCareTips.length > 0 && (
        <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-6">
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="h-5 w-5 text-emerald-700" />
            <h3 className="font-bold text-emerald-800">Self-Care Tips</h3>
          </div>
          <ul className="space-y-2">
            {selfCareTips.map((t, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-emerald-700">
                <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" /> {t}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Disclaimer */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5">
        <p className="text-xs text-slate-500 leading-relaxed">{disclaimer}</p>
        {modelUsed && <p className="text-[10px] text-slate-400 mt-2">Analysis by: {modelUsed}</p>}
      </div>

      <div className="flex gap-3">
        <Button variant="secondary" onClick={() => navigate('/symptoms')}>Back to Checker</Button>
        <Button onClick={() => navigate('/symptoms')}>New Check</Button>
      </div>
    </div>
  );
}
