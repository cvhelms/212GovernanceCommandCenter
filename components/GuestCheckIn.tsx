
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, UserPlus } from 'lucide-react';
import { Member, Guest, GuestVisit } from '../types';

const GuestCheckIn: React.FC = () => {
  const [searchParams] = useSearchParams();
  const meetingDate = searchParams.get('meeting') || new Date().toISOString().split('T')[0];

  const [members, setMembers] = useState<Member[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    profession: '',
    invitedByMemberId: '',
  });

  useEffect(() => {
    // Load members from localStorage
    const storedMembers = localStorage.getItem('rdu_members');
    if (storedMembers) {
      try {
        const parsed = JSON.parse(storedMembers);
        setMembers(parsed.filter((m: Member) => m.status === 'Active'));
      } catch (e) {
        console.error('Failed to parse members:', e);
      }
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Check if this guest already exists
    const existingGuests: Guest[] = JSON.parse(localStorage.getItem('rdu_guests') || '[]');
    const existingGuest = existingGuests.find(
      g => g.email?.toLowerCase() === formData.email?.toLowerCase() ||
           (g.phone === formData.phone && g.name.toLowerCase() === formData.name.toLowerCase())
    );

    const newVisit: GuestVisit = {
      id: `visit-${Date.now()}`,
      date: meetingDate,
      invitedByMemberId: formData.invitedByMemberId,
    };

    if (existingGuest) {
      // Update existing guest with new visit
      const updatedGuests = existingGuests.map(g =>
        g.id === existingGuest.id
          ? {
              ...g,
              visits: [...g.visits, newVisit],
              lastVisitDate: meetingDate,
              updatedAt: new Date().toISOString(),
              // Reset status if they were a former member returning as guest
              lifecycleStage: g.lifecycleStage === 'member' ? g.lifecycleStage : 'guest' as const,
            }
          : g
      );
      localStorage.setItem('rdu_guests', JSON.stringify(updatedGuests));
    } else {
      // Create new guest record
      const newGuest: Guest = {
        id: `guest-${Date.now()}`,
        name: formData.name.toUpperCase(),
        phone: formData.phone,
        email: formData.email,
        profession: formData.profession.toUpperCase(),
        visits: [newVisit],
        firstVisitDate: meetingDate,
        lastVisitDate: meetingDate,
        originalInviterMemberId: formData.invitedByMemberId,
        lifecycleStage: 'guest',
        applicationHistory: [],
        membershipHistory: [],
        followUpStatus: 'Pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      existingGuests.push(newGuest);
      localStorage.setItem('rdu_guests', JSON.stringify(existingGuests));
    }

    // Also store in pending queue for meeting entry sync
    const pendingEntry = {
      id: `qr-guest-${Date.now()}`,
      date: meetingDate,
      name: formData.name.toUpperCase(),
      phone: formData.phone,
      email: formData.email,
      profession: formData.profession.toUpperCase(),
      invitedByMemberId: formData.invitedByMemberId,
      followUpStatus: 'Pending',
      isFirstVisit: !existingGuest,
      submittedAt: new Date().toISOString(),
    };
    const pendingGuests = JSON.parse(localStorage.getItem('rdu_pending_qr_guests') || '[]');
    pendingGuests.push(pendingEntry);
    localStorage.setItem('rdu_pending_qr_guests', JSON.stringify(pendingGuests));

    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
        <div className="bg-white rounded-[3rem] p-12 max-w-md w-full text-center shadow-2xl">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-2xl font-black italic uppercase text-slate-900 mb-3">You're Checked In!</h1>
          <p className="text-slate-500 font-medium mb-6">Welcome to RDU Heatwave. A team member will greet you shortly.</p>
          <div className="bg-slate-50 rounded-2xl p-4">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Checked in as</p>
            <p className="text-lg font-bold text-slate-900">{formData.name}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      {/* Header */}
      <div className="p-6 text-center">
        <img src="/logo.png" alt="RDU Heatwave" className="w-16 h-16 object-contain mx-auto mb-3" />
        <h1 className="text-2xl font-black italic uppercase text-white tracking-tight">Guest Check-In</h1>
        <p className="text-orange-400 font-bold uppercase text-xs tracking-[0.2em] mt-1">RDU Heatwave</p>
      </div>

      {/* Form */}
      <div className="flex-1 bg-white rounded-t-[3rem] p-8 overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-5 max-w-md mx-auto">
          <div>
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Full Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-base font-medium focus:outline-none focus:ring-4 focus:ring-blue-200 focus:border-blue-500"
              placeholder="John Smith"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Phone *</label>
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-base font-medium focus:outline-none focus:ring-4 focus:ring-blue-200 focus:border-blue-500"
              placeholder="(919) 555-0123"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Email *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-base font-medium focus:outline-none focus:ring-4 focus:ring-blue-200 focus:border-blue-500"
              placeholder="john@example.com"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Profession</label>
            <input
              type="text"
              value={formData.profession}
              onChange={(e) => setFormData({ ...formData, profession: e.target.value })}
              className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-base font-medium focus:outline-none focus:ring-4 focus:ring-blue-200 focus:border-blue-500"
              placeholder="Real Estate Agent"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Who Invited You? *</label>
            <select
              required
              value={formData.invitedByMemberId}
              onChange={(e) => setFormData({ ...formData, invitedByMemberId: e.target.value })}
              className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-base font-medium focus:outline-none focus:ring-4 focus:ring-blue-200 focus:border-blue-500"
            >
              <option value="">Select a member...</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} - {m.professionalClassification}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="w-full p-5 bg-orange-500 text-white rounded-2xl font-black italic uppercase text-lg tracking-wider shadow-xl shadow-orange-200 hover:bg-orange-600 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
            >
              <UserPlus className="w-6 h-6" />
              Check In
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GuestCheckIn;
