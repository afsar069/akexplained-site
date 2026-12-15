import { readTime, storyMin, limits, kinds, validate, words } from './publisher-rules.mjs';
import { by, node, api, button, panel, preview, feedback } from './publisher-common.mjs';
async function compress(file) {
  if (!file?.size) return '';
  if (file.size > 6000000 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
    throw Error('Choose a JPG, PNG or WebP image under 6 MB.');
  const img = await createImageBitmap(file);
  const canvas = node('canvas'),
    scale = Math.min(1, 1100 / Math.max(img.width, img.height));
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  for (const q of [0.84, 0.69, 0.48]) {
    const data = canvas.toDataURL('image/webp', q);
    if (data.length <= 266690) return data;
  }
  throw Error('Choose a smaller cover.');
}
export function chooser(ctx) {
  const content = panel('Start Writing');
  for (const [kind, label] of Object.entries(kinds)) {
    content.append(
      button(label, () => {
        if (kind !== 'story' && !ctx.session) {
          by('mp-panel').close();
          ctx.askLogin();
          return;
        }
        if (kind === 'quote' || kind === 'poem') {
          by('mp-panel').close();
          by('qw-category').value = kind;
          by('qw-category').dispatchEvent(new Event('change'));
          by('qw-new').click();
        } else editor(kind, !!ctx.session);
      }),
    );
  }
  content.append(
    node(
      'p',
      'Quotes and poems appear immediately. Stories, essays and criticism go to the editor for review. You can send a story without signing in.',
    ),
  );
}
function editor(kind, signedIn) {
  const content = panel(kinds[kind]),
    form = node('form');
  form.innerHTML =
    '<label>Title<input name="title" maxlength="160" required></label><label>Subtitle (optional)<input name="subtitle" maxlength="240"></label><label>Writer’s name<input name="author" maxlength="80" required></label><label>Place (optional)<input name="place" maxlength="100"></label><details><summary>+ Add a dedication</summary><label>Dedicated to<input name="dedication" maxlength="180"></label></details><label>Language<input name="language" required maxlength="40"></label><label>Cover (optional)<input type="file" name="cover" accept="image/webp,image/png,image/jpeg"></label><label>Your writing<textarea name="body" dir="auto" rows="10" maxlength="120000" required></textarea></label><output></output><label><input name="consent" type="checkbox" required> This is my original work. I agree to the community rules and to publication on the public website and GitHub after review. Search engines may index it. Git history may keep copies even after removal.</label><button class="mp-primary">Preview</button>';
  const count = () => {
    const n = words(form.elements.body.value);
    const range = kind === 'story'
      ? 'Short story · 10–20 minutes (' + storyMin + '–' + limits.story + ' words)'
      : 'Maximum ' + limits[kind] + ' words';
    form.querySelector('output').textContent = range + ' · ' + n + ' words' + (n ? ' · ' + readTime(n) : '');
  };
  form.oninput = count;
  count();
  content.append(form);
  const render = (content) => {
    content.replaceChildren(form);
    by('mp-panel').scrollTop = 0;
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    const submit = form.querySelector('button');
    submit.disabled = true;
    try {
      const data = Object.fromEntries(new FormData(form));
      const work = validate({ ...data, kind, cover: await compress(data.cover) });
      if (!form.isConnected) return;
      const box = panel('Preview');
      const edit = button('Edit', () => render(panel(kinds[kind])));
      const send = button(
        'Submit for review',
        async () => {
          edit.disabled = true;
          try {
            await api('submit', { work, consent: true });
            if (!signedIn) by('mp-receipts').hidden = false;
            panel('Sent for review').append(
              node(
                'p',
                'Your work is waiting for the editor. Check Submissions on this browser for updates.',
              ),
            );
          } finally {
            edit.disabled = false;
          }
        },
        'mp-primary',
      );
      box.append(preview(work), edit, send);
    } catch (e) {
      feedback(e.message);
    } finally {
      submit.disabled = false;
    }
  };
}
