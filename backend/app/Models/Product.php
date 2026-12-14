<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    protected $fillable = [
        'category_id',
        'name_it',
        'name_en',
        'slug',
        'description_it',
        'description_en',
        'ingredients_it',
        'ingredients_en',
        'price',
        'compare_at_price',
        'image',
        'gallery',
        'is_available',
        'is_featured',
        'is_bestseller',
        'preparation_time_minutes',
        'dietary_tags',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'compare_at_price' => 'decimal:2',
            'gallery' => 'array',
            'dietary_tags' => 'array',
            'is_available' => 'boolean',
            'is_featured' => 'boolean',
            'is_bestseller' => 'boolean',
            'preparation_time_minutes' => 'integer',
            'sort_order' => 'integer',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function options(): HasMany
    {
        return $this->hasMany(ProductOption::class)->orderBy('sort_order');
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    public function approvedReviews(): HasMany
    {
        return $this->hasMany(Review::class)->where('is_approved', true);
    }
}
