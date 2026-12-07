<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PublicStorageTest extends TestCase
{
    public function test_explicit_public_disk_can_store_read_and_delete_files(): void
    {
        Storage::fake('public');

        $path = 'foto/test-image.txt';
        $content = 'Storage verification successful';

        // Store file using the explicit public disk.
        Storage::disk('public')->put($path, $content);

        // Verify file exists and can be read.
        Storage::disk('public')->assertExists($path);

        $this->assertSame(
            $content,
            Storage::disk('public')->get($path)
        );

        // Verify URL generation.
        $this->assertStringContainsString(
            $path,
            Storage::disk('public')->url($path)
        );

        // Verify deletion.
        Storage::disk('public')->delete($path);

        Storage::disk('public')->assertMissing($path);
    }
}
