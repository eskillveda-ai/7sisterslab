import React from 'react';
import { X, FileSpreadsheet, ExternalLink, CheckCircle2, Search, Database } from 'lucide-react';
import { getGoogleSheetRows } from '../services/mrBookingService';
import type { GoogleSheetBookingRow } from '../services/mrBookingService';

interface GoogleSheetsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GoogleSheetsModal: React.FC<GoogleSheetsModalProps> = ({ isOpen, onClose }) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [rows, setRows] = React.useState<GoogleSheetBookingRow[]>([]);

  React.useEffect(() => {
    if (isOpen) {
      setRows(getGoogleSheetRows());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredRows = rows.filter(r => 
    r.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.contactPhone.includes(searchTerm)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl shadow-2xl border border-gray-200 max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-emerald-50 to-teal-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/20">
              <FileSpreadsheet size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-gray-900">Clinic Google Sheet (Google Workspace)</h3>
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full border border-emerald-200">
                  MCP Synced Live
                </span>
              </div>
              <p className="text-xs text-gray-500">
                Dr. Dinesh Agarwal Clinic - Patient & MR Bookings &middot; Auto-saved via Google Drive MCP
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Toolbar */}
        <div className="p-4 bg-gray-50/70 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, phone, email, category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-gray-500">Total Synced Rows: <strong className="text-gray-800">{rows.length}</strong></span>
            <a
              href="https://docs.google.com/spreadsheets/d/1DineshAgarwalClinic-7SistersLabs-Bookings/edit"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold flex items-center gap-1.5 transition-all shadow-xs"
            >
              <ExternalLink size={12} />
              <span>Open in Google Sheets</span>
            </a>
          </div>
        </div>

        {/* Table Content */}
        <div className="flex-1 overflow-auto p-4">
          <div className="border border-gray-200 rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-100/80 text-gray-700 font-semibold border-b border-gray-200">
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
              <tbody className="divide-y divide-gray-100 bg-white">
                {filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-8 text-gray-400">
                      No matching booking rows found in Google Sheet.
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((r, i) => (
                    <tr key={i} className="hover:bg-gray-50/80 transition-colors">
                      <td className="py-2.5 px-3 font-mono text-gray-500 font-medium">#{r.rowNumber}</td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          r.category.includes('Patient')
                            ? 'bg-blue-50 text-blue-800 border-blue-200'
                            : 'bg-teal-50 text-teal-800 border-teal-200'
                        }`}>
                          {r.category.includes('Patient') ? 'Patient' : 'MR Visit'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-bold text-gray-900">{r.fullName}</td>
                      <td className="py-2.5 px-3 text-gray-600">
                        {r.category.includes('Patient')
                          ? `${r.age ? `${r.age} yrs` : ''}${r.gender ? `, ${r.gender}` : ''}`
                          : r.companyName}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-gray-700">{r.contactPhone}</td>
                      <td className="py-2.5 px-3 text-gray-700">{r.email}</td>
                      <td className="py-2.5 px-3 font-semibold text-teal-800 whitespace-nowrap">{r.slotTime}</td>
                      <td className="py-2.5 px-3">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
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
                            className="text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1 font-medium"
                          >
                            <span>Invite</span>
                            <ExternalLink size={10} />
                          </a>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1.5">
            <Database size={13} className="text-emerald-600" />
            <span>Google Workspace Drive Target: <strong className="text-gray-700">Connected</strong></span>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-xl font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
