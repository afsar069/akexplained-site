// The banner links to the pass even if its current public price is unavailable.
document.addEventListener('DOMContentLoaded', async () => {
  const banner = document.getElementById('all-access-offer');
  const config = window.AK_SUPABASE;
  if (!banner || !config?.url || !config.publishableKey) return;

  const query = new URLSearchParams({
    id: 'eq.all-access',
    active: 'eq.true',
    select: 'price_paise,days_per_unit',
    limit: '1'
  });
  try {
    const response = await fetch(`${config.url}/rest/v1/pass_plans?${query}`, {
      headers: { apikey: config.publishableKey },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) return;

    const [plan] = await response.json();
    if (!plan || !Number.isSafeInteger(plan.price_paise) || plan.price_paise < 100 ||
        !Number.isSafeInteger(plan.days_per_unit) || plan.days_per_unit < 1) return;

    const price = banner.querySelector('.home-pass-ad__price');
    const rupees = new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', minimumFractionDigits: plan.price_paise % 100 ? 2 : 0
    });
    price.querySelector('strong').textContent = rupees.format(plan.price_paise / 100);
    price.querySelector('span').textContent = `for ${plan.days_per_unit} ${plan.days_per_unit === 1 ? 'day' : 'days'}`;
    banner.querySelector('#homePassAdCta span').textContent = 'Get All Access';
    price.hidden = false;
  } catch {
    // Keep the unpriced banner when the plan request fails.
  }
});
