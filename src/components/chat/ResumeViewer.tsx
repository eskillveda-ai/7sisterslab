import React from 'react';
import { Printer, Mail, Phone, MapPin, Globe, CheckCircle2, FolderGit2 } from 'lucide-react';

interface ResumeViewerProps {
  data: any;
  onClose?: () => void;
}

export const ResumeViewer: React.FC<ResumeViewerProps> = ({ data }) => {
  if (!data) return null;

  const handlePrint = () => {
    window.print();
  };

  const { personalInfo, summary, skills, experience, education, projects, certifications } = data;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden my-4">
      {/* Top Action Bar */}
      <div className="bg-gradient-to-r from-[#063B45] to-[#087E8B] px-6 py-3 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-xs font-semibold uppercase tracking-wider">Live Resume Builder Preview</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold transition-all cursor-pointer"
            title="Print or Save as PDF"
          >
            <Printer size={14} />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Sheet */}
      <div className="p-8 max-w-3xl mx-auto font-sans text-gray-800 space-y-6 print:p-0 print:m-0">
        
        {/* Header Personal Info */}
        <div className="border-b border-gray-200 pb-5 text-center sm:text-left sm:flex sm:justify-between sm:items-end">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#063B45] tracking-tight">
              {personalInfo?.fullName || 'Full Name'}
            </h1>
            <p className="text-sm font-semibold text-[#087E8B] mt-0.5">
              {personalInfo?.title || 'Professional Title'}
            </p>
          </div>

          <div className="mt-3 sm:mt-0 text-xs text-gray-600 space-y-1 sm:text-right">
            {personalInfo?.email && (
              <div className="flex items-center sm:justify-end gap-1.5">
                <Mail size={12} className="text-[#087E8B]" />
                <span>{personalInfo.email}</span>
              </div>
            )}
            {personalInfo?.phone && (
              <div className="flex items-center sm:justify-end gap-1.5">
                <Phone size={12} className="text-[#087E8B]" />
                <span>{personalInfo.phone}</span>
              </div>
            )}
            {personalInfo?.location && (
              <div className="flex items-center sm:justify-end gap-1.5">
                <MapPin size={12} className="text-[#087E8B]" />
                <span>{personalInfo.location}</span>
              </div>
            )}
            {personalInfo?.linkedin && (
              <div className="flex items-center sm:justify-end gap-1.5">
                <Globe size={12} className="text-[#087E8B]" />
                <span>{personalInfo.linkedin}</span>
              </div>
            )}
          </div>
        </div>

        {/* Summary */}
        {summary && (
          <div>
            <h3 className="text-xs font-bold text-[#063B45] uppercase tracking-wider border-b border-gray-200 pb-1 mb-2">
              Professional Summary
            </h3>
            <p className="text-xs text-gray-700 leading-relaxed">{summary}</p>
          </div>
        )}

        {/* Skills */}
        {skills && Array.isArray(skills) && skills.length > 0 && (
          <div>
            <h3 className="text-xs font-bold text-[#063B45] uppercase tracking-wider border-b border-gray-200 pb-1 mb-2">
              Key Technical & Core Competencies
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {skills.map((skillGroup: any, idx: number) => (
                <div key={idx} className="bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                  <span className="font-semibold text-gray-900 block mb-1">
                    {skillGroup.category}:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {skillGroup.items?.map((item: string, i: number) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-white text-gray-700 border border-gray-200 text-[11px]">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Experience */}
        {experience && Array.isArray(experience) && experience.length > 0 && (
          <div>
            <h3 className="text-xs font-bold text-[#063B45] uppercase tracking-wider border-b border-gray-200 pb-1 mb-2">
              Work Experience
            </h3>
            <div className="space-y-4">
              {experience.map((exp: any, idx: number) => (
                <div key={idx} className="text-xs">
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-gray-900">{exp.role}</span>
                    <span className="text-gray-500 font-medium">{exp.period}</span>
                  </div>
                  <div className="flex justify-between items-baseline text-gray-600 mb-1.5">
                    <span className="text-[#087E8B] font-semibold">{exp.company}</span>
                    <span className="text-gray-400">{exp.location}</span>
                  </div>
                  {exp.achievements && Array.isArray(exp.achievements) && (
                    <ul className="space-y-1 list-disc list-inside text-gray-700 pl-1">
                      {exp.achievements.map((ach: string, aIdx: number) => (
                        <li key={aIdx} className="leading-snug">{ach}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Education & Projects */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          {education && Array.isArray(education) && (
            <div>
              <h3 className="text-xs font-bold text-[#063B45] uppercase tracking-wider border-b border-gray-200 pb-1 mb-2">
                Education
              </h3>
              <div className="space-y-2 text-xs">
                {education.map((edu: any, idx: number) => (
                  <div key={idx}>
                    <p className="font-bold text-gray-900">{edu.degree}</p>
                    <p className="text-[#087E8B] font-medium">{edu.institution}</p>
                    <p className="text-gray-500">{edu.year} • {edu.grade}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {certifications && Array.isArray(certifications) && (
            <div>
              <h3 className="text-xs font-bold text-[#063B45] uppercase tracking-wider border-b border-gray-200 pb-1 mb-2">
                Certifications & Honors
              </h3>
              <ul className="space-y-1 text-xs text-gray-700">
                {certifications.map((cert: string, idx: number) => (
                  <li key={idx} className="flex items-center gap-1.5">
                    <CheckCircle2 size={12} className="text-emerald-600 flex-shrink-0" />
                    <span>{cert}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Projects */}
        {projects && Array.isArray(projects) && projects.length > 0 && (
          <div>
            <h3 className="text-xs font-bold text-[#063B45] uppercase tracking-wider border-b border-gray-200 pb-1 mb-2">
              Featured Projects
            </h3>
            <div className="space-y-3">
              {projects.map((proj: any, idx: number) => (
                <div key={idx} className="text-xs bg-gray-50/70 p-3 rounded-lg border border-gray-100">
                  <div className="flex items-center gap-1.5 font-bold text-gray-900">
                    <FolderGit2 size={13} className="text-[#087E8B]" />
                    <span>{proj.name}</span>
                    {proj.tech && <span className="text-[11px] font-normal text-gray-500">• {proj.tech}</span>}
                  </div>
                  <p className="text-gray-700 mt-1">{proj.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
