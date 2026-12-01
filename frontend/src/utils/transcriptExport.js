/**
 * Builds a clean Markdown transcript for a ticket and triggers a browser
 * download. Pure frontend: no backend call, the data is already client-side.
 */

const SENDER_LABELS = {
  customer: 'Customer',
  agent: 'Human Agent',
  ai: 'Nova AI',
  system: 'System'
};

function senderLabel(sender) {
  // Anything that is not customer, agent, or system is Nova AI.
  return SENDER_LABELS[sender] || 'Nova AI';
}

export function buildTranscriptMarkdown(ticket, messages) {
  const lines = [];
  const t = ticket || {};

  lines.push(`# Transcript — ${t.ticketNumber || 'Unknown Ticket'}`);
  lines.push('');
  lines.push(`- **Ticket ID:** ${t.ticketNumber || 'Unknown'}`);
  lines.push(`- **Priority:** ${t.priority ? t.priority.toUpperCase() : 'Unknown'}`);
  lines.push(`- **Customer:** ${t.customerName || 'Unknown'}`);
  lines.push('');
  lines.push('## Conversation');
  lines.push('');

  if (!messages || messages.length === 0) {
    lines.push('_No messages recorded in this session._');
  } else {
    for (const m of messages) {
      lines.push(`**${senderLabel(m.sender)}**${m.createdAt ? ` _(${new Date(m.createdAt).toLocaleString()})_` : ''}:`);
      lines.push('');
      lines.push(m.text || '');
      lines.push('');
    }
  }

  lines.push('## Resolution Notes');
  lines.push('');
  lines.push(t.resolutionNotes?.trim() ? t.resolutionNotes.trim() : '_No resolution notes yet_');
  lines.push('');

  return lines.join('\n');
}

export function downloadTranscript(ticket, messages) {
  const filename = `transcript-${ticket?.ticketNumber || 'unknown'}.md`;
  const blob = new Blob([buildTranscriptMarkdown(ticket, messages)], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
