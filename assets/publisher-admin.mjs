import { api, by, node, button, preview, feedback, link, urlOf } from './publisher-common.mjs';
const queue = by('mp-review');
let generation = 0;
async function review(type = 'works', page = 0) {
  const ticket = ++generation;
  queue.replaceChildren(node('p', 'Loading…'));
  const { items } = await api('review', { type, page });
  if (ticket !== generation) return;
  queue.replaceChildren();
  for (const item of items) {
    const { id, state } = item,
      card = node('article', null, 'mp-work');
    card.append(node('h2', item.title), node('small', state));
    async function decide(action, question, extra = {}) {
      if (!confirm(question)) return;
      await api(action, { id, confirm: true, ...extra });
      feedback(
        action === 'publish'
          ? 'Sent to GitHub. The page will appear after the site rebuilds.'
          : 'Review saved.',
      );
      await review(type, page);
    }
    if (type === 'comments') {
      card.append(node('p', item.body));
      if (state === 'pending')
        card.append(
          button('Approve comment', () =>
            decide('moderate', 'Make this comment public?', { state: 'approved' }),
          ),
        );
      card.append(
        button('Remove comment', () => decide('moderate', 'Remove this comment?', { state: 'removed' })),
      );
    } else if (['published', 'building', 'withdrawing'].includes(state)) {
      if (state === 'published') card.append(link('Read', urlOf(item)));
      card.append(
        button('Withdraw', () =>
          decide(
            'withdraw',
            'Hide this page and remove the file from GitHub? Earlier commits will still contain it.',
          ),
        ),
      );
    } else {
      card.append(
        button('Review manuscript', async (b) => {
          const { work } = await api('inspect', { id });
          b.remove();
          card.append(
            preview(work),
            button(
              state === 'publishing' ? 'Retry publication' : 'Approve and publish on GitHub',
              () =>
                decide(
                  'publish',
                  'Publish this exact work in the public GitHub repository and on AK Explained?',
                ),
              'mp-primary',
            ),
          );
          if (state === 'pending')
            card.append(
              button('Reject', () => decide('reject', 'Reject this submission and clear the manuscript?')),
            );
        }),
      );
    }
    queue.append(card);
  }
  if (!items.length) queue.append(node('p', 'Nothing to review here.'));
  if (page) queue.append(button('Previous', () => review(type, page - 1)));
  if (items.length === 20) queue.append(button('Next', () => review(type, page + 1)));
}
const load = (type) => review(type).catch((e) => feedback(e.message));
by('mp-works').onclick = () => load('works');
by('mp-comments').onclick = () => load('comments');
const observer = new MutationObserver(ready);
function ready() {
  if (by('adminBody').hidden) return;
  observer.disconnect();
  load('works');
  window.akAuth.client.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT' || event === 'SIGNED_IN') {
      queue.replaceChildren();
      location.reload();
    }
  });
}
observer.observe(by('adminBody'), { attributes: true });
ready();
