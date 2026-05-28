/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, ArrowRight, User, Eye, Send, Reply, BellRing, Copy, Check, Trash2 } from 'lucide-react';
import { EmailLog } from '../types';

interface EmailSimulationBoxProps {
  emails: EmailLog[];
  onClearLogs?: () => void;
}

export function EmailSimulationBox({ emails, onClearLogs }: EmailSimulationBoxProps) {
  const [selectedMail, setSelectedMail] = useState<EmailLog | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const activeMail = selectedMail || emails[0] || null;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md p-5 space-y-4">
      {/* Header section */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl border border-indigo-100">
            <Mail className="h-4.5 w-4.5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-800">Hòm thư giả lập Email Workflow (SLA)</h3>
            <p className="text-xs text-slate-500">Giả lập gửi & nhận email tự động tức thì cho Lái xe / Admin / Người lưu lệnh</p>
          </div>
        </div>

        {onClearLogs && emails.length > 0 && (
          <button 
            type="button" 
            onClick={onClearLogs}
            className="text-[10px] font-extrabold text-slate-400 hover:text-red-500 hover:underline uppercase tracking-wider"
          >
            Xóa nhật ký hòm thư
          </button>
        )}
      </div>

      {emails.length === 0 ? (
        <div className="py-12 text-center bg-slate-50 rounded-2xl border border-slate-100/60 flex flex-col items-center justify-center">
          <Mail className="h-10 w-10 text-slate-300 stroke-1" />
          <p className="text-xs text-slate-500 font-bold mt-2">Chưa phát sinh Email Workflow nào trong phiên hiện tại</p>
          <p className="text-[10px] text-slate-400 max-w-sm mt-1">Gửi lệnh đặt xe, hoặc phê duyệt / từ chối / hủy chuyến đi để theo dõi mail tự động.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[400px]">
          
          {/* Email sidebar index (5 cols) */}
          <div className="lg:col-span-5 border border-slate-150 rounded-2xl overflow-y-auto max-h-[460px] bg-slate-50/50 p-2 space-y-2">
            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest pl-2 pt-1 block">
              DANH SÁCH THƯ ĐÃ GỬI ({emails.length})
            </span>
            
            <div className="space-y-1.5 pt-1">
              {emails.map((mail) => {
                const isCurrent = activeMail?.id === mail.id;
                return (
                  <div 
                    key={mail.id}
                    onClick={() => setSelectedMail(mail)}
                    className={`p-3 rounded-xl border cursor-pointer text-xs transition-all flex items-start gap-2.5 ${
                      isCurrent 
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/10' 
                        : 'bg-white hover:bg-slate-100/60 border-slate-200 text-slate-800'
                    }`}
                  >
                    <div className={`p-1.5 rounded-lg shrink-0 ${
                      isCurrent ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {mail.type === 'create' && <Send className="w-3.5 h-3.5" />}
                      {mail.type === 'approve' && <Check className="w-3.5 h-3.5" />}
                      {mail.type === 'reject' && <Reply className="w-3.5 h-3.5" />}
                      {mail.type === 'cancel' && <Trash2 className="w-3.5 h-3.5" />}
                    </div>

                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="flex justify-between items-center gap-2">
                        <span className={`font-mono text-[9px] font-extrabold ${isCurrent ? 'text-blue-100' : 'text-slate-400'}`}>
                          {mail.id}
                        </span>
                        <span className={`text-[9px] ${isCurrent ? 'text-blue-200' : 'text-slate-400'}`}>
                          {mail.timestamp.split(' ')[1] || mail.timestamp}
                        </span>
                      </div>
                      <p className={`font-black truncate ${isCurrent ? 'text-white' : 'text-slate-900'}`}>{mail.subject}</p>
                      <p className={`text-[10px] truncate ${isCurrent ? 'text-blue-100' : 'text-slate-500'}`}>
                        Tới: {mail.recipients}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Email content detail reviewer (7 cols) */}
          <div className="lg:col-span-7 border border-slate-150 rounded-2xl bg-white p-5 flex flex-col justify-between max-h-[460px] overflow-y-auto">
            {activeMail && (
              <div className="space-y-4">
                
                {/* Mail header fields */}
                <div className="space-y-1.5 border-b border-slate-100 pb-3">
                  <div className="flex justify-between items-start gap-3">
                    <span className="text-[10px] font-bold bg-slate-100 text-slate-650 px-2.5 py-0.5 rounded-full border">
                      {activeMail.type === 'create' && '📥 LỆNH TẠO MỚI'}
                      {activeMail.type === 'approve' && '✅ LỆNH PHÊ DUYỆT'}
                      {activeMail.type === 'reject' && '❌ LỆNH TỪ CHỐI'}
                      {activeMail.type === 'cancel' && '⚠️ THÔNG BÁO HỦY'}
                    </span>

                    <button 
                      type="button"
                      onClick={() => handleCopy(activeMail.id, activeMail.body)}
                      className="text-[10px] text-slate-500 hover:text-blue-600 flex items-center gap-1 bg-slate-50 px-2 py-0.5 rounded border font-semibold"
                    >
                      {copiedId === activeMail.id ? (
                        <>
                          <Check className="w-3 h-3 text-green-600" />
                          <span className="text-green-600">Đã sao chép HTML</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Sao chép HTML</span>
                        </>
                      )}
                    </button>
                  </div>

                  <h4 className="text-sm font-black text-slate-900 leading-snug">{activeMail.subject}</h4>
                  
                  <div className="text-[11px] text-slate-500 font-medium space-y-0.5">
                    <p><b>Từ:</b> {activeMail.sender}</p>
                    <p><b>Tới:</b> {activeMail.recipients}</p>
                    {activeMail.cc && <p><b>Cc:</b> {activeMail.cc}</p>}
                    <p><b>Thời gian:</b> {activeMail.timestamp}</p>
                  </div>
                </div>

                {/* Email Body Simulated Browser Area */}
                <div 
                  className="bg-slate-50 p-4 rounded-xl border border-slate-100 overflow-y-auto text-slate-800 text-xs shadow-inner/10 leading-relaxed max-h-[220px]"
                  dangerouslySetInnerHTML={{ __html: activeMail.body }}
                />

                <div className="text-[10px] text-slate-400 font-mono text-center border-t border-slate-50 pt-2 flex items-center justify-center gap-1.5">
                  <BellRing className="w-3 h-3 text-indigo-400" />
                  <span>Email được mã hóa RFC compliant (Reply-To thread được lưu giữ cố định)</span>
                </div>

              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
