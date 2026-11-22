<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $titre }}</title>
</head>
{{-- Styles en ligne : de nombreux clients de messagerie ignorent les feuilles de style. --}}
<body style="margin:0;padding:0;background-color:#EEF2F8;font-family:Arial,Helvetica,sans-serif;color:#34465C;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#EEF2F8;">
        <tr>
            <td align="center" style="padding:24px 12px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#FFFFFF;border-radius:16px;overflow:hidden;">
                    <tr>
                        <td style="background-color:#1E3A5F;padding:20px 28px;">
                            <span style="font-size:26px;font-weight:bold;color:#FFFFFF;letter-spacing:0.5px;">lendly</span>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:28px;">
                            <p style="margin:0 0 12px;font-size:16px;">Bonjour {{ $prenom }},</p>
                            <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#1E3A5F;">{{ $titre }}</h1>
                            <p style="margin:0 0 24px;font-size:16px;line-height:1.6;">{{ $contenu }}</p>
                            <table role="presentation" cellspacing="0" cellpadding="0">
                                <tr>
                                    <td style="border-radius:999px;background-color:#C94A1F;">
                                        <a href="{{ $url }}" style="display:inline-block;padding:14px 28px;font-size:16px;font-weight:bold;color:#FFFFFF;text-decoration:none;">Voir sur Lendly</a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:20px 28px;border-top:1px solid #DDE4EE;font-size:13px;line-height:1.5;color:#6B7A8C;">
                            Vous recevez cet e-mail car vous avez un compte Lendly. Retrouvez toutes vos notifications sur le site.
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
