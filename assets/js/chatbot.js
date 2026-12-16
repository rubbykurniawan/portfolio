const topics = {
  projects: ['Show me Rubby’s projects.', 'Rubby built an inventory engine covering 15 transaction types, automated delivery assignment, and worked on pricing and PostgreSQL performance.', 'Selected projects', '#projects'],
  experience: ['What is Rubby’s current role?', 'Rubby builds Go and Gin services for collateral management at PNM. Previously at aha.id, he designed and optimized 50+ REST endpoints.', 'Professional experience', '#experience'],
  cv: ['Where can I download Rubby’s CV?', 'Rubby’s full backend engineering CV is available as a PDF.', 'Download CV', '/cv.pdf'],
  contact: ['How can I contact Rubby?', 'Rubby is open to remote roles and relocation to Europe. You can reach him by email or LinkedIn.', 'Contact Rubby', '#contact'],
  consult: ['Help me plan a backend project.', 'What workflow should the first version support, and who will use it? Share the problem and any constraints. We can then narrow down the MVP, architecture, and delivery phases.'],
};

export function initPortfolioChat() {
  const launcher = document.querySelector('#open-portfolio-chat');
  const dialog = document.querySelector('#portfolio-chat');
  if (typeof dialog?.showModal !== 'function') return;

  const body = dialog.querySelector('.chat-panel__body');
  const log = dialog.querySelector('.chat-log');
  const form = dialog.querySelector('.chat-composer');
  const input = form.elements.question;
  const send = form.querySelector('button');
  const prompts = [...dialog.querySelectorAll('[data-chat-topic]')];
  const history = [];
  let pending = false;

  function remember(question, answer) {
    history.push({ role: 'user', content: question }, { role: 'assistant', content: answer });
    if (history.length > 6) history.splice(0, 2);
  }

  function addMessage(text, author = 'assistant', label, href) {
    const message = document.createElement('div');
    message.className = `chat-message chat-message--${author}`;
    const sender = document.createElement('span');
    sender.className = 'sr-only';
    sender.textContent = author === 'user' ? 'You: ' : 'Assistant: ';
    const content = document.createElement('p');
    content.append(sender, text);
    message.append(content);
    if (href) {
      const link = document.createElement('a');
      link.href = href;
      link.textContent = label;
      if (href === '/cv.pdf') link.download = '';
      message.append(link);
    }
    log.append(message);
    body.scrollTop = log.offsetTop + log.offsetHeight - body.offsetTop - body.clientHeight + 12;
  }

  async function ask(question) {
    if (!question || pending) return;
    addMessage(question, 'user');
    pending = true;
    send.setAttribute('aria-disabled', 'true');
    prompts.forEach(button => button.setAttribute('aria-disabled', 'true'));
    const status = dialog.querySelector('.chat-status');
    status.textContent = 'Preparing a reply…';

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...history, { role: 'user', content: question }] }),
        signal: AbortSignal.timeout(15_000),
      });
      if (response.status === 429) {
        addMessage('You’ve reached the chat limit. Please try again in a minute.');
        return;
      }
      if (!response.ok) throw new Error('Chat unavailable');
      const { answer } = await response.json();
      if (typeof answer !== 'string' || !answer.trim()) throw new Error('Empty reply');
      remember(question, answer);
      addMessage(answer);
    } catch {
      addMessage('AI answers are temporarily unavailable. For project advice, start with the users, the main workflow, and one goal for your first release. You can also reach Rubby directly.', 'assistant', 'Contact Rubby', '#contact');
      if (!input.value) input.value = question;
    } finally {
      pending = false;
      status.textContent = '';
      send.removeAttribute('aria-disabled');
      prompts.forEach(button => button.removeAttribute('aria-disabled'));
    }
  }

  launcher.addEventListener('click', () => {
    dialog.showModal();
    if (!log.childElementCount) {
      addMessage('Hi! I can help you explore Rubby’s work or plan a backend project. Ask in English or Bahasa Indonesia.');
    }
    requestAnimationFrame(() => input.focus({ preventScroll: true }));
  });

  prompts.forEach(button => button.addEventListener('click', () => {
    if (pending) return;
    const [question, answer, label, href] = topics[button.dataset.chatTopic];
    addMessage(question, 'user');
    addMessage(answer, 'assistant', label, href);
    remember(question, answer);
  }));

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (pending || !input.value.trim()) return;
    const question = input.value.trim();
    input.value = '';
    void ask(question);
  });

  log.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    dialog.close();
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  launcher.hidden = false;
}
