<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('pets', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('species');
            $table->timestamps();
        });
    DB::statement("ALTER TABLE pets ADD CONSTRAINT pets_species_check CHECK (species IN ('Canino','Felino','Marinho','Roedor','Rural'));");
    }

    public function down(): void
    {
        Schema::dropIfExists('pets');
    }
};
