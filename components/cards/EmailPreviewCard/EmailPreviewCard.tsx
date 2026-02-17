'use client';

import React from 'react';

export interface EmailPreviewCardProps {
  to: string;
  from: string;
  subject: string;
  body: string;
  donorId: string;
  donorName: string;
}

const EmailPreviewCard: React.FC<EmailPreviewCardProps> = ({
  to,
  from,
  subject,
  body,
  donorId,
  donorName
}) => {
  const [isEditing, setIsEditing] = React.useState(false);
  const [editedBody, setEditedBody] = React.useState(body);
  const [editedSubject, setEditedSubject] = React.useState(subject);
  const [copied, setCopied] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [sent, setSent] = React.useState(false);

  const handleCopy = () => {
    const fullEmail = `To: ${to}\nFrom: ${from}\nSubject: ${editedSubject}\n\n${editedBody}`;
    navigator.clipboard.writeText(fullEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSend = async () => {
    setSending(true);
    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: 'omair@risely.ai',
          subject: `[Demo] ${editedSubject}`,
          body: editedBody,
          originalRecipient: donorName,
        }),
      });

      if (response.ok) {
        setSent(true);
        setTimeout(() => setSent(false), 3000);
      } else {
        alert('Failed to send email. Please try again.');
      }
    } catch (error) {
      alert('Error sending email. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4 max-w-3xl">
      <div className="border-b border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">✉️ Draft Email</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Ready to send to {donorName || 'recipient'}</p>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-900/50 px-4 py-3 border-b border-gray-200 dark:border-gray-700 space-y-2">
        <div className="flex text-sm">
          <span className="font-semibold text-gray-700 dark:text-gray-300 w-16">To:</span>
          <span className="text-gray-900 dark:text-gray-100">{to || 'recipient@example.com'}</span>
        </div>
        <div className="flex text-sm">
          <span className="font-semibold text-gray-700 dark:text-gray-300 w-16">From:</span>
          <span className="text-gray-900 dark:text-gray-100">{from || 'sender@example.com'}</span>
        </div>
        <div className="flex text-sm items-center">
          <span className="font-semibold text-gray-700 dark:text-gray-300 w-16">Subject:</span>
          {isEditing ? (
            <input
              type="text"
              value={editedSubject}
              onChange={(e) => setEditedSubject(e.target.value)}
              className="flex-1 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            />
          ) : (
            <span className="text-gray-900 dark:text-gray-100">{editedSubject}</span>
          )}
        </div>
      </div>

      <div className="p-4">
        {isEditing ? (
          <textarea
            value={editedBody}
            onChange={(e) => setEditedBody(e.target.value)}
            className="w-full h-96 p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          />
        ) : (
          <div className="prose prose-sm max-w-none">
            <pre className="whitespace-pre-wrap font-sans text-sm text-gray-800 dark:text-gray-200 leading-relaxed">
              {editedBody}
            </pre>
          </div>
        )}
      </div>

      <div className="bg-gray-50 dark:bg-gray-900/50 px-4 py-3 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm font-medium rounded hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
          >
            {isEditing ? '✓ Done Editing' : '✏️ Edit'}
          </button>
          <button
            onClick={handleCopy}
            className="px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm font-medium rounded hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
          >
            {copied ? '✓ Copied!' : '📋 Copy'}
          </button>
        </div>

        <button
          onClick={handleSend}
          disabled={sending || sent}
          className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-bold rounded hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50"
        >
          {sending ? '⏳ Sending...' : sent ? '✓ Sent!' : '📧 Send'}
        </button>
      </div>

      <div className="flex items-center gap-3 px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
          <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">👍</span>
        </button>
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
          <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">👎</span>
        </button>
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
          <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">📋</span>
        </button>
      </div>
    </div>
  );
};

export default EmailPreviewCard;
