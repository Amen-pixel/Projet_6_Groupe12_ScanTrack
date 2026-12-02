<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class QrCode extends Model
{
    protected $fillable = [
        'user_id', 'name', 'type', 'content', 'short_code', 'max_scans',
        'scan_count', 'is_active', 'foreground_color', 'background_color', 'logo_path',
        'style', 'logo_data',
    ];

    // Le logo est lourd : il n'est envoyé que sur la page de détail
    protected $hidden = ['logo_data'];

    protected function casts(): array
    {
        return [
            'max_scans' => 'integer',
            'scan_count' => 'integer',
            'is_active' => 'boolean',
            'style' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function scans(): HasMany
    {
        return $this->hasMany(Scan::class);
    }

    // NULL = illimité
    public function limitReached(): bool
    {
        return $this->max_scans !== null && $this->scan_count >= $this->max_scans;
    }

    // Règles de validation du design, utilisées à la création et à la modification
    public static function styleRules(): array
    {
        $hex = ['nullable', 'regex:/^#[0-9a-fA-F]{6}$/'];

        return [
            'style' => ['nullable', 'array'],
            'style.dots' => ['nullable', 'in:square,rounded,dots,classy,classy-rounded,extra-rounded'],
            'style.corner_square' => ['nullable', 'in:square,dot,extra-rounded'],
            'style.corner_dot' => ['nullable', 'in:square,dot'],
            'style.corner_color' => $hex,
            'style.gradient' => ['nullable', 'boolean'],
            'style.gradient_color' => $hex,
            'style.frame' => ['nullable', 'in:none,filled-bottom,filled-top,outline,text'],
            'style.frame_text' => ['nullable', 'string', 'max:24'],
            'style.frame_color' => $hex,
            'logo' => ['nullable', 'string', 'max:400000', 'starts_with:data:image/'],
        ];
    }
}
