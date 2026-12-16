import { resolveSafeEmailSender, sendContainedEmail } from './resend';
import { getInviteEmailTemplate } from './templates/invite';

export async function sendInviteEmail(
  userEmail: string,
  orgName: string,
  tempPassword: string,
  loginUrl: string
) {
  const template = getInviteEmailTemplate(orgName, userEmail, tempPassword, loginUrl);
  let retries = 3;
  let lastError;

  const emailAddress = resolveSafeEmailSender();

  while (retries > 0) {
    try {
      const { error } = await sendContainedEmail({
        from: `Mealiez <${emailAddress}>`,
        to: userEmail,
        subject: 'Welcome to Mealiez',
        html: template,
      });

      if (error) {
        if (error.message.includes('BLOCKED') || error.message.includes('NON_PROD') || error.message.includes('MISSING_RESEND_API_KEY')) {
          return { success: false, error: new Error(error.message) };
        }
        throw new Error(error.message);
      }
      
      return { success: true };
    } catch (err: any) {
      lastError = err;
      retries--;
      if (retries > 0) {
        // Wait 1s before retrying
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
  }

  console.error(`[RESEND] Final failure sending invite to ${userEmail}`, lastError);
  return { success: false, error: lastError };
}
