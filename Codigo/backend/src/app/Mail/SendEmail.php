<?php

namespace App\Mail;

use App\Models\Email;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Storage;

class SendEmail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Email $email)
    {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->email->subject,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.send-email',
        );
    }

   public function attachments(): array
    {
        return $this->email->files->map(function ($file) {
            $fullPath = Storage::disk('public')->path($file->path);

            return Attachment::fromPath($fullPath)
                ->as($file->name)
                ->withMime($file->mime_type);
        })->toArray();
    }
}
