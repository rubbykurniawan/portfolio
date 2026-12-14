// The semantic time elements in the timeline are the source for displayed dates
// and durations. Month-only dates represent calendar months, including both ends.
export function initExperienceDurations() {
  const now = new Date();
  const currentMonth = now.getFullYear() * 12 + now.getMonth();
  for (const period of document.querySelectorAll('.timeline__meta')) {
    const dates = [...period.querySelectorAll('time')].map((time) => {
      const [year, month] = time.dateTime.split('-').map(Number);
      return year * 12 + month - 1;
    });
    const [start, end = currentMonth] = dates;
    if (!Number.isFinite(start) || end < start) continue;

    const duration = end - start + (dates.length === 2 ? 1 : 0);
    const years = Math.floor(duration / 12);
    const months = duration % 12;
    const parts = [];
    if (years) parts.push(`${years} yr`);
    if (months) parts.push(`${months} mo`);
    const label = document.createElement('span');
    label.className = 'timeline__duration';
    label.textContent = parts.join(' ') || 'Started this month';
    period.after(label);
  }
}

export function initExperienceDisclosures() {
  for (const button of document.querySelectorAll('.timeline__expand')) {
    const content = document.getElementById(button.getAttribute('aria-controls'));
    if (!content) continue;
    content.hidden = true;
    button.hidden = false;
    button.addEventListener('click', () => {
      const expanded = content.hidden;
      content.hidden = !expanded;
      button.setAttribute('aria-expanded', String(expanded));
      button.textContent = expanded ? 'Hide role details' : 'Show role details';
    });
  }
}
