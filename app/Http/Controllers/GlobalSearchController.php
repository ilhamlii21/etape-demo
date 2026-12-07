<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\GlobalSearchService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GlobalSearchController extends Controller
{
    /**
     * Menangani endpoint pencarian global lintas seluruh entitas sistem.
     */
    public function search(Request $request, GlobalSearchService $searchService): JsonResponse
    {
        $rawQuery = (string) $request->query('q', '');
        /** @var User|null $user */
        $user = $request->user();

        $result = $searchService->search($rawQuery, $user);

        return response()->json($result);
    }
}
