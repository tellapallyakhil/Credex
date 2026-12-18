import type { CostOptimizationSummary } from '@/domains/cost-engine';

function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

export async function sendReportEmail(params: {
  toEmail: string;
  reportUrl: string;
  summary: CostOptimizationSummary;
}): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { sent: false, reason: 'RESEND_API_KEY not configured' };
  }

  const fromEmail =
    process.env.RESEND_FROM_EMAIL ?? 'Meterline <onboarding@resend.dev>';

  const subject = `Your LLM Cost Audit: Save ${formatUsd(params.summary.totalAnnualSavings)}/year`;
  const html = `
    <div style="font-family: Inter, system-ui, sans-serif; max-width: 560px; margin: 0 auto; color: #0f172a;">
      <h2 style="color: #065f46;">Your Meterline LLM Cost Audit</h2>
      <p>Here is your saved optimization breakdown:</p>
      <ul>
        <li><strong>Current Monthly Spend:</strong> ${formatUsd(params.summary.currentMonthlySpend)}/mo</li>
        <li><strong>Optimised Monthly Spend:</strong> ${formatUsd(params.summary.optimisedMonthlySpend)}/mo</li>
        <li><strong>Potential Annual Savings:</strong> ${formatUsd(params.summary.totalAnnualSavings)}/yr</li>
      </ul>
      <p style="margin: 24px 0;">
        <a href="${params.reportUrl}" style="background: #059669; color: #ffffff; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: 600;">
          View & Share Your Report
        </a>
      </p>
      <p style="font-size: 12px; color: #64748b;">
        Note: Your email and company name are stripped from the public share URL.
      </p>
    </div>
  `;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [params.toEmail],
        subject,
        html,
      }),
    });

    if (!res.ok) {
      return { sent: false, reason: `Resend HTTP ${res.status}` };
    }
    return { sent: true };
  } catch {
    return { sent: false, reason: 'Network error sending email' };
  }
}
