<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Laravel\Sanctum\HasApiTokens;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Str;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
    
    // Un nom d'utilisateur est généré à l'inscription (modifiable dans le profil)
    protected static function booted(): void
    {
        static::creating(function (User $user) {
            if (! $user->username) {
                $base = Str::limit(Str::slug(explode('@', $user->email)[0], '_') ?: 'user', 24, '');
                do {
                    $candidate = $base.random_int(100, 999);
                } while (User::where('username', $candidate)->exists());
                $user->username = $candidate;
            }
        });
    }

    public function qrCodes(): HasMany
    
    {
        return $this->hasMany(QrCode::class);
    }
}
