<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('appointments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pet_id')->constrained()->cascadeOnDelete();
            $table->foreignId('service_id')->constrained()->cascadeOnDelete();
            $table->timestamp('starts_at');
            $table->timestamp('ends_at');
            $table->timestamps();
            $table->index(['pet_id', 'starts_at']);
        });

        DB::statement('ALTER TABLE appointments DROP CONSTRAINT appointments_pet_id_foreign;');
        DB::statement('ALTER TABLE appointments ADD CONSTRAINT appointments_pet_id_foreign FOREIGN KEY (pet_id) REFERENCES pets(id) ON UPDATE CASCADE ON DELETE RESTRICT;');
        DB::statement('ALTER TABLE appointments DROP CONSTRAINT appointments_service_id_foreign;');
        DB::statement('ALTER TABLE appointments ADD CONSTRAINT appointments_service_id_foreign FOREIGN KEY (service_id) REFERENCES services(id) ON UPDATE CASCADE ON DELETE RESTRICT;');
    }

    public function down(): void
    {
        Schema::dropIfExists('appointments');
    }
};
