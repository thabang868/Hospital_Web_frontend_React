import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Users, ChevronRight, ChevronLeft, Calendar, Clock, MapPin, Trash2, Bell, Pill } from 'lucide-react';
import * as familyApi from '../api/family.api';
import * as calendarApi from '../api/calendar.api';
import * as medsApi from '../api/medications.api';
import { familyMemberSchema } from '../utils/validators';
import { RELATIONSHIPS, GENDERS } from '../utils/constants';
import { capitalize, calculateAge, formatDate } from '../utils/formatters';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Alert from '../components/ui/Alert';
import EmptyState from '../components/ui/EmptyState';

const EVENT_COLORS = ['#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#EF4444'];
const EVENT_TYPES = [
  { value: 'general', label: 'General' },
  { value: 'appointment', label: 'Doctor Appointment' },
  { value: 'medication', label: 'Medication' },
  { value: 'activity', label: 'Activity' },
  { value: 'checkup', label: 'Health Checkup' },
];

function AddMemberForm({ onSubmit, onCancel, loading }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(familyMemberSchema),
    defaultValues: { first_name: '', last_name: '', relationship: '', date_of_birth: '', gender: '' },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Input label="First name" error={errors.first_name?.message} {...register('first_name')} />
        <Input label="Last name" error={errors.last_name?.message} {...register('last_name')} />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-600 mb-1.5">Relationship</label>
        <select {...register('relationship')} className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all">
          <option value="">Select relationship</option>
          {RELATIONSHIPS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        {errors.relationship && <p className="mt-1.5 text-xs font-medium text-red-500">{errors.relationship.message}</p>}
      </div>
      <Input label="Date of birth" type="date" {...register('date_of_birth')} />
      <div>
        <label className="block text-sm font-medium text-slate-600 mb-1.5">Gender</label>
        <select {...register('gender')} className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all">
          <option value="">Select gender</option>
          {GENDERS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
        </select>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="secondary" type="button" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>Add Member</Button>
      </div>
    </form>
  );
}

function EventForm({ onSubmit, onCancel, members, loading, defaultDate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [eventType, setEventType] = useState('general');
  const [eventDate, setEventDate] = useState(defaultDate || new Date().toISOString().split('T')[0]);
  const [eventTime, setEventTime] = useState('09:00');
  const [endTime, setEndTime] = useState('');
  const [location, setLocation] = useState('');
  const [reminderMinutes, setReminderMinutes] = useState(30);
  const [color, setColor] = useState('#3B82F6');
  const [familyMemberId, setFamilyMemberId] = useState('');

  const handleSubmitForm = (e) => {
    e.preventDefault();
    if (!title || !eventDate) return;
    onSubmit({ title, description, event_type: eventType, event_date: eventDate, event_time: eventTime || null, end_time: endTime || null, location, reminder_minutes: reminderMinutes, color, family_member_id: familyMemberId || null });
  };

  return (
    <form onSubmit={handleSubmitForm} className="space-y-4">
      <Input label="Event title" value={title} onChange={(e) => setTitle(e.target.value)} required />
      <div>
        <label className="block text-sm font-medium text-slate-600 mb-1.5">Type</label>
        <select value={eventType} onChange={(e) => setEventType(e.target.value)} className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm bg-white">
          {EVENT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input label="Date" type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} required />
        <Input label="Time" type="time" value={eventTime} onChange={(e) => setEventTime(e.target.value)} />
      </div>
      <Input label="End time (optional)" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
      <Input label="Location (optional)" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g., Dr. Smith's Office" />
      {members.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1.5">For family member (optional)</label>
          <select value={familyMemberId} onChange={(e) => setFamilyMemberId(e.target.value)} className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm bg-white">
            <option value="">Myself</option>
            {members.map((m) => <option key={m.id} value={m.id}>{m.first_name} {m.last_name}</option>)}
          </select>
        </div>
      )}
      <div>
        <label className="block text-sm font-medium text-slate-600 mb-1.5">Remind me</label>
        <select value={reminderMinutes} onChange={(e) => setReminderMinutes(parseInt(e.target.value))} className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm bg-white">
          <option value={5}>5 minutes before</option>
          <option value={15}>15 minutes before</option>
          <option value={30}>30 minutes before</option>
          <option value={60}>1 hour before</option>
          <option value={1440}>1 day before</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-600 mb-1.5">Color</label>
        <div className="flex gap-2">
          {EVENT_COLORS.map((c) => (
            <button key={c} type="button" onClick={() => setColor(c)} className={`w-8 h-8 rounded-full transition-all ${color === c ? 'ring-2 ring-offset-2 ring-blue-500 scale-110' : 'hover:scale-110'}`} style={{ backgroundColor: c }} />
          ))}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-600 mb-1.5">Description (optional)</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm resize-none" />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="secondary" type="button" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>Save Event</Button>
      </div>
    </form>
  );
}

function MiniCalendar({ currentMonth, events, onSelectDate, selectedDate }) {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date().toISOString().split('T')[0];

  const eventDates = useMemo(() => {
    const dates = {};
    events.forEach((e) => {
      const d = e.event_date?.split('T')[0] || e.event_date;
      if (!dates[d]) dates[d] = [];
      dates[d].push(e.color || '#3B82F6');
    });
    return dates;
  }, [events]);

  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);

  return (
    <div className="grid grid-cols-7 gap-1">
      {['S','M','T','W','T','F','S'].map((d, i) => (
        <div key={i} className="text-center text-xs font-bold text-slate-400 py-1">{d}</div>
      ))}
      {days.map((d, i) => {
        if (d === null) return <div key={i} />;
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const isToday = dateStr === today;
        const isSelected = dateStr === selectedDate;
        const dayEvents = eventDates[dateStr];
        return (
          <button key={i} onClick={() => onSelectDate(dateStr)} className={`relative h-10 rounded-lg text-sm font-medium transition-all ${isSelected ? 'bg-blue-600 text-white shadow-lg' : isToday ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-100 text-slate-700'}`}>
            {d}
            {dayEvents && (
              <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 flex gap-0.5">
                {dayEvents.slice(0, 3).map((c, j) => (
                  <div key={j} className="w-1 h-1 rounded-full" style={{ backgroundColor: isSelected ? 'white' : c }} />
                ))}
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default function FamilyPage() {
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
  const [events, setEvents] = useState([]);
  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [activeTab, setActiveTab] = useState('members');

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [memRes, evtRes, medRes] = await Promise.allSettled([
        familyApi.getFamilyMembers(),
        calendarApi.getAll({ month: currentMonth.getMonth() + 1, year: currentMonth.getFullYear() }),
        medsApi.getMedications(),
      ]);
      if (memRes.status === 'fulfilled') setMembers(memRes.value.data || []);
      if (evtRes.status === 'fulfilled') setEvents(evtRes.value.data || []);
      if (medRes.status === 'fulfilled') setMedications(medRes.value.data || []);
    } catch { setError('Failed to load data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, [currentMonth]);

  const handleAddMember = async (data) => {
    try { setSubmitting(true); await familyApi.createFamilyMember(data); setShowMemberModal(false); fetchAll(); }
    catch (err) { setError(err.response?.data?.message || 'Failed to add member'); }
    finally { setSubmitting(false); }
  };

  const handleAddEvent = async (data) => {
    try { setSubmitting(true); await calendarApi.create(data); setShowEventModal(false); fetchAll(); }
    catch (err) { setError(err.response?.data?.message || 'Failed to add event'); }
    finally { setSubmitting(false); }
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    try { await calendarApi.remove(id); fetchAll(); }
    catch { setError('Failed to delete event'); }
  };

  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

  const selectedDateEvents = events.filter((e) => (e.event_date?.split('T')[0] || e.event_date) === selectedDate);
  const monthName = currentMonth.toLocaleDateString('en', { month: 'long', year: 'numeric' });

  if (loading) return <LoadingSpinner size="lg" message="Loading family data..." className="min-h-[50vh]" />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800">Family & Calendar</h1>
          <p className="text-slate-500 mt-1">Manage family health, schedule activities, and get reminders</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setShowEventModal(true)}>
            <Calendar className="h-4 w-4" /> Add Event
          </Button>
          <Button onClick={() => setShowMemberModal(true)}>
            <Plus className="h-4 w-4" /> Add Member
          </Button>
        </div>
      </div>

      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
        {[{ key: 'members', label: 'Family Members', icon: Users }, { key: 'calendar', label: 'Calendar', icon: Calendar }].map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setActiveTab(key)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === key ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {activeTab === 'members' && (
        <>
          {members.length === 0 ? (
            <EmptyState icon={Users} title="No family members" description="Add family members to track their health and get medication alerts" actionLabel="Add Member" onAction={() => setShowMemberModal(true)} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {members.map((member) => {
                const id = member._id || member.id;
                const age = calculateAge(member.date_of_birth);
                const memberMeds = medications.filter((m) => m.family_member_id === id);
                return (
                  <div key={id} onClick={() => navigate(`/family/${id}`)} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 cursor-pointer group">
                    <div className="flex items-center gap-4">
                      <Avatar firstName={member.first_name} lastName={member.last_name} size="lg" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">{member.first_name} {member.last_name}</p>
                        <Badge color="blue" className="mt-1">{capitalize(member.relationship)}</Badge>
                        {age !== null && <p className="text-xs text-slate-400 mt-1">{age} years old</p>}
                        {memberMeds.length > 0 && (
                          <div className="flex items-center gap-1 mt-1">
                            <Pill className="h-3 w-3 text-purple-500" />
                            <span className="text-xs text-purple-600">{memberMeds.length} medication{memberMeds.length > 1 ? 's' : ''}</span>
                          </div>
                        )}
                      </div>
                      <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-blue-500 transition-colors flex-shrink-0" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {activeTab === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <button onClick={prevMonth} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                <ChevronLeft className="h-4 w-4 text-slate-500" />
              </button>
              <h3 className="font-bold text-slate-800">{monthName}</h3>
              <button onClick={nextMonth} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                <ChevronRight className="h-4 w-4 text-slate-500" />
              </button>
            </div>
            <MiniCalendar currentMonth={currentMonth} events={events} onSelectDate={setSelectedDate} selectedDate={selectedDate} />
          </div>

          {/* Events for selected date */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-800">
                {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}
              </h3>
              <Button size="sm" variant="secondary" onClick={() => setShowEventModal(true)}>
                <Plus className="h-3.5 w-3.5" /> Add
              </Button>
            </div>

            {selectedDateEvents.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center">
                <Calendar className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-500">No events for this day</p>
                <Button size="sm" variant="secondary" className="mt-3" onClick={() => setShowEventModal(true)}>Schedule something</Button>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedDateEvents.map((evt) => (
                  <div key={evt.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 hover:shadow-md transition-all">
                    <div className="flex items-start gap-3">
                      <div className="w-1 h-12 rounded-full flex-shrink-0 mt-1" style={{ backgroundColor: evt.color || '#3B82F6' }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-800">{evt.title}</p>
                        <div className="flex flex-wrap items-center gap-3 mt-1.5">
                          {evt.event_time && (
                            <span className="flex items-center gap-1 text-xs text-slate-500">
                              <Clock className="h-3 w-3" /> {evt.event_time.slice(0, 5)}{evt.end_time ? ` - ${evt.end_time.slice(0, 5)}` : ''}
                            </span>
                          )}
                          {evt.location && (
                            <span className="flex items-center gap-1 text-xs text-slate-500">
                              <MapPin className="h-3 w-3" /> {evt.location}
                            </span>
                          )}
                          {evt.family_member_name && (
                            <Badge color="blue" className="text-[10px]">{evt.family_member_name}</Badge>
                          )}
                          <Badge color="gray" className="text-[10px]">{capitalize(evt.event_type)}</Badge>
                        </div>
                        {evt.description && <p className="text-xs text-slate-400 mt-2">{evt.description}</p>}
                        {evt.reminder_minutes && (
                          <span className="flex items-center gap-1 text-[10px] text-blue-500 mt-1.5">
                            <Bell className="h-2.5 w-2.5" /> Reminder {evt.reminder_minutes >= 1440 ? `${evt.reminder_minutes / 1440} day before` : evt.reminder_minutes >= 60 ? `${evt.reminder_minutes / 60}h before` : `${evt.reminder_minutes}min before`}
                          </span>
                        )}
                      </div>
                      <button onClick={() => handleDeleteEvent(evt.id)} className="text-slate-300 hover:text-red-500 transition-colors flex-shrink-0">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <Modal isOpen={showMemberModal} onClose={() => setShowMemberModal(false)} title="Add Family Member">
        <AddMemberForm onSubmit={handleAddMember} onCancel={() => setShowMemberModal(false)} loading={submitting} />
      </Modal>

      <Modal isOpen={showEventModal} onClose={() => setShowEventModal(false)} title="Add Calendar Event">
        <EventForm onSubmit={handleAddEvent} onCancel={() => setShowEventModal(false)} members={members} loading={submitting} defaultDate={selectedDate} />
      </Modal>
    </div>
  );
}
