export function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function getOtpHtml(otp) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Verification Code</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #111111;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f5f5f5; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 420px; background-color: #ffffff; border: 1px solid #e5e5e5; border-radius: 8px; padding: 32px 28px;">
          <tr>
            <td style="font-size: 13px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: #666666; padding-bottom: 16px;">
              Z-cafe
            </td>
          </tr>
          <tr>
            <td style="font-size: 20px; font-weight: 600; line-height: 1.3; color: #111111; padding-bottom: 8px;">
              Your verification code
            </td>
          </tr>
          <tr>
            <td style="font-size: 14px; line-height: 1.5; color: #555555; padding-bottom: 24px;">
              Enter this code to complete your sign-in. It expires in 2 minutes.
            </td>
          </tr>
          <tr>
            <td align="center" style="padding-bottom: 24px;">
              <div style="display: inline-block; background-color: #f5f5f5; border: 1px solid #e5e5e5; border-radius: 6px; padding: 14px 24px; font-size: 28px; font-weight: 700; letter-spacing: 8px; font-family: 'Courier New', Courier, monospace; color: #111111;">
                ${otp}
              </div>
            </td>
          </tr>
          <tr>
            <td style="font-size: 12px; line-height: 1.5; color: #888888; border-top: 1px solid #eeeeee; padding-top: 16px;">
              If you did not request this code, you can safely ignore this email. Do not share it with anyone.
                            </td>
                        </tr>
                    </table>
                 </td>
                </tr>
            </table>
        </body>
    </html>`
}