import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import {
  ErrorBanner,
  GlassSelect,
  KpiCard,
  Modal,
  PageHeader,
} from '@/components/shared/UiPrimitives';
import { useAuth } from '@/features/auth/AuthContext';
import { apiRequest, ApiError } from '@/lib/apiClient';
import { hasRole } from '@/lib/permissions';

interface IncidentRow {
  id: string;
  incidentCode: string;
  admittedAt: string;
  triagePriority: string;
  status: string;
  category: string;
  chiefComplaint?: string;
  locationText: string;
  patient: { id: string; recordCode: string; fullName?: string; age?: number; sex?: string } | null;
  leadDoctor: { id: string; fullName: string } | null;
  leadNurse: { id: string; fullName: string } | null;
}

export function IncidentManagementPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [createOpen, setCreateOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Create form state
  const [patientId, setPatientId] = useState('');
  const [leadDoctorId, setLeadDoctorId] = useState('');
  const [triagePriority, setTriagePriority] = useState('P3_MINOR');
  const [incidentStatus, setIncidentStatus] = useState('REPORTED');
  const [category, setCategory] = useState('HEAT');
  const [locationText, setLocationText] = useState('');
  const [chiefComplaint, setChiefComplaint] = useState('');

  const isVolunteer = user?.role === 'VOLUNTEER';
  const canFullCreate = hasRole(user?.role, [
    'SUPER_ADMIN',
    'DOCTOR',
    'NURSE',
  ]);
  const canDischarge = hasRole(user?.role, [
    'SUPER_ADMIN',
    'DOCTOR',
  ]);

  const { data: incidentsRes, isLoading } = useQuery({
    queryKey: ['incidents', search, statusFilter, priorityFilter],
    queryFn: () => {
      const qs = new URLSearchParams({
        limit: '50',
        ...(search ? { search } : {}),
        ...(statusFilter !== 'ALL' ? { status: statusFilter } : {}),
        ...(priorityFilter !== 'ALL' ? { priority: priorityFilter } : {}),
      });
      return apiRequest<IncidentRow[]>(`/incidents?${qs.toString()}`);
    },
  });

  const { data: patients = [] } = useQuery({
    queryKey: ['patients-select'],
    queryFn: async () =>
      (await apiRequest<Array<{ id: string; recordCode: string; fullName: string }>>('/patients?limit=100')).data,
    enabled: canFullCreate,
  });

  const { data: doctors = [] } = useQuery({
    queryKey: ['doctors-select'],
    queryFn: async () =>
      (await apiRequest<Array<{ id: string; fullName: string }>>('/doctors')).data,
    enabled: canFullCreate,
  });

  const createMutation = useMutation({
    mutationFn: () => {
      if (!canFullCreate) {
        return apiRequest('/incidents/report', {
          method: 'POST',
          body: { locationText, chiefComplaint, category, triagePriority, status: incidentStatus },
        });
      }
      return apiRequest('/incidents', {
        method: 'POST',
        body: {
          patientId: patientId || null,
          leadDoctorId: leadDoctorId || null,
          triagePriority,
          status: incidentStatus,
          category,
          locationText,
          chiefComplaint,
        },
      });
    },
    onSuccess: () => {
      setCreateOpen(false);
      setLocationText('');
      setChiefComplaint('');
      setErrorMsg(null);
      void queryClient.invalidateQueries({ queryKey: ['incidents'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      void queryClient.invalidateQueries({ queryKey: ['notices'] });
      void queryClient.invalidateQueries({ queryKey: ['layout-notices'] });
      void queryClient.invalidateQueries({ queryKey: ['audit-logs'] });
    },
    onError: (err) =>
      setErrorMsg(err instanceof ApiError ? err.message : 'Failed to add incident.'),
  });

  const dischargeMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/incidents/${id}/discharge`, { method: 'POST' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['incidents'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      void queryClient.invalidateQueries({ queryKey: ['notices'] });
      void queryClient.invalidateQueries({ queryKey: ['layout-notices'] });
      void queryClient.invalidateQueries({ queryKey: ['audit-logs'] });
    },
    onError: (err) =>
      setErrorMsg(err instanceof ApiError ? err.message : 'Discharge failed.'),
  });

  const updateIncidentMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: { triagePriority?: string; status?: string };
    }) =>
      apiRequest(`/incidents/${id}`, {
        method: 'PATCH',
        body: data,
      }),
    onSuccess: () => {
      setErrorMsg(null);
      void queryClient.invalidateQueries({ queryKey: ['incidents'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      void queryClient.invalidateQueries({ queryKey: ['notices'] });
      void queryClient.invalidateQueries({ queryKey: ['layout-notices'] });
      void queryClient.invalidateQueries({ queryKey: ['audit-logs'] });
    },
    onError: (err) =>
      setErrorMsg(
        err instanceof ApiError ? err.message : 'Failed to update incident.'
      ),
  });

  const incidents = incidentsRes?.data ?? [];

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    createMutation.mutate();
  };

  return (
    <div className="flex flex-col gap-space-lg">
      <PageHeader
        breadcrumbs={['Main', 'Incidents']}
        title={
          isVolunteer
            ? 'My Incident Reports'
            : 'Medical Incidents'
        }
        subtitle={
          isVolunteer
            ? 'Report a medical problem quickly and check its status.'
            : 'View, add, and update medical cases, hospital transfers, and patient discharges.'
        }
        actions={
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setCreateOpen(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-primary hover:bg-primary-hover text-on-primary rounded-xl font-sans text-[13px] font-semibold transition-all shadow-sm"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>{isVolunteer ? 'Report Incident' : 'Add Incident'}</span>
          </button>
        }
      />

      <ErrorBanner message={errorMsg} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard label="Total Shown" value={incidents.length} icon="assignment" />
        <KpiCard
          label="Active / Open"
          value={incidents.filter((i) => i.status !== 'DISCHARGED').length}
          icon="vital_signs"
        />
        <KpiCard
          label="Very Urgent"
          value={
            incidents.filter(
              (i) => i.triagePriority === 'P1_IMMEDIATE' && i.status !== 'DISCHARGED'
            ).length
          }
          critical
          icon="crisis_alert"
        />
        <KpiCard
          label="Discharged"
          value={incidents.filter((i) => i.status === 'DISCHARGED').length}
          icon="check_circle"
        />
      </div>

      {/* Filters */}
      <div className="bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/60 shadow-card flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3.5">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-400 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search incident code, location, complaint..."
            className="w-full pl-10 pr-3.5 py-2.5 bg-surface-container-low rounded-xl font-sans text-[13px] border border-outline-variant/60 outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <GlassSelect
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="REPORTED">Reported</option>
            <option value="OBSERVATION">Observation</option>
            <option value="DISCHARGED">Discharged</option>
          </GlassSelect>
          <GlassSelect
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="ALL">All Priorities</option>
            <option value="P1_IMMEDIATE">Critical</option>
            <option value="P2_URGENT">Urgent</option>
            <option value="P3_MINOR">Minor</option>
          </GlassSelect>
        </div>
      </div>

      {/* Table */}
      <div className="bg-surface-container-lowest rounded-[20px] border border-outline-variant/60 shadow-card overflow-hidden">
        <div className="overflow-x-auto emrms-table-scroll">
          <table className="w-full text-left font-sans text-[13px] min-w-[920px]">
            <thead>
              <tr className="bg-surface-container-low/70 text-on-surface-variant font-sans text-[11px] uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Incident</th>
                {!isVolunteer && <th className="py-3 px-3.5">Patient</th>}
                <th className="py-3 px-3">Summary / Location</th>
                <th className="py-3 px-3">Priority</th>
                {!isVolunteer && <th className="py-3 px-3">Lead</th>}
                <th className="py-3 px-3">Status</th>
                {!isVolunteer && <th className="py-3 px-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-outline">
                    Loading incidents...
                  </td>
                </tr>
              ) : (
                incidents.map((inc, idx) => (
                  <tr key={inc.id} className="hover:bg-surface-container-low/50">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-bold text-primary text-[14px]">#{idx + 1}</div>
                      <div className="font-label-sm text-label-sm text-outline">
                        {new Date(inc.admittedAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </td>
                    {!isVolunteer && (
                      <td className="py-3 px-3">
                        {inc.patient ? (
                          inc.patient.fullName ? (
                            <Link
                              to={`/patients/${inc.patient.id}`}
                              className="font-semibold text-primary hover:underline block"
                            >
                              {inc.patient.fullName}
                            </Link>
                          ) : (
                            <span className="font-mono text-secondary">
                              {inc.patient.recordCode}
                            </span>
                          )
                        ) : (
                          <span className="text-outline italic">No Patient</span>
                        )}
                      </td>
                    )}
                    <td className="py-3 px-3 max-w-[260px]">
                      {inc.chiefComplaint && (
                        <div className="font-medium text-on-surface truncate">
                          {inc.chiefComplaint}
                        </div>
                      )}
                      <div className="font-label-sm text-label-sm text-outline truncate">
                        {inc.locationText} • {inc.category}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <GlassSelect
                        aria-label="Change priority"
                        value={inc.triagePriority}
                        disabled={updateIncidentMutation.isPending}
                        onChange={(e) =>
                          updateIncidentMutation.mutate({
                            id: inc.id,
                            data: { triagePriority: e.target.value },
                          })
                        }
                        className="py-1 min-w-[110px]"
                      >
                        <option value="P1_IMMEDIATE">Critical</option>
                        <option value="P2_URGENT">Urgent</option>
                        <option value="P3_MINOR">Minor</option>
                      </GlassSelect>
                    </td>
                    {!isVolunteer && (
                      <td className="py-3 px-3 whitespace-nowrap">
                        {inc.leadDoctor?.fullName ?? inc.leadNurse?.fullName ?? '—'}
                      </td>
                    )}
                    <td className="py-3 px-3">
                      <GlassSelect
                        aria-label="Change status"
                        value={inc.status}
                        disabled={updateIncidentMutation.isPending}
                        onChange={(e) =>
                          updateIncidentMutation.mutate({
                            id: inc.id,
                            data: { status: e.target.value },
                          })
                        }
                        className="py-1 min-w-[125px]"
                      >
                        <option value="REPORTED">Reported</option>
                        <option value="OBSERVATION">Observation</option>
                        <option value="DISCHARGED">Discharged</option>
                      </GlassSelect>
                    </td>
                    {!isVolunteer && (
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {inc.patient && (
                            <Link
                              to={`/patients/${inc.patient.id}`}
                              className="px-3 py-1.5 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-primary font-sans text-[12px] font-semibold transition-colors"
                            >
                              Patient Record
                            </Link>
                          )}
                          <Link
                            to="/ambulances"
                            className="px-3 py-1.5 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-sans text-[12px] font-semibold transition-colors"
                          >
                            Ambulance
                          </Link>
                          {canDischarge && inc.status !== 'DISCHARGED' && (
                            <button
                              type="button"
                              onClick={() => dischargeMutation.mutate(inc.id)}
                              className="px-3 py-1.5 rounded-xl bg-primary hover:bg-primary-hover text-on-primary font-sans text-[12px] font-semibold shadow-xs transition-colors"
                            >
                              Discharge
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Report Modal */}
      <Modal
        open={createOpen}
        title={isVolunteer ? 'Report Field Incident' : 'Log New Medical Incident'}
        onClose={() => setCreateOpen(false)}
      >
        <form onSubmit={handleCreate} className="flex flex-col gap-3.5">
          {canFullCreate && (
            <div>
              <label className="block font-sans text-[11px] uppercase tracking-wider text-outline font-semibold mb-1">
                Patient (Optional)
              </label>
              <GlassSelect
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="w-full"
              >
                <option value="">-- No Patient / Add Later --</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName}
                  </option>
                ))}
              </GlassSelect>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-sans text-[11px] uppercase tracking-wider text-outline font-semibold mb-1">
                Priority
              </label>
              <GlassSelect
                value={triagePriority}
                onChange={(e) => setTriagePriority(e.target.value)}
                className="w-full"
              >
                <option value="P1_IMMEDIATE">Critical</option>
                <option value="P2_URGENT">Urgent</option>
                <option value="P3_MINOR">Minor</option>
              </GlassSelect>
            </div>
            <div>
              <label className="block font-sans text-[11px] uppercase tracking-wider text-outline font-semibold mb-1">
                Status
              </label>
              <GlassSelect
                value={incidentStatus}
                onChange={(e) => setIncidentStatus(e.target.value)}
                className="w-full"
              >
                <option value="REPORTED">Reported</option>
                <option value="OBSERVATION">Observation</option>
                <option value="DISCHARGED">Discharged</option>
              </GlassSelect>
            </div>
          </div>

          <div>
            <label className="block font-sans text-[11px] uppercase tracking-wider text-outline font-semibold mb-1">
              Common Health Issue / Category
            </label>
            <GlassSelect
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full"
            >
              <option value="ALLERGY">Allergy</option>
              <option value="GI">Food Poisoning</option>
              <option value="RESPIRATORY">Fever</option>
              <option value="OTHER">Headache</option>
              <option value="HEAT">Dehydration</option>
              <option value="TRAUMA">Minor Injury</option>
              <option value="OTHER">Other</option>
            </GlassSelect>
          </div>

          {canFullCreate && (
            <div>
              <label className="block font-sans text-[11px] uppercase tracking-wider text-outline font-semibold mb-1">
                Assigned Doctor
              </label>
              <GlassSelect
                value={leadDoctorId}
                onChange={(e) => setLeadDoctorId(e.target.value)}
                className="w-full"
              >
                <option value="">-- Unassigned --</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.fullName}
                  </option>
                ))}
              </GlassSelect>
            </div>
          )}

          <div>
            <label className="block font-sans text-[11px] uppercase tracking-wider text-outline font-semibold mb-1">
              Campus Location
            </label>
            <input
              required
              value={locationText}
              onChange={(e) => setLocationText(e.target.value)}
              placeholder="e.g., Main Auditorium Stage Left"
              className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant/60 bg-surface-container-low font-sans text-[13px] outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block font-sans text-[11px] uppercase tracking-wider text-outline font-semibold mb-1">
              What Happened / Symptoms
            </label>
            <textarea
              required
              rows={3}
              value={chiefComplaint}
              onChange={(e) => setChiefComplaint(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant/60 bg-surface-container-low font-sans text-[13px] outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <button
            type="submit"
            disabled={createMutation.isPending}
            className="mt-2 py-2.5 bg-primary hover:bg-primary-hover text-on-primary rounded-xl font-sans text-[13px] font-semibold shadow-sm transition-all"
          >
            {createMutation.isPending ? 'Saving...' : 'Save Incident'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
