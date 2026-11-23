<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Competition;
use App\Models\Document;
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class DocumentController extends Controller
{
    public function index(): Response
    {
        $documents = Document::query()
            ->with('competition:id,name')
            ->orderBy('category')
            ->orderBy('sort_order')
            ->orderBy('title')
            ->get()
            ->map(fn (Document $document) => [
                'id' => $document->id,
                'title' => $document->title,
                'category' => $document->category,
                'category_label' => $document->category_label,
                'description' => $document->description,
                'competition_id' => $document->competition_id,
                'competition' => $document->competition?->name,
                'file_name' => $document->file_name,
                'size_label' => $document->size_label,
                'download_count' => $document->download_count,
                'is_public' => $document->is_public,
                'sort_order' => $document->sort_order,
                'updated_at' => $document->updated_at?->translatedFormat('j M Y'),
            ]);

        return Inertia::render('Admin/Document/Index', [
            'documents' => $documents,
            'competitions' => Competition::query()
                ->orderBy('name')
                ->get(['id', 'name']),
            'categories' => collect(Document::CATEGORIES)
                ->map(fn ($label, $key) => ['key' => $key, 'label' => $label])
                ->values(),
        ]);
    }

    public function store(Request $request)
    {
        $data = $this->validated($request);
        $file = $request->file('file');

        $data['file_path'] = $file->store('documents', 'local');
        $data['file_name'] = $file->getClientOriginalName();
        $data['mime_type'] = $file->getClientMimeType();
        $data['size'] = $file->getSize();
        $data['event_id'] = Event::current()?->id;
        $data['uploaded_by'] = $request->user()?->id;
        $data['is_public'] = $request->boolean('is_public', true);

        unset($data['file']);

        Document::create($data);

        return back()->with('success', 'Berkas diunggah dan sudah tampil di halaman unduhan.');
    }

    public function update(Request $request, Document $document)
    {
        $data = $this->validated($request, $document);
        $data['is_public'] = $request->boolean('is_public', true);

        if ($request->hasFile('file')) {
            $file = $request->file('file');
            Storage::disk('local')->delete($document->file_path);

            $data['file_path'] = $file->store('documents', 'local');
            $data['file_name'] = $file->getClientOriginalName();
            $data['mime_type'] = $file->getClientMimeType();
            $data['size'] = $file->getSize();
        }

        unset($data['file']);

        $document->update($data);

        return back()->with('success', 'Berkas diperbarui.');
    }

    public function destroy(Document $document)
    {
        Storage::disk('local')->delete($document->file_path);
        $document->delete();

        return back()->with('success', 'Berkas dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request, ?Document $document = null): array
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:140'],
            'category' => ['required', Rule::in(array_keys(Document::CATEGORIES))],
            'competition_id' => ['nullable', 'integer', 'exists:competitions,id'],
            'description' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:999'],
            'is_public' => ['nullable', 'boolean'],
            'file' => [
                $document ? 'nullable' : 'required',
                'file',
                'mimes:pdf,doc,docx,xls,xlsx,ppt,pptx,zip',
                'max:20480',
            ],
        ], [
            'title.required' => 'Judul berkas wajib diisi.',
            'file.required' => 'Pilih berkas yang akan diunggah.',
            'file.mimes' => 'Format harus PDF, Word, Excel, PowerPoint, atau ZIP.',
            'file.max' => 'Ukuran berkas maksimal 20 MB.',
        ]);

        $data['sort_order'] = $data['sort_order'] ?? 0;
        $data['competition_id'] = $data['competition_id'] ?? null;
        $data['description'] = $data['description'] ?? null;

        return $data;
    }
}
