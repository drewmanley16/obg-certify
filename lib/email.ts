import { Resend } from "resend";

function getResend() {
  return new Resend(process.env.RESEND_API_KEY || "placeholder");
}

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
const FROM_EMAIL = process.env.EMAIL_FROM || "credentials@oregonblockchain.org";

export async function sendCredentialEmail(params: {
  to: string;
  studentName: string;
  courseName: string;
  claimToken: string;
  credentialId: string;
}) {
  const claimUrl = `${APP_URL}/claim/${params.claimToken}`;

  const resend = getResend();
  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: params.to,
    subject: `Your OBG Credential: ${params.courseName}`,
    html: buildEmailHtml({ ...params, claimUrl }),
  });

  if (error) throw new Error(error.message);
  return data;
}

function buildEmailHtml(params: {
  studentName: string;
  courseName: string;
  claimUrl: string;
}) {
  const firstName = params.studentName.split(" ")[0];
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background:#f4f4f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f0;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <!-- Logo header -->
        <tr>
          <td style="padding:0 0 24px;">
            <table cellpadding="0" cellspacing="0">
              <tr>
                <!-- OBG hex logo (SVG inline) -->
                <td style="padding-right:12px;vertical-align:middle;">
                  <svg width="36" height="36" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                    <polygon points="50,5 93,28 93,72 50,95 7,72 7,28" fill="none"/>
                    <polygon points="7,28 50,5 50,50" fill="#2bb8cc"/>
                    <polygon points="50,5 93,28 50,50" fill="#f5a623"/>
                    <polygon points="93,28 93,72 50,50" fill="#f5a623" opacity="0.7"/>
                    <polygon points="93,72 50,95 50,50" fill="#3bad6b"/>
                    <polygon points="50,95 7,72 50,50" fill="#3bad6b" opacity="0.7"/>
                    <polygon points="7,72 7,28 50,50" fill="#2b5aab"/>
                  </svg>
                </td>
                <td style="vertical-align:middle;">
                  <span style="font-size:16px;font-weight:700;color:#1a1a2e;letter-spacing:-0.3px;">Oregon Blockchain Group</span>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Main card -->
        <tr>
          <td style="background:white;border-radius:12px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,0.06);">

            <!-- Color bar -->
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td width="25%" height="4" style="background:#2b5aab;font-size:0;">&nbsp;</td>
                <td width="25%" height="4" style="background:#2bb8cc;font-size:0;">&nbsp;</td>
                <td width="25%" height="4" style="background:#f5a623;font-size:0;">&nbsp;</td>
                <td width="25%" height="4" style="background:#3bad6b;font-size:0;">&nbsp;</td>
              </tr>
            </table>

            <!-- Body -->
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="padding:40px 48px 36px;">

                  <h1 style="margin:0 0 12px;font-size:26px;font-weight:700;color:#111827;letter-spacing:-0.5px;line-height:1.2;">
                    You earned a credential, ${firstName}.
                  </h1>

                  <p style="margin:0 0 32px;font-size:15px;color:#6b7280;line-height:1.5;">
                    <strong style="color:#111827;">${params.courseName}</strong> — Oregon Blockchain Group
                  </p>

                  <!-- CTA button -->
                  <table cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
                    <tr>
                      <td style="background:#1a1a2e;border-radius:8px;">
                        <a href="${params.claimUrl}" style="display:inline-block;padding:14px 32px;font-size:15px;font-weight:600;color:white;text-decoration:none;letter-spacing:-0.2px;">
                          Claim your credential &rarr;
                        </a>
                      </td>
                    </tr>
                  </table>

                  <p style="margin:0;font-size:13px;color:#9ca3af;">
                    You'll need a crypto wallet to claim — OBG covers the gas fee.
                  </p>

                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:24px 0 0;text-align:center;">
            <p style="margin:0;font-size:12px;color:#9ca3af;">
              Oregon Blockchain Group &middot;
              <a href="${APP_URL}" style="color:#9ca3af;text-decoration:none;">oregonblockchain.org</a>
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`.trim();
}
