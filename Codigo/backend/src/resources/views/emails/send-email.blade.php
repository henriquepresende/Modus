<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; background: #F1F5F9; padding: 40px 20px; }
        .container { max-width: 600px; margin: 0 auto; background: #FFFFFF; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,0.08); }
        .header { background: #1F3A8A; padding: 32px 40px; }
        .header h1 { color: #FFFFFF; font-size: 20px; font-weight: bold; line-height: 1.4; }
        .header p { color: #A5B4FC; font-size: 13px; margin-top: 6px; }
        .body { padding: 36px 40px; color: #1E293B; font-size: 15px; line-height: 1.8; }
        .footer { background: #F8FAFC; border-top: 1px solid #E2E8F0; padding: 20px 40px; text-align: center; color: #94A3B8; font-size: 12px; line-height: 1.6; }
    </style>
</head>
<body>
    <div class="container">

        <div class="header">
            <h1>{{ $email->subject }}</h1>
            <p>Mensagem de {{ $email->architect->name }}</p>
        </div>

        <div class="body">
            {!! nl2br(e($email->body)) !!}
        </div>

        <div class="footer">
            Este email foi enviado pelo sistema.<br>
            Por favor, não responda diretamente a esta mensagem.
        </div>

    </div>
</body>
</html>
