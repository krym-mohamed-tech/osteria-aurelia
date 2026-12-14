<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductOption;
use App\Models\ProductOptionValue;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AdminProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Product::with(['category', 'options.values'])->orderBy('sort_order')->latest('id');

        if ($request->filled('search')) {
            $s = trim($request->string('search'));
            $query->where(fn ($q) => $q->where('name_it', 'like', "%{$s}%")->orWhere('name_en', 'like', "%{$s}%"));
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->integer('category_id'));
        }

        return response()->json($query->paginate(25));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateProduct($request);

        $product = DB::transaction(function () use ($request, $validated) {
            $imagePath = $validated['image_url'] ?? null;
            if ($request->hasFile('image')) {
                $path = $request->file('image')->store('products', 'public');
                $imagePath = Storage::url($path);
            }

            $product = Product::create([
                'category_id' => $validated['category_id'],
                'name_it' => $validated['name_it'],
                'name_en' => $validated['name_en'],
                'slug' => Str::slug($validated['name_en']).'-'.Str::lower(Str::random(4)),
                'description_it' => $validated['description_it'] ?? null,
                'description_en' => $validated['description_en'] ?? null,
                'ingredients_it' => $validated['ingredients_it'] ?? null,
                'ingredients_en' => $validated['ingredients_en'] ?? null,
                'price' => $validated['price'],
                'compare_at_price' => $validated['compare_at_price'] ?? null,
                'image' => $imagePath,
                'is_available' => $request->boolean('is_available', true),
                'is_featured' => $request->boolean('is_featured', false),
                'is_bestseller' => $request->boolean('is_bestseller', false),
                'preparation_time_minutes' => $validated['preparation_time_minutes'] ?? 20,
                'dietary_tags' => $this->parseJsonField($request->input('dietary_tags')),
                'sort_order' => $validated['sort_order'] ?? 0,
            ]);

            $this->syncOptions($product, $this->parseJsonField($request->input('options')) ?? []);

            return $product->load(['category', 'options.values']);
        });

        return response()->json(['product' => $product], 201);
    }

    public function update(Request $request, Product $product): JsonResponse
    {
        $validated = $this->validateProduct($request);

        $updated = DB::transaction(function () use ($request, $validated, $product) {
            $imagePath = $product->image;
            if ($request->hasFile('image')) {
                $path = $request->file('image')->store('products', 'public');
                $imagePath = Storage::url($path);
            } elseif (!empty($validated['image_url'])) {
                $imagePath = $validated['image_url'];
            }

            $product->update([
                'category_id' => $validated['category_id'],
                'name_it' => $validated['name_it'],
                'name_en' => $validated['name_en'],
                'description_it' => $validated['description_it'] ?? null,
                'description_en' => $validated['description_en'] ?? null,
                'ingredients_it' => $validated['ingredients_it'] ?? null,
                'ingredients_en' => $validated['ingredients_en'] ?? null,
                'price' => $validated['price'],
                'compare_at_price' => $validated['compare_at_price'] ?? null,
                'image' => $imagePath,
                'is_available' => $request->boolean('is_available', $product->is_available),
                'is_featured' => $request->boolean('is_featured', $product->is_featured),
                'is_bestseller' => $request->boolean('is_bestseller', $product->is_bestseller),
                'preparation_time_minutes' => $validated['preparation_time_minutes'] ?? $product->preparation_time_minutes,
                'dietary_tags' => $this->parseJsonField($request->input('dietary_tags')) ?? $product->dietary_tags,
                'sort_order' => $validated['sort_order'] ?? $product->sort_order,
            ]);

            if ($request->has('options')) {
                $this->syncOptions($product, $this->parseJsonField($request->input('options')) ?? []);
            }

            return $product->fresh(['category', 'options.values']);
        });

        return response()->json(['product' => $updated]);
    }

    public function destroy(Product $product): JsonResponse
    {
        $product->delete();
        return response()->json(['message' => 'Product deleted.']);
    }

    private function validateProduct(Request $request): array
    {
        return $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'name_it' => ['required', 'string', 'max:180'],
            'name_en' => ['required', 'string', 'max:180'],
            'description_it' => ['nullable', 'string'],
            'description_en' => ['nullable', 'string'],
            'ingredients_it' => ['nullable', 'string'],
            'ingredients_en' => ['nullable', 'string'],
            'price' => ['required', 'numeric', 'min:0'],
            'compare_at_price' => ['nullable', 'numeric', 'min:0'],
            'preparation_time_minutes' => ['nullable', 'integer', 'min:1', 'max:180'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'image_url' => ['nullable', 'url', 'max:500'],
        ]);
    }

    private function parseJsonField(mixed $value): ?array
    {
        if (is_array($value)) {
            return $value;
        }
        if (is_string($value) && $value !== '') {
            $decoded = json_decode($value, true);
            return is_array($decoded) ? $decoded : null;
        }
        return null;
    }

    private function syncOptions(Product $product, array $options): void
    {
        $product->options()->delete();

        foreach ($options as $idx => $opt) {
            if (empty($opt['name_it']) || empty($opt['name_en'])) {
                continue;
            }
            $option = ProductOption::create([
                'product_id' => $product->id,
                'name_it' => $opt['name_it'],
                'name_en' => $opt['name_en'],
                'type' => in_array($opt['type'] ?? 'single', ['single', 'multiple'], true) ? $opt['type'] : 'single',
                'is_required' => (bool) ($opt['is_required'] ?? false),
                'sort_order' => $idx,
            ]);

            foreach (($opt['values'] ?? []) as $vIdx => $val) {
                if (empty($val['name_it']) || empty($val['name_en'])) {
                    continue;
                }
                ProductOptionValue::create([
                    'product_option_id' => $option->id,
                    'name_it' => $val['name_it'],
                    'name_en' => $val['name_en'],
                    'price_modifier' => (float) ($val['price_modifier'] ?? 0),
                    'is_default' => (bool) ($val['is_default'] ?? false),
                    'is_available' => (bool) ($val['is_available'] ?? true),
                    'sort_order' => $vIdx,
                ]);
            }
        }
    }
}
