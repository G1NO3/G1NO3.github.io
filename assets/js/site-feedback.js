const feedback = document.querySelector('[data-feedback]');

if (feedback) {
  const form = feedback.querySelector('[data-comment-form]');
  const message = form.querySelector('textarea');
  const send = form.querySelector('button');
  const commentStatus = feedback.querySelector('[data-comment-status]');
  const like = feedback.querySelector('[data-like-button]');
  const likeLabel = feedback.querySelector('[data-like-label]');
  const likeStatus = feedback.querySelector('[data-like-status]');
  const likeKey = `site-feedback:${form.action}:liked`;

  async function submitFeedback(data, status, failureMessage) {
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
        credentials: 'omit',
      });
      if (response.ok) return true;
      if (response.status === 429) {
        status.textContent = 'Too many submissions. Please wait and try again.';
        return false;
      }
    } catch {
      // A network error can be retried without losing the visitor's draft.
    }
    status.textContent = failureMessage;
    return false;
  }

  function readLike() {
    try {
      return localStorage.getItem(likeKey) === '1';
    } catch {
      return false;
    }
  }

  function rememberLike() {
    try {
      localStorage.setItem(likeKey, '1');
    } catch {
      // Likes still work in this tab when browser storage is unavailable.
    }
  }

  function markLiked() {
    likeLabel.textContent = 'Liked';
    like.disabled = true;
  }

  if (readLike()) markLiked();

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const body = message.value.trim();
    if (send.disabled) return;
    if (!body) {
      commentStatus.textContent = 'Write a comment before sending.';
      message.focus();
      return;
    }

    const data = new FormData(form);
    data.set('message', body);
    send.disabled = true;
    message.readOnly = true;
    commentStatus.textContent = 'Sending…';
    if (await submitFeedback(data, commentStatus, 'Could not send your comment. Please try again.')) {
      form.reset();
      commentStatus.textContent = 'Comment sent. Thank you!';
    }
    message.readOnly = false;
    send.disabled = false;
  });

  like.addEventListener('click', async () => {
    if (like.disabled) return;
    like.disabled = true;
    likeStatus.textContent = 'Sending…';
    const data = new FormData();
    data.set('feedback_type', 'like');
    data.set('message', 'A visitor liked your website.');
    if (await submitFeedback(data, likeStatus, 'Could not save your like. Please try again.')) {
      rememberLike();
      markLiked();
      likeStatus.textContent = 'Thanks for the like!';
    } else {
      like.disabled = false;
    }
  });

  feedback.querySelector('[data-like-controls]').hidden = false;
}
