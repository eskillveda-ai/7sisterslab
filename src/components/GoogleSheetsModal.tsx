import React from 'react';
import { ExternalLink, CheckCircle2, Search, Database } from 'lucide-react';
import { getGoogleSheetRows } from '../services/mrBookingService';
import type { GoogleSheetBookingRow } from '../services/mrBookingService';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';

interface GoogleSheetsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GoogleSheetsModal: React.FC<GoogleSheetsModalProps> = ({ isOpen, onClose }) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  const rows: GoogleSheetBookingRow[] = React.useMemo(() => (isOpen ? getGoogleSheetRows() : []), [isOpen]);

  const filteredRows = rows.filter(r => 
    r.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.contactPhone.includes(searchTerm)
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Clinic Google Sheet (Google Workspace)"
      description="Dr. Dinesh Agarwal Clinic - Patient & MR Bookings · Auto-saved via Google Drive MCP"
      maxWidth="xl"
    >
      <div className="space-y-4 pt-2">
        {/* Toolbar */}
        <div className="p-3 bg-(--bg-elevated) border border-(--border-default) rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-muted)" />
            <input
              type="text"
              placeholder="Search by name, phone, email, category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-(--bg-surface) border border-(--border-default) rounded-xl text-xs text-(--text-primary) outline-none focus:border-(--border-focus)"
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="text-(--text-secondary)">
              Total Synced: <strong className="text-(--text-primary)">{rows.length}</strong>
            </span>
            <a
              href="https://docs.google.com/spreadsheets/d/1DineshAgarwalClinic-7SistersLabs-Bookings/edit"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-(--success) hover:opacity-90 text-white rounded-xl font-semibold flex items-center gap-1.5 transition-all shadow-xs text-xs"
            >
              <ExternalLink size={12} />
              <span>Open in Google Sheets</span>
            </a>
          </div>
        </div>

        {/* Table Content */}
        <div className="border border-(--border-default) rounded-2xl overflow-x-auto shadow-xs max-h-[50vh]">
          <table className="w-full text-left text-xs">
            <thead className="bg-(--bg-elevated) text-(--text-primary) font-semibold border-b border-(--border-default) sticky top-0">
              <tr>
                <th className="py-2.5 px-3">Row #</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Attendee Name</th>
                <th className="py-2.5 px-3">Company / Demographics</th>
                <th className="py-2.5 px-3">Contact Phone</th>
                <th className="py-2.5 px-3">Email ID</th>
                <th className="py-2.5 px-3">Slot Time</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Calendar Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--border-subtle) bg-(--bg-surface)">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-8 text-(--text-muted)">
                    No matching booking rows found in Google Sheet.
                  </td>
                </tr>
              ) : (
                filteredRows.map((r, i) => (
                  <tr key={i} className="hover:bg-(--bg-elevated) transition-colors">
                    <td className="py-2.5 px-3 font-mono text-(--text-muted) font-medium">#{r.rowNumber}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        r.category.includes('Patient')
                          ? 'bg-(--secondary-muted) text-(--secondary) border-(--secondary)/30'
                          : 'bg-(--success-light) text-(--success) border-(--success)/30'
                      }`}>
                        {r.category.includes('Patient') ? 'Patient' : 'MR Visit'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-bold text-(--text-primary)">{r.fullName}</td>
                    <td className="py-2.5 px-3 text-(--text-secondary)">
                      {r.category.includes('Patient')
                        ? `${r.age ? `${r.age} yrs` : ''}${r.gender ? `, ${r.gender}` : ''}`
                        : r.companyName}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-(--text-primary)">{r.contactPhone}</td>
                    <td className="py-2.5 px-3 text-(--text-secondary)">{r.email}</td>
                    <td className="py-2.5 px-3 font-semibold text-(--secondary) whitespace-nowrap">{r.slotTime}</td>
                    <td className="py-2.5 px-3">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-(--success)">
                        <CheckCircle2 size={12} />
                        {r.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      {r.calendarLink ? (
                        <a
                          href={r.calendarLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-(--secondary) hover:underline flex items-center gap-1 font-medium"
                        >
                          <span>Invite</span>
                          <ExternalLink size={10} />
                        </a>
                      ) : (
                        <span className="text-(--text-muted)">-</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-(--text-muted) pt-2 border-t border-(--border-default)">
          <span className="flex items-center gap-1.5">
            <Database size={13} className="text-(--success)" />
            <span>Drive Target: <strong className="text-(--text-primary)">Connected</strong></span>
          </span>
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};
