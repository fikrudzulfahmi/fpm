<?php

namespace App\Http\Controllers;

use App\Models\Document;
use App\Models\Event;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DocumentController extends Controller
{
    public function index(): Response
    {
        $event = Event::current();

        $documents = Document::query()
            ->visible()
            ->when($event, fn ($query) => $query
                ->where(fn ($inner) => $inner
                    ->whereNull('event_id')
                    ->orWhere('event_id', $event->id)))
            ->with('competition:id,name')
            ->orderBy('sort_order')
            ->orderBy('title')
            ->get()
            ->map(fn (Document $document) => [
                'id' => $document->id,
                'title' => $document->title,
                'category' => $document->category,
                'category_label' => $document->category_label,
                'description' => $document->description,
                'competition' => $document->competition?->name,
                'file_name' => $document->file_name,
                'extension' => $document->extension,
                'size_label' => $document->size_label,
                'updated_at' => $document->updated_at?->translatedFormat('j F Y'),
                'download_url' => route('unduh.file', $document),
            ]);

        return Inertia::render('Guest/Downloads', [
            'documents' => $documents,
            'categories' => collect(Document::CATEGORIES)
                ->map(fn ($label, $key) => ['key' => $key, 'label' => $label])
                ->values(),
        ]);
    }

    public function download(Document $document): StreamedResponse
    {
        abort_unless($document->is_public, 404);

        $document->increment('download_count');

        $name = $document->file_name ?: basename($document->file_path);

        return \Illuminate\Support\Facades\Storage::disk('local')
            ->download($document->file_path, $name);
    }
}
