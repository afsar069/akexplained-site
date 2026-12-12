import {stagingGate} from './phase5-staging-auth.mjs';

const origin = 'https://feature-adaptive-tracking-en.akexplained.pages.dev';
const pagePath = '/staging-smoke/google/';
const clientPath = '/staging-smoke/android-cbt/session';
const edgeEndpoint = 'https://zxzdcrteovjcixpluuyc.supabase.co/functions/v1/adaptive-staging-smoke';
const paper = 'up-pgt-mock-test-1';

function isolated() {
  return location.origin === origin && location.pathname === pagePath && !navigator.serviceWorker?.controller;
}

export async function openAndroidCbt(client, panel) {
  if (!isolated() || document.querySelector('[data-cbt]')) throw Error('Staging test unavailable');
  const auth = {configured: true, client, session: async () => (await client.auth.getSession()).data.session};
  const status = panel.querySelector('[role="status"]');
  const arm = panel.querySelector('button');
  const root = document.createElement('div');
  root.className = 'cbt-body';
  root.setAttribute('data-cbt', '');
  root.setAttribute('data-adaptive-staging', '');
  root.setAttribute('data-exam-mock', '');
  root.dataset.set = paper;

  let dropNextAcknowledgement = false;
  let droppedSubmit;
  arm.onclick = () => {
    dropNextAcknowledgement = true;
    arm.disabled = true;
    status.textContent = 'The next successful submit reply will be dropped once for this test.';
  };

  // The CBT client still uses its same-origin endpoint interface. Only this preview
  // page maps that exact logical path to the existing allowlisted staging Edge Function.
  async function stagingFetch(path, options) {
    if (!isolated() || path !== clientPath || options.method !== 'POST') throw Error('Staging request blocked');
    const request = JSON.parse(options.body);
    const response = await fetch(edgeEndpoint, {
      ...options, credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(15000)
    });
    if (!response.ok || request.action !== 'submit') return response;

    const {data} = await response.clone().json();
    if (dropNextAcknowledgement && data?.completed_at && data.id === request.attemptId) {
      dropNextAcknowledgement = false;
      droppedSubmit = {body: options.body, id: data.id, completed: data.completed_at,
        version: data.state_version, score: data.score_milli};
      status.textContent = 'Submit reached the server. Its reply was dropped. Tap Retry save.';
      throw Error('Simulated lost submit reply');
    }
    if (droppedSubmit && options.body === droppedSubmit.body && data?.id === droppedSubmit.id &&
        data.completed_at === droppedSubmit.completed && data.state_version === droppedSubmit.version &&
        data.score_milli === droppedSubmit.score) {
      droppedSubmit = undefined;
      status.textContent = 'Submit retry confirmed the same saved result.';
    }
    return response;
  }

  const gate = stagingGate({auth, endpoint: clientPath, fetcher: stagingFetch,
    onAccountChange: () => root.dispatchEvent(new Event('notebook-account-change'))});
  // Verify the signed-in account can load the intended paper before starting the engine.
  const attemptClient = await gate.createClient();
  if (!attemptClient) throw Error('Sign in with the staging account');
  await attemptClient.sourceMetadata(paper, 'all');
  window.akAdaptiveStaging = {enabled: true, async createClient() {
    if (!isolated() || attemptClient.snapshot().invalidated) throw Error('Staging session unavailable');
    return attemptClient;
  }};
  panel.append(root);
  const engine = document.createElement('script');
  engine.src = '/assets/cbt.js';
  await new Promise((resolve, reject) => {
    engine.onload = resolve;
    engine.onerror = () => { root.remove(); reject(Error('Could not load the test')); };
    document.head.append(engine);
  });
  arm.disabled = false;
  panel.hidden = false;
}
